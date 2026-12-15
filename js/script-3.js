/* 3D model tour — Grand Montis modelled from the hotel photographs.
   Scroll flies the camera through 5 stops; light moves day -> dusk -> night.
   Drag sideways to look around. Concept model, built in Three.js. */
(function(){
  var tour=document.getElementById('tour'),stage=document.getElementById('ptourStage'),
      canvas=document.getElementById('mtourCanvas'),
      caps=[].slice.call(document.querySelectorAll('.ptour-cap')),
      dots=[].slice.call(document.querySelectorAll('.tour-dot')),
      fill=document.getElementById('tourFill'),count=document.getElementById('tourCount'),
      prev=document.getElementById('tourPrev'),next=document.getElementById('tourNext'),
      dragHint=document.getElementById('mtourDrag'),
      reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  function smooth(a,b,v){var t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
  function lerp(a,b,t){return a+(b-a)*t}

  /* ---------- scroll / caption plumbing (works even without WebGL) ---------- */
  var targetP=0,currentP=-1,activeIdx=-1;
  function readScroll(){
    var total=tour.offsetHeight-window.innerHeight;
    targetP=total>0?clamp(-tour.getBoundingClientRect().top/total,0,1):0;
  }
  function goTo(i){
    i=clamp(i,0,4);
    var total=tour.offsetHeight-window.innerHeight;
    var y=tour.getBoundingClientRect().top+window.scrollY+(i/4)*total;
    window.scrollTo({top:y,behavior:reduced?'auto':'smooth'});
  }
  function countStop(){if(window.__demoCount)window.__demoCount('floor')}
  function setStop(p){
    fill.style.transform='scaleY('+p+')';
    var i=Math.round(p*4);
    if(i!==activeIdx){
      activeIdx=i;
      caps.forEach(function(c,j){c.classList.toggle('active',j===i);
        if(j===i)c.removeAttribute('aria-hidden');else c.setAttribute('aria-hidden','true');
        c.inert=j!==i;
        c.querySelectorAll('a,button').forEach(function(el){el.tabIndex=j===i?0:-1})});
      dots.forEach(function(d,j){d.classList.toggle('active',j===i)});
      count.textContent='Stop '+(i+1)+' of 5';
      prev.disabled=i===0; next.disabled=i===4;
    }
  }
  dots.forEach(function(d){d.addEventListener('click',function(){countStop();goTo(+d.getAttribute('data-go'))})});
  prev.addEventListener('click',function(){countStop();goTo(activeIdx-1)});
  next.addEventListener('click',function(){countStop();goTo(activeIdx+1)});
  window.addEventListener('scroll',readScroll,{passive:true});
  window.addEventListener('resize',readScroll);
  readScroll(); currentP=targetP; setStop(currentP);

  if(typeof THREE==='undefined'){stage.classList.add('no-webgl');return;}
  var renderer;
  try{
    renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true});
  }catch(e){stage.classList.add('no-webgl');return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.15));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;

  var scene=new THREE.Scene();
  scene.fog=new THREE.Fog(0xc4d9e4,150,360);
  var camera=new THREE.PerspectiveCamera(42,1.6,.5,600);

  /* seeded random so the model is the same every visit */
  var seed=20261215;
  function rnd(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);
    t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
  function rr(a,b){return a+rnd()*(b-a)}

  /* ---------- canvas textures ---------- */
  function makeTex(size,draw,rx,ry){
    var c=document.createElement('canvas');c.width=c.height=size;
    draw(c.getContext('2d'),size);
    var t=new THREE.CanvasTexture(c);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    return t;
  }
  var stoneTex=makeTex(256,function(g,s){
    g.fillStyle='#8d8577';g.fillRect(0,0,s,s);
    for(var y=0;y<8;y++)for(var x=0;x<6;x++){
      var w=s/6,h=s/8,ox=(y%2)*w/2;
      g.fillStyle='hsl('+(38+rnd()*14)+','+(10+rnd()*12)+'%,'+(46+rnd()*20)+'%)';
      g.beginPath();g.roundRect(((x*w+ox)%s)+2,y*h+2,w-4,h-4,7);g.fill();
      if(x*w+ox>s-w){g.beginPath();g.roundRect(x*w+ox-s+2,y*h+2,w-4,h-4,7);g.fill()}
    }
  },6,1.4);
  var grassTex=makeTex(256,function(g,s){
    g.fillStyle='#4d7a35';g.fillRect(0,0,s,s);
    for(var i=0;i<5200;i++){
      g.fillStyle='hsl('+(88+rnd()*36)+','+(38+rnd()*30)+'%,'+(24+rnd()*22)+'%)';
      g.fillRect(rnd()*s,rnd()*s,2,3+rnd()*4);
    }
  },10,10);
  var hillTex=makeTex(256,function(g,s){
    g.fillStyle='#46682f';g.fillRect(0,0,s,s);
    for(var i=0;i<260;i++){
      g.fillStyle='hsla('+(85+rnd()*40)+','+(34+rnd()*30)+'%,'+(20+rnd()*24)+'%,.55)';
      g.beginPath();g.arc(rnd()*s,rnd()*s,6+rnd()*22,0,7);g.fill();
    }
    for(var r2=0;r2<150;r2++){
      g.fillStyle='hsla('+(30+rnd()*16)+','+(8+rnd()*12)+'%,'+(34+rnd()*26)+'%,.5)';
      g.beginPath();g.arc(rnd()*s,rnd()*s,4+rnd()*15,0,7);g.fill();
    }
    for(var j=0;j<2400;j++){
      g.fillStyle='hsl('+(90+rnd()*30)+',42%,'+(22+rnd()*26)+'%)';
      g.fillRect(rnd()*s,rnd()*s,2,3);
    }
  },14,8);
  var roofTex=makeTex(256,function(g,s){
    g.fillStyle='#a82c1e';g.fillRect(0,0,s,s);
    for(var y=0;y<s;y+=16){
      g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,y,s,2);
      g.fillStyle='rgba(255,255,255,.10)';g.fillRect(0,y+2,s,2);
      for(var x=((y/16)%2)*16;x<s;x+=32){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,y,2,16)}
    }
  },5,2);
  var wallTex=makeTex(256,function(g,s){
    g.fillStyle='#faf5ea';g.fillRect(0,0,s,s);
    for(var i=0;i<1500;i++){
      g.fillStyle='rgba(160,145,115,'+(rnd()*.07)+')';
      g.fillRect(rnd()*s,rnd()*s,3,3);
    }
  },2,2);

  /* ---------- materials ---------- */
  var M={
    wall:new THREE.MeshStandardMaterial({map:wallTex,roughness:.85}),
    wallPlain:new THREE.MeshStandardMaterial({color:0xf6f1e6,roughness:.85}),
    trim:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7}),
    roof:new THREE.MeshStandardMaterial({map:roofTex,roughness:.62}),
    roofPlain:new THREE.MeshStandardMaterial({color:0xa33224,roughness:.62}),
    stone:new THREE.MeshStandardMaterial({map:stoneTex,roughness:.95}),
    grass:new THREE.MeshStandardMaterial({map:grassTex,roughness:1}),
    hill:new THREE.MeshStandardMaterial({map:hillTex,color:0x93a884,roughness:1}),
    path:new THREE.MeshStandardMaterial({color:0xd9cfb8,roughness:.95}),
    dark:new THREE.MeshStandardMaterial({color:0x1d2426,roughness:.45,metalness:.55}),
    glass:new THREE.MeshPhysicalMaterial({color:0x2e4a52,roughness:.12,metalness:.1,
      transparent:true,opacity:.62}),
    pine:new THREE.MeshStandardMaterial({color:0x2c5426,roughness:1}),
    pine2:new THREE.MeshStandardMaterial({color:0x3a6a2e,roughness:1}),
    trunk:new THREE.MeshStandardMaterial({color:0x5a4230,roughness:1}),
    shrub:new THREE.MeshStandardMaterial({color:0x3f7031,roughness:1}),
    bronze:new THREE.MeshStandardMaterial({color:0x6e5636,roughness:.5,metalness:.6})
  };
  /* surfaces checked against the hotel's reel: brick, checker cladding,
     corrugated sheet, tiled decks */
  M.brick=new THREE.MeshStandardMaterial({roughness:.92,map:makeTex(256,function(g,s){
    g.fillStyle='#8a4a38';g.fillRect(0,0,s,s);
    for(var y=0;y<10;y++)for(var x=0;x<5;x++){
      g.fillStyle='hsl('+(12+rnd()*10)+','+(38+rnd()*18)+'%,'+(30+rnd()*13)+'%)';
      g.fillRect(x*52+((y%2)*26)-26+2,y*26+2,48,22);
    }},3,2)});
  M.checker=new THREE.MeshStandardMaterial({roughness:.55,map:makeTex(256,function(g,s){
    for(var y=0;y<8;y++)for(var x=0;x<8;x++){
      g.fillStyle=(x+y)%2?'#274b7a':'#a33224';g.fillRect(x*32,y*32,32,32);
    }},2,10)});
  M.checkerRoof=new THREE.MeshStandardMaterial({roughness:.55,map:makeTex(256,function(g,s){
    for(var y=0;y<8;y++)for(var x=0;x<8;x++){
      g.fillStyle=(x+y)%2?'#274b7a':'#a33224';g.fillRect(x*32,y*32,32,32);
    }},6,2)});
  M.corrugated=new THREE.MeshStandardMaterial({roughness:.6,metalness:.35,
    map:makeTex(256,function(g,s){
      for(var x=0;x<s;x+=16){
        g.fillStyle='#c9cfc9';g.fillRect(x,0,16,s);
        g.fillStyle='rgba(90,100,95,.55)';g.fillRect(x,0,4,s);
        g.fillStyle='rgba(255,255,255,.6)';g.fillRect(x+7,0,3,s);
      }},8,1)});
  M.tileDeck=new THREE.MeshStandardMaterial({roughness:.85,map:makeTex(256,function(g,s){
    g.fillStyle='#ddd5c2';g.fillRect(0,0,s,s);
    g.strokeStyle='rgba(120,105,80,.65)';g.lineWidth=3;
    for(var i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,s);g.stroke();
      g.beginPath();g.moveTo(0,i*64);g.lineTo(s,i*64);g.stroke();}
    g.strokeStyle='rgba(163,50,36,.5)';g.lineWidth=5;
    g.beginPath();g.moveTo(128,18);g.lineTo(128,238);g.moveTo(18,128);g.lineTo(238,128);g.stroke();
  },6,3)});
  M.checkerTile=new THREE.MeshStandardMaterial({roughness:.8,map:makeTex(256,function(g,s){
    for(var y=0;y<8;y++)for(var x=0;x<8;x++){
      g.fillStyle=(x+y)%2?'#3c4145':'#e8e0cc';g.fillRect(x*32,y*32,32,32);
    }},5,2)});
  M.maroon=new THREE.MeshStandardMaterial({color:0x5e2430,roughness:.85});
  M.greyMetal=new THREE.MeshStandardMaterial({color:0x9aa1a4,roughness:.55,metalness:.45});
  M.blueCanopy=new THREE.MeshStandardMaterial({color:0x2456a8,roughness:.7});
  M.creamCanvas=new THREE.MeshStandardMaterial({color:0xf0e6d2,roughness:.9});

  var world=new THREE.Group();scene.add(world);

  /* Render-style model: clean procedural surfaces only — white walls,
     red tiled roofs, stone, lawn and pine hill. No photo textures. */

  var roofs=[];            /* meshes that lift in exploded view */
  var winList=[],balList=[],postList=[],lightList=[],flowerList=[],shrubList=[],pineList=[];

  function box(w,h,d,x,y,z,mat,parent,shadow){
    var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
    m.position.set(x,y,z);
    if(shadow!==false){m.castShadow=true;m.receiveShadow=true}
    (parent||world).add(m);return m;
  }
  function hipRoof(w,d,h,x,y,z,mat){
    var hw=w/2,hd=d/2,ridge=Math.max(.4,hw-hd*.82);
    var v=[[-hw,0,-hd],[hw,0,-hd],[hw,0,hd],[-hw,0,hd],[-ridge,h,0],[ridge,h,0]];
    var f=[[3,2,5],[3,5,4],   /* front */
           [1,0,4],[1,4,5],   /* back */
           [0,3,4],           /* left */
           [2,1,5]];          /* right */
    var pos=[],uv=[];
    f.forEach(function(tri){tri.forEach(function(i){
      pos.push(v[i][0],v[i][1],v[i][2]);uv.push((v[i][0]+hw)/w*3,(v[i][2]+hd)/d*2);
    })});
    var g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    var m=new THREE.Mesh(g,mat||M.roof);
    m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;
    m.userData.baseY=y;world.add(m);roofs.push(m);return m;
  }
  function gableRoof(w,d,h,x,y,z,mat,openFront){
    /* ridge runs front-to-back (z), gable faces front */
    var hw=w/2,hd=d/2;
    var v=[[-hw,0,-hd],[hw,0,-hd],[hw,0,hd],[-hw,0,hd],[0,h,-hd],[0,h,hd]];
    var f=[[3,5,4],[3,4,0],   /* left slope */
           [1,4,5],[1,5,2],   /* right slope */
           ...(openFront?[]:[[3,2,5]]), /* front gable */
           [1,0,4]];          /* back gable */
    var pos=[],uv=[];
    f.forEach(function(tri){tri.forEach(function(i){
      pos.push(v[i][0],v[i][1],v[i][2]);uv.push((v[i][0]+hw)/w*2,(v[i][2]+hd)/d*2);
    })});
    var g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    var m=new THREE.Mesh(g,mat||M.roof);
    m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;
    m.userData.baseY=y;world.add(m);roofs.push(m);return m;
  }
  function addWindow(x,y,z,ry,w,h){
    winList.push({x:x,y:y,z:z,ry:ry||0,w:w||1.3,h:h||1.75,lit:rnd()<.86,warm:rr(.85,1.18)});
  }
  function balcony(x,y,z,w,ry){
    /* slab + top rail + balusters, facing +z rotated by ry */
    var g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry||0;world.add(g);
    box(w,.22,1.5,0,-.11,.75,M.trim,g);
    box(w,.09,.09,0,1.02,1.46,M.trim,g);
    box(w,.07,.07,0,.12,1.46,M.trim,g);
    var n=Math.max(3,Math.round(w/.42));
    for(var i=0;i<=n;i++){
      var lx=-w/2+ (w*i/n);
      var c=Math.cos(ry||0),s=Math.sin(ry||0);
      balList.push({x:x+lx*c+1.46*s,y:y+.57,z:z-lx*s+1.46*c});
    }
    /* side rails */
    box(.09,.09,1.5,-w/2,1.02,.75,M.trim,g);
    box(.09,.09,1.5,w/2,1.02,.75,M.trim,g);
    return g;
  }
  function railingRun(x1,z1,x2,z2,y){
    var dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),ang=Math.atan2(dx,dz);
    var g=new THREE.Group();g.position.set((x1+x2)/2,y,(z1+z2)/2);g.rotation.y=ang;world.add(g);
    box(.09,.09,len,0,1,0,M.trim,g);
    var n=Math.max(2,Math.round(len/.5));
    for(var i=0;i<=n;i++){
      var t=i/n;
      balList.push({x:lerp(x1,x2,t),y:y+.5,z:lerp(z1,z2,t)});
      if(i%4===0)postList.push({x:lerp(x1,x2,t),y:y+.52,z:lerp(z1,z2,t)});
    }
  }
  /* A white block: walls, floor cornices, window grid, balconies, roof */
  function block(o){
    var fh=o.fh||3.15,H=o.floors*fh,top=o.base+H;
    box(o.w,H,o.d,o.x,o.base+H/2,o.z,M.wall);
    /* plinth + cornices */
    box(o.w+.35,.5,o.d+.35,o.x,o.base+.25,o.z,M.stone);
    for(var f=1;f<o.floors;f++)
      box(o.w+.28,.2,o.d+.28,o.x,o.base+f*fh,o.z,M.trim);
    box(o.w+.5,.34,o.d+.5,o.x,top+.1,o.z,M.trim);
    var cols=o.cols||Math.max(2,Math.round(o.w/3.1));
    var frontZ=o.z+o.d/2;
    for(f=0;f<o.floors;f++){
      var wy=o.base+f*fh+fh*.56;
      for(var c=0;c<cols;c++){
        var wx=o.x-o.w/2+(c+.5)*(o.w/cols);
        if(o.skipWin&&o.skipWin(f,c))continue;
        addWindow(wx,wy,frontZ+.04,0,o.winW,o.winH);
      }
      if(o.sideWins){
        var sc=Math.max(1,Math.round(o.d/3.2));
        for(c=0;c<sc;c++){
          var wz=o.z-o.d/2+(c+.5)*(o.d/sc);
          addWindow(o.x-o.w/2-.04,wy,wz,-Math.PI/2);
          addWindow(o.x+o.w/2+.04,wy,wz,Math.PI/2);
        }
      }
      if(o.balconies&&o.balconies.indexOf(f)>=0)
        balcony(o.x,o.base+f*fh+.12,frontZ,o.w-.6,0);
    }
    if(o.roof==='hip')hipRoof(o.w+1.1,o.d+1.1,o.roofH||2.2,o.x,top+.24,o.z);
    else if(o.roof==='gable')gableRoof(o.w+1,o.d+1,o.roofH||2.6,o.x,top+.24,o.z);
    else if(o.roof==='flat'){
      var slab=box(o.w+.7,.3,o.d+.7,o.x,top+.32,o.z,M.trim);
      slab.userData.baseY=top+.32;roofs.push(slab);
      railingRun(o.x-o.w/2,frontZ+.2,o.x+o.w/2,frontZ+.2,top+.45);
    }
    return top;
  }

  /* ---------- the property, from the photographs ---------- */
  /* rear-left upper block, stepped highest into the hill */
  block({x:-15.5,z:-9.5,w:17,d:8,base:11,floors:3,fh:2.9,cols:6,balconies:[1,2],
    roof:'hip',roofH:.6,sideWins:true});
  /* open roof terrace under the thin red slab: white posts along the front */
  for(var upx=-23;upx<=-8;upx+=3)box(.22,2.7,.22,upx,18.35,-5.35,M.trim);
  /* centre connector behind the lift */
  block({x:1.5,z:-8,w:11,d:7.5,base:10,floors:3,fh:2.9,cols:4,balconies:[1,2],
    roof:'hip',roofH:1.1});
  /* the two small red canopies on the connector terrace */
  [0.2,3.6].forEach(function(cx){
    box(3.1,.22,2.6,cx,15.95,-4.1,M.trim);
    [[-1.35,-1.05],[1.35,-1.05],[-1.35,1.05],[1.35,1.05]].forEach(function(p){
      box(.14,1.9,.14,cx+p[0],16.95,-4.1+p[1],M.trim);});
    var can=new THREE.Mesh(new THREE.ConeGeometry(2.15,1.05,4),M.roofPlain);
    can.position.set(cx,18.4,-4.1);can.rotation.y=Math.PI/4;can.castShadow=true;
    can.userData.baseY=18.4;world.add(can);roofs.push(can);
  });
  /* centre-front main block with the big red hip roof + dormer */
  block({x:-9,z:-1,w:22,d:9,base:5.5,floors:2,fh:3.4,cols:7,balconies:[1],
    roof:'hip',roofH:3.2,winW:1.4,winH:1.95,sideWins:true});
  (function dormer(){
    /* central dormer gable with its tall timber door onto the balcony */
    box(3.4,2.6,.6,-9,13.6,3.55,M.wallPlain);
    box(1.5,2.2,.14,-9,13.55,3.9,new THREE.MeshStandardMaterial({color:0xb07a3e,roughness:.7}));
    addWindow(-9,14.35,3.92,0,1.5,.7);
    gableRoof(4.1,1.5,1.5,-9,14.9,3.35,null,true);
    /* left turret bay: square tower, big window, red pyramid cap */
    box(4.6,4.4,4.6,-18.2,11.5,2.2,M.wall);
    addWindow(-18.2,12.1,4.55,0,2.3,2.1);
    addWindow(-20.55,12.1,2.2,-Math.PI/2,1.6,2.0);
    var turret=new THREE.Mesh(new THREE.ConeGeometry(3.55,1.9,4),M.roofPlain);
    turret.position.set(-18.2,14.65,2.2);turret.rotation.y=Math.PI/4;turret.castShadow=true;
    turret.userData.baseY=14.65;world.add(turret);roofs.push(turret);
  })();
  /* right wing — four storeys, long balconies, low red roof */
  block({x:18,z:-5,w:21,d:9,base:6.5,floors:4,cols:7,balconies:[1,2],
    roof:'hip',roofH:.95,sideWins:true,
    skipWin:function(f,c){return c>=5&&f<3}}); /* glass gable annex covers these */
  /* timber-shuttered window column beside the lift, as in the photos */
  [11.41,14.56,17.71].forEach(function(wy){
    box(.75,2.0,.12,11.05,wy,-.42,new THREE.MeshStandardMaterial({color:0xa8743c,roughness:.8}));
    box(.75,2.0,.12,12.95,wy,-.42,new THREE.MeshStandardMaterial({color:0xa8743c,roughness:.8}));
  });
  /* right glass-gable annex (the triangular glass front in the photos) */
  (function annex(){
    var x=24.7,z=.6,w=8.4,d=4.4,base=6.5,floors=3,fh=3.15,top=base+floors*fh;
    box(w,floors*fh,d,x,base+floors*fh/2,z,M.wall);
    for(var f=0;f<floors;f++){
      var wy=base+f*fh+fh*.56;
      for(var c=0;c<3;c++)addWindow(x-w/2+(c+.5)*(w/3),wy,z+d/2+.04,0,1.9,2.1);
      if(f>0)balcony(x,base+f*fh+.12,z+d/2,w-.6,0);
    }
    /* triangular glass gable */
    var shape=new THREE.Shape();
    shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,3.1);shape.closePath();
    var glass=new THREE.Mesh(new THREE.ShapeGeometry(shape),
      new THREE.MeshStandardMaterial({color:0x39525c,roughness:.15,metalness:.25,
        emissive:0xffb45e,emissiveIntensity:0}));
    glass.position.set(x,top+.2,z+d/2+.58);world.add(glass);
    window.__mtourGableGlass=glass;
    for(var i=-2;i<=2;i++)box(.12,3.0-Math.abs(i)*.62,.1,x+i*1.55,top+1.55-Math.abs(i)*.3,z+d/2+.66,M.dark);
    box(w,.14,.1,x,top+1.15,z+d/2+.66,M.dark);
    gableRoof(w+1.1,d+1.2,3.35,x,top+.2,z,null,true);
  })();
  /* lower white terrace building, front right */
  block({x:20,z:11.5,w:25,d:7,base:-2.6,floors:1,fh:5.6,cols:8,roof:'flat',sideWins:true,winW:1.35,winH:2.4});
  /* small left annex by the stairs */
  block({x:-23.5,z:-2,w:7,d:6,base:7.5,floors:2,cols:2,balconies:[1],roof:'hip',roofH:1.6});

  /* ---------- the glass lift tower ---------- */
  var liftCab,liftCap;
  (function lift(){
    var x=5.8,z=1.6,w=2.7,topY=21.6;
    var shaft=box(w,topY,w,x,topY/2,z,M.glass);
    shaft.castShadow=false;
    /* black frame: corner posts + rings + centre mullions */
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(s){
      box(.2,topY,.2,x+s[0]*w/2,topY/2,z+s[1]*w/2,M.dark);
    });
    for(var y=0;y<=topY;y+=3.17){
      box(w+.24,.16,.16,x,y,z+w/2,M.dark);box(w+.24,.16,.16,x,y,z-w/2,M.dark);
      box(.16,.16,w+.24,x+w/2,y,z,M.dark);box(.16,.16,w+.24,x-w/2,y,z,M.dark);
    }
    box(.13,topY,.13,x,topY/2,z+w/2,M.dark);
    box(.13,topY,.13,x+w/2,topY/2,z,M.dark);
    box(.13,topY,.13,x-w/2,topY/2,z,M.dark);
    /* the cab, glowing, travelling the shaft */
    liftCab=new THREE.Group();liftCab.position.set(x,8,z);world.add(liftCab);
    var cabGlass=new THREE.Mesh(new THREE.BoxGeometry(2.1,2.5,2.1),
      new THREE.MeshStandardMaterial({color:0x8fb6bd,roughness:.2,metalness:.2,
        emissive:0xffc37a,emissiveIntensity:.25,transparent:true,opacity:.92}));
    cabGlass.castShadow=true;liftCab.add(cabGlass);
    box(2.3,.22,2.3,0,1.36,0,M.dark,liftCab);
    box(2.3,.22,2.3,0,-1.36,0,M.dark,liftCab);
    window.__mtourCabGlass=cabGlass;
    /* red band + deep-blue cap, as in the photos */
    liftCap=new THREE.Group();liftCap.position.set(x,topY,z);world.add(liftCap);
    var band=new THREE.Mesh(new THREE.CylinderGeometry(1.95,1.95,1.1,8),M.roofPlain);
    band.position.y=.55;band.castShadow=true;liftCap.add(band);
    var cap=new THREE.Mesh(new THREE.ConeGeometry(2.15,1.7,8),
      new THREE.MeshStandardMaterial({color:0x1d3a5f,roughness:.4,metalness:.3}));
    cap.position.y=1.95;cap.castShadow=true;liftCap.add(cap);
    liftCap.userData.baseY=topY;roofs.push(liftCap);
    /* freestanding at the corner junction: stone plinth, glass door */
    box(4.2,.7,4.2,x,.35,z,M.stone);
    addWindow(x,1.9,z+w/2+.05,0,1.7,2.6);
  })();

  /* ---------- terraced lawns, stone walls, stairs ---------- */
  function terrace(x1,x2,zBack,zFront,y,opts){
    opts=opts||{};
    var w=x2-x1,d=zFront-zBack,cx=(x1+x2)/2,cz=(zBack+zFront)/2;
    var lawn=box(w,.5,d,cx,y-.25,cz,M.grass);lawn.castShadow=false;
    /* stone retaining wall on the front + sides */
    box(w,(opts.drop||2)+.6,.9,cx,y-(opts.drop||2)/2-.1,zFront+.2,M.stone);
    box(.9,(opts.drop||2)+.6,d,x1+.2,y-(opts.drop||2)/2-.1,cz,M.stone);
    box(.9,(opts.drop||2)+.6,d,x2-.2,y-(opts.drop||2)/2-.1,cz,M.stone);
    if(opts.rail!==false)railingRun(x1+.6,zFront-.5,x2-.6,zFront-.5,y);
    /* flower beds + shrubs along the front edge */
    var n=Math.round(w*1.5);
    for(var i=0;i<n;i++){
      var fx=rr(x1+1,x2-1);
      if(rnd()<.62)flowerList.push({x:fx,y:y+.28,z:zFront-rr(.9,1.7),s:rr(.16,.3),
        c:[0xe75480,0xd63a4e,0xf2c14e,0xf6f0e6,0xe88bb0][Math.floor(rnd()*5)]});
      else shrubList.push({x:fx,y:y+.42,z:zFront-rr(.9,1.8),s:rr(.45,.8)});
    }
    /* terrace lights along the wall */
    var ln=Math.max(3,Math.round(w/4.2));
    for(i=0;i<=ln;i++)lightList.push({x:lerp(x1+1.2,x2-1.2,i/ln),y:y+.55,z:zFront-.45});
    return lawn;
  }
  function stairs(x,zTop,yTop,steps,drop,run,w){
    for(var i=0;i<steps;i++){
      box(w,.32,run,x,yTop-drop*(i+.5)/steps,zTop+run*(i+.5),M.path);
    }
    railingRun(x-w/2,zTop,x-w/2,zTop+run*steps,yTop-drop*.45);
    railingRun(x+w/2,zTop,x+w/2,zTop+run*steps,yTop-drop*.45);
    lightList.push({x:x-w/2,y:yTop+.5,z:zTop+.4});
    lightList.push({x:x+w/2,y:yTop-drop+.5,z:zTop+run*steps-.4});
  }
  /* main lawn in front of the centre block */
  terrace(-27,7,3.4,11,5.2,{drop:2});
  /* right lawn in front of the wing */
  terrace(7.5,29,1.5,7.6,6.2,{drop:1.6});
  /* descending garden terraces */
  terrace(-29,10,11,18.5,3.2,{drop:2});
  terrace(-31,12,18.5,26,1.2,{drop:2});
  terrace(-34,16,26,35,-.8,{drop:2.2,rail:false});
  /* paths */
  box(3,.12,8,-10,5.28,7,M.path).castShadow=false;
  box(26,.12,2.2,-10,3.28,14.6,M.path).castShadow=false;
  box(30,.12,2.2,-9,1.28,22.2,M.path).castShadow=false;
  stairs(-10,11,5.2,7,2,1.05,3.4);
  stairs(-16,18.5,3.2,7,2,1.05,3.4);
  stairs(6,26,1.2,7,2,1.25,3.6);
  /* entrance drive sweeping in from the left */
  for(var di=0;di<9;di++){
    var dt2=di/8,da=lerp(-.5,.62,dt2);
    var seg=box(5.4,.14,4.4,-27-Math.sin(da)*17,lerp(4.9,1.4,dt2),8.5+Math.cos(da)*10.5,M.path);
    seg.rotation.y=da+.5;seg.castShadow=false;
  }
  /* zigzag stairs climbing the left hillside to the upper block */
  stairs(-24.5,4.5,7.4,6,2.2,.95,2.6);
  stairs(-27.5,-1.5,9.6,6,2.2,.95,2.6);
  stairs(-24.5,-7.5,11.8,6,2.2,.95,2.6);

  /* gazebos — red pyramid roofs, white posts */
  function gazebo(x,y,z){
    var g=new THREE.Group();g.position.set(x,y,z);world.add(g);
    var base=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.7,.55,8),M.stone);
    base.position.y=.2;base.receiveShadow=true;g.add(base);
    for(var i=0;i<8;i++){
      var a=i/8*Math.PI*2;
      var post=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,2.6,6),M.trim);
      post.position.set(Math.cos(a)*2.15,1.7,Math.sin(a)*2.15);post.castShadow=true;g.add(post);
    }
    var roof=new THREE.Mesh(new THREE.ConeGeometry(2.95,1.65,8),M.checkerRoof);
    roof.position.y=3.82;roof.castShadow=true;g.add(roof);
    roof.userData.baseY=3.82;roofs.push(roof);
    var finial=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),M.bronze);
    finial.position.y=4.8;g.add(finial);
    lightList.push({x:x,y:y+2.7,z:z});
  }
  gazebo(-21,5.2,7.6);
  gazebo(29.3,3.45,11.5); /* red gazebo on the lower building's roof corner */
  /* deer statue on the main lawn, as in the day photograph */
  (function deer(){
    var g=new THREE.Group();g.position.set(-16.5,5.2,8.6);g.rotation.y=.7;world.add(g);
    var tan=new THREE.MeshStandardMaterial({color:0xb98a63,roughness:.8});
    var mane=new THREE.MeshStandardMaterial({color:0x2a211c,roughness:.95});
    var plinth=new THREE.Mesh(new THREE.CylinderGeometry(2.05,2.2,.42,24),M.trim);
    plinth.scale.set(1.4,1,1);plinth.position.y=.21;plinth.receiveShadow=true;g.add(plinth);
    var rail=new THREE.Mesh(new THREE.TorusGeometry(1.95,.055,8,44),M.trim);
    rail.scale.set(1.4,1,1);rail.rotation.x=Math.PI/2;rail.position.y=1.02;g.add(rail);
    for(var bi=0;bi<26;bi++){
      var ba=bi/26*Math.PI*2;
      balList.push({x:-16.5+Math.cos(ba)*2.73*Math.cos(.7)-Math.sin(ba)*1.95*Math.sin(.7),
        y:5.2+.68,z:8.6-Math.cos(ba)*2.73*Math.sin(.7)-Math.sin(ba)*1.95*Math.cos(.7)});
    }
    var body=new THREE.Mesh(new THREE.SphereGeometry(.62,14,10),tan);
    body.scale.set(1.45,.85,.7);body.position.y=1.85;body.castShadow=true;g.add(body);
    [[-.55,-.25],[.55,-.25],[-.55,.25],[.55,.25]].forEach(function(p){
      var leg=new THREE.Mesh(new THREE.CylinderGeometry(.07,.05,1.15,6),tan);
      leg.position.set(p[0],1.25,p[1]);g.add(leg);
    });
    var neck=new THREE.Mesh(new THREE.CylinderGeometry(.15,.24,1.05,8),mane);
    neck.position.set(.95,2.45,0);neck.rotation.z=-.6;g.add(neck);
    var head=new THREE.Mesh(new THREE.SphereGeometry(.26,12,9),tan);
    head.scale.set(1.5,.8,.7);head.position.set(1.35,2.9,0);g.add(head);
    [-1,1].forEach(function(s){
      var antler=new THREE.Mesh(new THREE.CylinderGeometry(.025,.04,.85,5),mane);
      antler.position.set(1.22,3.45,s*.16);antler.rotation.x=s*.45;antler.rotation.z=.35;g.add(antler);
    });
  })();

  /* ---------- hill, ground, pines ---------- */
  var ground=new THREE.Mesh(new THREE.CircleGeometry(240,40),
    new THREE.MeshStandardMaterial({color:0x47683a,roughness:1}));
  ground.rotation.x=-Math.PI/2;ground.position.y=-3.6;ground.receiveShadow=true;scene.add(ground);
  var modelExtras=[ground]; /* geometry shown in exploded view */
  function hillSlope(w,d,x,y,z,rx,ry){
    var geo=new THREE.PlaneGeometry(w,d,36,18);
    var p=geo.attributes.position;
    for(var i=0;i<p.count;i++){
      var px=p.getX(i),py=p.getY(i);
      p.setZ(i,Math.sin(px*.045)*2.2+Math.cos(py*.09+px*.02)*1.6+rnd()*.5);
    }
    geo.computeVertexNormals();
    var m=new THREE.Mesh(geo,M.hill);
    m.position.set(x,y,z);m.rotation.set(rx,ry||0,0);m.receiveShadow=true;scene.add(m);return m;
  }
  modelExtras.push(hillSlope(280,120,0,26,-62,-.98,0));   /* main pine hill */
  modelExtras.push(hillSlope(170,115,-104,16,-30,-.9,.7)); /* left shoulder */
  modelExtras.push(hillSlope(170,115,108,14,-26,-.9,-.7)); /* right shoulder */
  function hillY(x,z){return 8+Math.max(0,(-z-14))*.72+Math.sin(x*.045)*2}
  for(var i=0;i<520;i++){
    var px=rr(-105,105),pz=rr(-95,-13);
    if(Math.abs(px)<34&&pz>-26)continue;        /* keep the hotel clearing open */
    pineList.push({x:px,y:hillY(px,pz)-.4,z:pz,s:rr(.34,.72)});
  }
  for(i=0;i<46;i++){                            /* side clusters */
    var side=rnd()<.5?-1:1;
    px=side*rr(36,74);pz=rr(-16,26);
    pineList.push({x:px,y:Math.max(-3.4,4-Math.abs(pz)*.12)+rr(0,2.5),z:pz,s:rr(.7,1.4)});
  }
  /* a few garden pines + shrubs on the terraces */
  [[-25,5.2,5],[-4,5.2,9.6],[12,6.2,3],[-27,3.2,16],[8,1.2,24],[-29,1.2,21]].forEach(function(p){
    pineList.push({x:p[0],y:p[1],z:p[2],s:rr(.55,.8)});
  });
  for(i=0;i<70;i++){
    var lvl=[[5.2,-26,6,4,10],[3.2,-28,9,12,17.5],[1.2,-30,11,19.5,25],[-.8,-33,15,27,34]][Math.floor(rnd()*4)];
    shrubList.push({x:rr(lvl[1],lvl[2]),y:lvl[0]+.45,z:rr(lvl[3],lvl[4]),s:rr(.5,1.05)});
  }
  for(i=0;i<260;i++){                           /* foreground flower drifts */
    flowerList.push({x:rr(-33,38),y:-.45,z:rr(27,34.5),s:rr(.2,.4),
      c:[0xe75480,0xd63a4e,0xf2c14e,0xf6f0e6,0xe88bb0][Math.floor(rnd()*5)]});
  }


  /* ----- the rest of the photograph's frame ----- */
  /* small neighbouring houses on the hill, top-left (and one far right) */
  function neighbour(x,y,z,w,h,d,color,roofColor){
    var g=new THREE.Group();g.position.set(x,y,z);world.add(g);
    box(w,h,d,0,h/2,0,new THREE.MeshStandardMaterial({color:color,roughness:.9}),g);
    box(w+.5,.35,d+.5,0,h+.15,0,new THREE.MeshStandardMaterial({color:roofColor,roughness:.85}),g);
    addWindow(x-w*.22,y+h*.55,z+d/2+.05,0,.8,1);
    addWindow(x+w*.22,y+h*.55,z+d/2+.05,0,.8,1);
    if(h>4)addWindow(x,y+h*.28,z+d/2+.05,0,.8,1);
  }
  neighbour(-52,20,-20,9,5.5,7,0xe8ded2,0x8a7a68);
  neighbour(-63,26,-26,10,6,7,0xd9b8a6,0x7d6a58);
  neighbour(-44,15.5,-14,7,4.2,6,0xf0e9dc,0x9e3a2a);
  neighbour(46,16,-16,6,3.6,5,0xe8ded2,0x9e3a2a);
  /* stone terraces stepping down the whole foreground, path lights on each */
  terrace(-52,-8,30,39,-2.7,{drop:2.2});
  terrace(-56,-14,39,48,-4.7,{drop:2.2,rail:false});
  terrace(14,44,30,39,-2.7,{drop:2.2});
  /* leafy trees between the terraces + the big foreground tree */
  function leafyTree(x,y,z,sc){
    var g=new THREE.Group();g.position.set(x,y,z);world.add(g);
    var trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22*sc,.34*sc,3.4*sc,7),M.trunk);
    trunk.position.y=1.7*sc;trunk.castShadow=true;g.add(trunk);
    for(var i=0;i<4;i++){
      var blob=new THREE.Mesh(new THREE.SphereGeometry(rr(1.5,2.2)*sc,12,9),
        i%2?M.shrub:M.pine2);
      blob.position.set(rr(-1.1,1.1)*sc,(3.8+i*.75)*sc,rr(-1,1)*sc);
      blob.castShadow=true;g.add(blob);
    }
  }
  leafyTree(12,-1,32,1.12);
  leafyTree(-30,.2,29,1.15);
  leafyTree(-42,-2.6,35,1.3);
  leafyTree(36,-2.6,34,1.1);
  leafyTree(-24,3.2,15.5,.8);
  leafyTree(33,1.2,22,.9);
  /* small blue-roof shed, bottom-right of the frame */
  (function shed(){
    var g=new THREE.Group();g.position.set(27,-3.4,37);g.rotation.y=-.18;world.add(g);
    box(8.5,3.4,5.5,0,1.7,0,M.stone,g);
    var roof=box(9.3,.28,6.4,0,3.75,0,
      M.corrugated,g);
    roof.rotation.x=.16;
    addWindow(25.2,-1.6,39.9,0,.9,1.1);
  })();

  /* ---------- details checked against the photographs & reel ----------
     Ground-level and terrace views only; no rear elevation invented. */
  (function reelDetails(){
    /* lift tower: red-and-blue checkered cladding on the west face,
       enclosed bridge to the main block at top level only, and the
       external curved staircase wrapping beside it */
    var clad=new THREE.Mesh(new THREE.PlaneGeometry(2.7,21.6),M.checker);
    clad.position.set(5.8-1.38,10.8,1.6);clad.rotation.y=-Math.PI/2;
    clad.castShadow=true;world.add(clad);
    box(2.2,2.6,6.4,5.8,18.6,-1.5,M.wall);            /* top bridge */
    box(2.3,.8,6.4,5.8,19.3,-1.5,M.glass);
    box(2.6,.25,6.8,5.8,20.05,-1.5,M.roofPlain);
    for(var i=0;i<26;i++){
      var a=-.4+i*(3.9/25),sy=6.4+i*.44;
      var step=box(1.5,.18,.62,5.8+Math.cos(a)*3.15,sy,1.6+Math.sin(a)*3.15,M.path);
      step.rotation.y=-a;
      balList.push({x:5.8+Math.cos(a)*3.85,y:sy+.55,z:1.6+Math.sin(a)*3.85});
    }
    /* main block: open colonnade on red-brick pillars, AC units,
       hanging planters, corrugated top floor, wide red-underside overhang */
    var px;
    for(px=-18;px<=.1;px+=3)box(.48,3.4,.48,px,7.2,4.65,M.brick);
    for(px=9;px<=27.1;px+=3)box(.48,3.1,.48,px,8.05,.65,M.brick);
    box(21,3,.2,18,17.55,-.32,M.corrugated);
    box(22.6,.3,10.6,18,19.18,-5,M.roofPlain);
    for(px=9.5;px<=26.6;px+=2.85)[10.1,13.25,16.4].forEach(function(ay){
      box(.95,.68,.38,px,ay,-.18,M.greyMetal);
    });
    for(px=-18;px<=.1;px+=2.25)box(.85,.4,.4,px,9.75,5.05,M.shrub);
    [9.5,12.65].forEach(function(py){
      for(px=9;px<=27.1;px+=2.25)box(.85,.4,.4,px,py,1.05,M.shrub);
    });
    /* entrance pavilion: red-brick front, white sides, maroon base,
       triangular glass gable, steep red roof, stone porch, gable sign */
    (function pavilion(){
      var x=-34,y=3.0,z=16.5,w=8.5,h=3.7,d=5.4; /* entrance pavilion by the drive */
      box(w,h,d,x,y+h/2,z,M.wallPlain);
      box(w+.15,.85,d+.15,x,y+.42,z,M.maroon);
      box(w,.18,3.4,x,y+h-.4,z+d/2-1.55,M.brick);     /* brick front band */
      box(1.15,h,.22,x-w/2+.58,y+h/2,z+d/2+.05,M.brick);
      box(1.15,h,.22,x+w/2-.58,y+h/2,z+d/2+.05,M.brick);
      addWindow(x-1.15,y+1.75,z+d/2+.08,0,1.9,2.7);   /* glass doors */
      addWindow(x+1.15,y+1.75,z+d/2+.08,0,1.9,2.7);
      addWindow(x-2.9,y+2,z+d/2+.08,0,1.2,1.5);
      addWindow(x+2.9,y+2,z+d/2+.08,0,1.2,1.5);
      var shape=new THREE.Shape();
      shape.moveTo(-w/2+1,0);shape.lineTo(w/2-1,0);shape.lineTo(0,2.5);shape.closePath();
      var gable=new THREE.Mesh(new THREE.ShapeGeometry(shape),
        new THREE.MeshStandardMaterial({color:0x39525c,roughness:.15,metalness:.25,
          emissive:0xffb45e,emissiveIntensity:.12}));
      gable.position.set(x,y+h,z+d/2+.32);world.add(gable);
      gableRoof(w+1.1,d+1.2,2.85,x,y+h,z,null,true);
      box(5.6,.35,2.1,x,y+.18,z+d/2+1.15,M.stone);    /* stone porch */
      box(4.6,.3,1.1,x,y-.02,z+d/2+2.35,M.stone);
      var sc=document.createElement('canvas');sc.width=512;sc.height=92;
      var sg=sc.getContext('2d');
      sg.fillStyle='#17352a';sg.fillRect(0,0,512,92);
      sg.fillStyle='#f3ead6';sg.font='600 44px Georgia,serif';
      sg.textAlign='center';sg.textBaseline='middle';
      sg.fillText('GRAND MONTIS',256,48);
      var signTex=new THREE.CanvasTexture(sc);signTex.colorSpace=THREE.SRGBColorSpace;
      var sign=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.83),
        new THREE.MeshBasicMaterial({map:signTex,toneMapped:false}));
      sign.position.set(x,y+h+.62,z+d/2+.42);world.add(sign);
    })();
    /* checker-tiled courtyard to the main block + big light-tiled deck */
    box(11,.14,3.4,-4,5.27,5.6,M.checkerTile).castShadow=false;
    box(20,.14,5.2,18,6.27,5.1,M.tileDeck).castShadow=false;
    /* lower roof terrace stays open, as in the aerials: planters only */
    [12,16,21].forEach(function(px){box(2.2,.55,.8,px,3.75,13.9,M.shrub)});
    /* stag on its fenced plinth; brown horse on a circular plinth */
    (function horse(){
      var g=new THREE.Group();g.position.set(11.5,6.2,4.4);g.rotation.y=-.5;world.add(g);
      var plinth=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.85,.6,18),M.trim);
      plinth.position.y=.3;plinth.castShadow=true;g.add(plinth);
      var coat=new THREE.MeshStandardMaterial({color:0x6b4426,roughness:.8});
      var body=new THREE.Mesh(new THREE.SphereGeometry(.72,14,10),coat);
      body.scale.set(1.55,.9,.72);body.position.y=2.05;body.castShadow=true;g.add(body);
      [[-.68,-.28],[.68,-.28],[-.68,.28],[.68,.28]].forEach(function(p){
        var leg=new THREE.Mesh(new THREE.CylinderGeometry(.09,.06,1.35,6),coat);
        leg.position.set(p[0],1.25,p[1]);g.add(leg);
      });
      var neck=new THREE.Mesh(new THREE.CylinderGeometry(.17,.27,1.15,8),coat);
      neck.position.set(1.12,2.75,0);neck.rotation.z=-.65;g.add(neck);
      var head=new THREE.Mesh(new THREE.SphereGeometry(.3,12,9),coat);
      head.scale.set(1.6,.75,.65);head.position.set(1.62,3.25,0);g.add(head);
      var tail=new THREE.Mesh(new THREE.CylinderGeometry(.05,.11,1.1,6),M.dark);
      tail.position.set(-1.18,2.2,0);tail.rotation.z=.5;g.add(tail);
      box(.85,.16,.8,-.05,2.72,0,M.roofPlain,g);      /* saddle blanket */
    })();
    /* children's slides + swing on the side lawn */
    (function play(){
      var g=new THREE.Group();g.position.set(-25,3.2,14.6);g.rotation.y=.35;world.add(g);
      box(1.3,.18,1.3,0,1.9,0,M.roofPlain,g);
      [[-.55,-.55],[.55,-.55],[-.55,.55],[.55,.55]].forEach(function(p){
        box(.12,1.9,.12,p[0],.95,p[1],M.greyMetal,g);
      });
      var chute=box(3.6,.14,.85,2.15,1.05,0,M.roofPlain,g);chute.rotation.z=-.48;
      var chute2=box(3.6,.14,.85,-2.15,1.05,.9,M.trim,g);chute2.rotation.z=.48;
      for(i=0;i<4;i++)box(.9,.1,.3,-.85,.45+i*.45,-.0,M.greyMetal,g);
      var s=new THREE.Group();s.position.set(-18.6,3.2,16.4);s.rotation.y=-.25;world.add(s);
      [-1.9,1.9].forEach(function(sx){
        [-.55,.55].forEach(function(sz){
          var leg=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.7,6),M.greyMetal);
          leg.position.set(sx,1.3,sz*.55);leg.rotation.x=sz*.42;s.add(leg);
        });
      });
      var bar=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,4.3,6),M.greyMetal);
      bar.rotation.z=Math.PI/2;bar.position.y=2.62;s.add(bar);
      [-1,1].forEach(function(sx){
        box(.05,1.5,.05,sx-.28,1.85,0,M.dark,s);
        box(.05,1.5,.05,sx+.28,1.85,0,M.dark,s);
        box(.85,.09,.42,sx,1.08,0,M.roofPlain,s);
      });
    })();
    /* benches + diagonal stone paths across the terraces */
    function bench(x,y,z,ry){
      var g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;world.add(g);
      box(1.9,.12,.55,0,.55,0,M.trunk,g);
      box(1.9,.5,.1,0,.95,-.26,M.trunk,g);
      box(.12,.55,.5,-.8,.27,0,M.dark,g);box(.12,.55,.5,.8,.27,0,M.dark,g);
    }
    bench(-19,5.2,10.2,.2);bench(22,6.2,6.9,-.15);bench(-8,3.2,17,.4);
    [[-14,3.28,15,.7,13],[2,1.28,22.5,-.55,15],[-22,1.28,22,.6,11]].forEach(function(p){
      var path=box(p[4],.1,1.5,p[0],p[1],p[2],M.stone);
      path.rotation.y=p[3];path.castShadow=false;
    });
    /* cobbled driveway: parked cars + blue canopy at the far end */
    function car(x,y,z,ry,color){
      var g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;world.add(g);
      var paint=new THREE.MeshStandardMaterial({color:color,roughness:.35,metalness:.5});
      box(3.9,.75,1.75,0,.62,0,paint,g);
      box(2.1,.68,1.6,-.15,1.28,0,M.glass,g);
      [[-1.3,-.82],[1.3,-.82],[-1.3,.82],[1.3,.82]].forEach(function(p){
        var wheel=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.24,12),M.dark);
        wheel.rotation.x=Math.PI/2;wheel.position.set(p[0],.36,p[1]);g.add(wheel);
      });
    }
    car(-31.5,4.35,13.2,.55,0xe8e8e8);
    car(-36.5,3.15,16.8,.7,0x2c3e57);
    car(-41.5,2.0,19.2,.8,0x7a7f84);
    (function canopy(){
      var g=new THREE.Group();g.position.set(-46,1.1,20.5);g.rotation.y=.8;world.add(g);
      [[-2.6,-1.8],[2.6,-1.8],[-2.6,1.8],[2.6,1.8]].forEach(function(p){
        box(.16,2.7,.16,p[0],1.35,p[1],M.dark,g);
      });
      var roof=new THREE.Mesh(new THREE.ConeGeometry(4.1,1.3,4),M.blueCanopy);
      roof.position.y=3.35;roof.rotation.y=Math.PI/4;roof.castShadow=true;g.add(roof);
    })();
    /* switchback road behind the hotel, white fence, a car passing */
    var road2=box(170,.22,3.2,4,31,-47,M.path);road2.rotation.z=-.024;road2.castShadow=false;road2.receiveShadow=false;
    railingRun(-72,-45.2,-26,-45.2,30.4);
    car(30,31.35,-47,0,0xf2f2f2);
  })();

  /* ---------- instanced detail ---------- */
  var dummy=new THREE.Object3D(),tmpColor=new THREE.Color();
  /* windows: frame + glass, glass colour animated day/night */
  var frameMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,.09),
    new THREE.MeshStandardMaterial({color:0x8e3324,roughness:.7}),winList.length);
  var winMesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),
    new THREE.MeshBasicMaterial({color:0xffffff}),winList.length);
  winList.forEach(function(w,i){
    dummy.position.set(w.x,w.y,w.z);dummy.rotation.set(0,w.ry,0);
    dummy.scale.set(w.w+.22,w.h+.22,1);dummy.updateMatrix();
    frameMesh.setMatrixAt(i,dummy.matrix);
    dummy.position.set(w.x+Math.sin(w.ry)*.06,w.y,w.z+Math.cos(w.ry)*.06);
    dummy.scale.set(w.w,w.h,1);dummy.updateMatrix();
    winMesh.setMatrixAt(i,dummy.matrix);
    winMesh.setColorAt(i,tmpColor.setHex(0x33454e));
  });
  world.add(frameMesh);world.add(winMesh);
  /* balusters */
  var balMesh=new THREE.InstancedMesh(new THREE.CylinderGeometry(.035,.045,.92,5),
    M.trim,balList.length);
  balList.forEach(function(b,i){
    dummy.position.set(b.x,b.y,b.z);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);
    dummy.updateMatrix();balMesh.setMatrixAt(i,dummy.matrix);
  });
  world.add(balMesh);
  var postMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.17,1.08,.17),
    new THREE.MeshStandardMaterial({color:0x9e3a2a,roughness:.8}),postList.length);
  postList.forEach(function(b,i){
    dummy.position.set(b.x,b.y,b.z);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);
    dummy.updateMatrix();postMesh.setMatrixAt(i,dummy.matrix);
  });
  world.add(postMesh);
  /* terrace lights */
  var lightMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(.14,10,8),
    new THREE.MeshBasicMaterial({color:0x554a38}),lightList.length);
  lightList.forEach(function(l,i){
    dummy.position.set(l.x,l.y,l.z);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);
    dummy.updateMatrix();lightMesh.setMatrixAt(i,dummy.matrix);
  });
  world.add(lightMesh);
  /* flowers + shrubs */
  var flowerMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),
    new THREE.MeshStandardMaterial({roughness:.9}),flowerList.length);
  flowerList.forEach(function(f,i){
    dummy.position.set(f.x,f.y,f.z);dummy.rotation.set(0,0,0);
    dummy.scale.set(f.s,f.s*.75,f.s);dummy.updateMatrix();
    flowerMesh.setMatrixAt(i,dummy.matrix);
    flowerMesh.setColorAt(i,tmpColor.setHex(f.c));
  });
  world.add(flowerMesh);
  var shrubMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),M.shrub,shrubList.length);
  shrubList.forEach(function(s,i){
    dummy.position.set(s.x,s.y,s.z);dummy.rotation.set(0,rnd()*3,0);
    dummy.scale.set(s.s,s.s*.78,s.s);dummy.updateMatrix();
    shrubMesh.setMatrixAt(i,dummy.matrix);
  });
  shrubMesh.castShadow=true;world.add(shrubMesh);
  /* pines: trunk + two cone layers */
  var trunkMesh=new THREE.InstancedMesh(new THREE.CylinderGeometry(.14,.22,2.4,6),M.trunk,pineList.length);
  var coneMesh=new THREE.InstancedMesh(new THREE.ConeGeometry(1.5,4.6,8),M.pine,pineList.length);
  var cone2Mesh=new THREE.InstancedMesh(new THREE.ConeGeometry(1.05,3.4,8),M.pine2,pineList.length);
  pineList.forEach(function(p,i){
    dummy.rotation.set(0,rnd()*3,0);
    dummy.position.set(p.x,p.y+1.2*p.s,p.z);dummy.scale.set(p.s,p.s,p.s);dummy.updateMatrix();
    trunkMesh.setMatrixAt(i,dummy.matrix);
    dummy.position.set(p.x,p.y+4.1*p.s,p.z);dummy.updateMatrix();
    coneMesh.setMatrixAt(i,dummy.matrix);
    dummy.position.set(p.x,p.y+6.1*p.s,p.z);dummy.updateMatrix();
    cone2Mesh.setMatrixAt(i,dummy.matrix);
  });
  coneMesh.castShadow=true;cone2Mesh.castShadow=true;
  world.add(trunkMesh);world.add(coneMesh);world.add(cone2Mesh);

  /* ---------- sky, clouds, stars ---------- */
  var skyUni={top:{value:new THREE.Color(0x74aedd)},hor:{value:new THREE.Color(0xe2f0f2)}};
  var sky=new THREE.Mesh(new THREE.SphereGeometry(420,24,14),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,uniforms:skyUni,
    vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 top;uniform vec3 hor;varying vec3 vP;'+
      'void main(){float h=clamp(normalize(vP).y*1.6+.12,0.,1.);'+
      'gl_FragColor=vec4(mix(hor,top,pow(h,.75)),1.);}'
  }));
  scene.add(sky);
  var cloudGroup=new THREE.Group();scene.add(cloudGroup);
  var cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.92,emissive:0xffffff,emissiveIntensity:.5,fog:false});
  for(i=0;i<9;i++){
    var cl=new THREE.Group();
    var puffs=3+Math.floor(rnd()*3);
    for(var j=0;j<puffs;j++){
      var s=new THREE.Mesh(new THREE.SphereGeometry(rr(4,8),12,9),cloudMat);
      s.position.set(j*rr(4,6)-puffs*2.4,rr(-1,1.4),rr(-2,2));s.scale.y=.45;cl.add(s);
    }
    cl.position.set(rr(-170,170),rr(88,118),rr(-200,-120));cl.scale.setScalar(.75);
    cloudGroup.add(cl);
  }
  var starGeo=new THREE.BufferGeometry(),starPos=[];
  for(i=0;i<700;i++){
    var th=rr(0,Math.PI*2),ph=rr(.12,1.25),rad=390;
    starPos.push(Math.cos(th)*Math.sin(ph)*rad,Math.cos(ph)*rad,Math.sin(th)*Math.sin(ph)*rad-60);
  }
  starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3));
  var starMat=new THREE.PointsMaterial({color:0xdfe9ff,size:1.6,sizeAttenuation:false,
    transparent:true,opacity:0,depthWrite:false});
  scene.add(new THREE.Points(starGeo,starMat));

  /* ---------- snowfall over the model ----------
     Matched to the owner's reference footage of real snowfall: a dense
     base of thousands of tiny fine specks, small soft flakes above
     them, a few large blurred clumps near the lens, and wind-blown
     streaks stretched along the diagonal drift. Whiteout fog, a flat
     grey overcast sky and heavy accumulation (thick caps on the red
     roofs, white lawns, snow-loaded pines) follow the Snow switch in
     the frame loop; off means a clear day again. */
  var snowOn=(typeof window.__snowOn==='boolean')?window.__snowOn:!reduced;
  var snowT=snowOn?1:0;
  window.addEventListener('gm-snow',function(e){snowOn=!!(e.detail&&e.detail.on)});
  var SNOW_H=58;
  var snowCount=(window.innerWidth<760)?4200:9500;  /* dense fine grain */
  var snowPos=new Float32Array(snowCount*3),
      snowSeed=new Float32Array(snowCount),
      snowSize=new Float32Array(snowCount),
      snowAlpha=new Float32Array(snowCount),
      snowStreak=new Float32Array(snowCount);
  for(var snowI=0;snowI<snowCount;snowI++){
    snowPos[snowI*3]=rr(-78,78);
    snowPos[snowI*3+1]=rr(0,SNOW_H);
    snowPos[snowI*3+2]=rr(-48,58);
    snowSeed[snowI]=rnd();
    /* size spread from the footage: a crowd of 1-2px specks, fewer
       small soft flakes, a handful of large blurred foreground
       clumps. Bigger means nearer and more out of focus, so alpha
       drops as size grows — never a ball. About one flake in eight
       is a wind streak, stretched along the drift in the shader. */
    var st=rnd(),sz,al;
    if(st<.70){sz=rr(.32,.78);al=rr(.5,1.0)}
    else if(st<.90){sz=rr(.78,1.5);al=rr(.42,.85)}
    else if(st<.965){sz=rr(1.5,2.6);al=rr(.24,.5)}
    else{sz=rr(2.8,5.6);al=rr(.05,.13)}
    if(sz>.7&&sz<2.2&&rnd()<.16){snowStreak[snowI]=1;sz*=2.6;al*=.55}
    snowSize[snowI]=sz;
    snowAlpha[snowI]=al;
  }
  var snowGeo=new THREE.BufferGeometry();
  snowGeo.setAttribute('position',new THREE.BufferAttribute(snowPos,3));
  snowGeo.setAttribute('aSeed',new THREE.BufferAttribute(snowSeed,1));
  snowGeo.setAttribute('aSize',new THREE.BufferAttribute(snowSize,1));
  snowGeo.setAttribute('aAlpha',new THREE.BufferAttribute(snowAlpha,1));
  snowGeo.setAttribute('aStreak',new THREE.BufferAttribute(snowStreak,1));
  var snowUni={uTime:{value:0},uFrac:{value:.7},uAlpha:{value:.85},
               uHeight:{value:SNOW_H},uPx:{value:1}};
  var snowMat=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:snowUni,
    vertexShader:
      'attribute float aSeed;attribute float aSize;attribute float aAlpha;attribute float aStreak;'+
      'uniform float uTime;uniform float uFrac;uniform float uHeight;uniform float uPx;'+
      'varying float vA;varying float vSeed;varying float vSoft;varying float vRot;varying float vStreak;'+
      'float h1(float n){return fract(sin(n*127.1)*43758.5453);}'+
      'void main(){'+
      '  vec3 p=position;'+
      '  float r1=h1(aSeed*13.7),r2=h1(aSeed*29.3),r3=h1(aSeed*47.9);'+
      /* small flakes drift down slowly, large near ones fall faster */
      '  float speed=.95+aSize*.55+r1*.85;'+
      '  p.y=mod(p.y-uTime*speed,uHeight);'+
      '  p.y+=sin(uTime*(.8+r2*1.3)+aSeed*61.0)*.32;'+   /* flutter */
      /* wind gusts that breathe, felt more by the near flakes */
      '  float gust=sin(uTime*.21)*1.9+sin(uTime*.067+1.7)*2.7'+
      '             +sin(uTime*.53+.6)*.8;'+
      /* steady diagonal drift, wrapped around the property */
      '  p.x=mod(p.x+uTime*(1.1+aSize*.55+r1*.8)+gust*(.35+aSize*.30)+78.0,156.0)-78.0;'+
      /* per-flake sway and turbulence, two frequencies each */
      '  p.x+=sin(uTime*(.35+r2*.8)+aSeed*43.0)*(0.7+r3*1.5)'+
      '       +sin(uTime*(1.1+r1*1.6)+aSeed*97.0)*.38;'+
      '  p.z+=cos(uTime*(.3+r3*.7)+aSeed*29.0)*(0.5+r1*1.1)'+
      '       +cos(uTime*(.9+r2*1.4)+aSeed*71.0)*.3;'+
      '  vec4 mv=modelViewMatrix*vec4(p,1.0);'+
      '  float dist=max(1.0,-mv.z);'+
      '  float ps=clamp(aSize*uPx*235.0/dist,1.0,38.0*uPx);'+
      '  gl_PointSize=ps;'+
      /* big on screen = out of focus; near the lens softer still */
      '  vSoft=clamp((ps-3.5)/17.0,0.0,1.0);'+
      '  vSoft=max(vSoft,1.0-smoothstep(3.0,17.0,dist));'+
      '  vStreak=aStreak;'+
      /* streaks lie along the wind: down and to the right */
      '  vRot=aStreak>.5?0.62+r3*.14:aSeed*6.283+uTime*(r2-.5)*.7;'+
      '  vSeed=aSeed;'+
      '  vA=(aSeed<uFrac)?aAlpha:0.0;'+
      '  vA*=mix(.30,1.0,smoothstep(2.5,15.0,dist));'+
      '  vA*=.85+.15*sin(uTime*(.6+r3*1.5)+aSeed*83.0);'+  /* twinkle */
      '  gl_Position=projectionMatrix*mv;'+
      '}',
    fragmentShader:
      'uniform float uAlpha;'+
      'varying float vA;varying float vSeed;varying float vSoft;varying float vRot;varying float vStreak;'+
      'void main(){'+
      '  vec2 q=gl_PointCoord-vec2(.5);'+
      '  float cs=cos(vRot),sn=sin(vRot);'+
      '  q=mat2(cs,-sn,sn,cs)*q;'+
      '  if(vStreak>.5){'+           /* motion-blurred wind streak */
      '    q.y*=4.5;'+
      '    float rs=length(q)*2.0;'+
      '    float as=exp(-rs*rs*2.2)*vA*uAlpha;'+
      '    if(as<.004)discard;'+
      '    gl_FragColor=vec4(vec3(.95,.97,1.0),as);return;'+
      '  }'+
      '  q.x*=0.82+0.36*fract(vSeed*7.31);'+        /* off-round */
      '  float r=length(q)*2.0;'+
      '  float ang=atan(q.y,q.x);'+
      /* irregular, noisy edge instead of a circle rim */
      '  float edge=0.80+0.20*sin(ang*3.0+vSeed*41.0)'+
      '                 +0.11*sin(ang*7.0-vSeed*67.0)'+
      '                 +0.06*sin(ang*13.0+vSeed*113.0);'+
      '  float body=1.0-smoothstep(0.0,edge,r);'+
      '  body=pow(body,mix(2.6,1.35,vSoft));'+      /* no solid core */
      '  float halo=exp(-r*r*mix(7.0,2.6,vSoft))*.42;'+
      /* grain so the flake has texture, not a flat disc */
      '  float grain=.78+.22*sin(ang*5.0+vSeed*59.0+r*16.0)'+
      '                   *sin(r*23.0-vSeed*37.0);'+
      '  float a=(body*.82+halo)*grain*vA*uAlpha;'+
      '  if(a<.004)discard;'+
      '  vec3 col=mix(vec3(.93,.96,1.0),vec3(1.0,.99,.97),fract(vSeed*3.7));'+
      '  gl_FragColor=vec4(col,a);'+
      '}'
  });
  var snow=new THREE.Points(snowGeo,snowMat);
  snow.frustumCulled=false;snow.renderOrder=5;
  scene.add(snow);
  /* heavy accumulation, as in the footage: thick white caps cloned
     over every roof (they ride along in exploded view), snow-loaded
     pine cones and shrub caps, and lawns/hills whitened through
     emissive. All of it fades with the Snow switch. */
  var snowCapMat=new THREE.MeshStandardMaterial({color:0xf2f6f9,
    roughness:.96,transparent:true,opacity:0});
  var capMeshes=[];
  roofs.forEach(function(m){
    if(m.isGroup){
      m.children.slice().forEach(function(ch){
        if(!ch.isMesh)return;
        var c=new THREE.Mesh(ch.geometry,snowCapMat);
        c.position.copy(ch.position);c.position.y+=.15;
        c.rotation.copy(ch.rotation);c.scale.set(1.015,1,1.015);
        c.receiveShadow=true;m.add(c);capMeshes.push(c);
      });
    }else{
      var cap=new THREE.Mesh(m.geometry,snowCapMat);
      cap.position.y=.15;cap.scale.set(1.015,1,1.015);
      cap.receiveShadow=true;m.add(cap);capMeshes.push(cap);
    }
  });
  var pineSnowMat=new THREE.MeshStandardMaterial({color:0xe9f0f4,
    roughness:.96,transparent:true,opacity:0});
  var capDummy=new THREE.Object3D();
  function pineSnow(geo,cy,lift,xz){
    var im=new THREE.InstancedMesh(geo,pineSnowMat,pineList.length);
    pineList.forEach(function(p,i){
      capDummy.rotation.set(0,0,0);
      capDummy.position.set(p.x,p.y+(cy+lift)*p.s,p.z);
      capDummy.scale.set(p.s*xz,p.s,p.s*xz);
      capDummy.updateMatrix();im.setMatrixAt(i,capDummy.matrix);
    });
    im.receiveShadow=true;world.add(im);capMeshes.push(im);
  }
  pineSnow(new THREE.ConeGeometry(1.5,4.6,8),4.1,.72,.76);
  pineSnow(new THREE.ConeGeometry(1.05,3.4,8),6.1,.58,.74);
  var shrubSnow=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),
    snowCapMat,shrubList.length);
  shrubList.forEach(function(sh2,i){
    capDummy.rotation.set(0,0,0);
    capDummy.position.set(sh2.x,sh2.y+sh2.s*.38,sh2.z);
    capDummy.scale.set(sh2.s*.92,sh2.s*.5,sh2.s*.92);
    capDummy.updateMatrix();shrubSnow.setMatrixAt(i,capDummy.matrix);
  });
  world.add(shrubSnow);capMeshes.push(shrubSnow);
  var dustMats=[M.roof,M.roofPlain,M.checkerRoof,M.grass,M.hill,
                M.pine,M.pine2,M.shrub,M.path];
  var dustAmt=[.30,.30,.30,.34,.18,.10,.10,.24,.30];
  var dustCol=new THREE.Color(0xdfe9f0);
  /* whiteout palettes: pale grey by day, deeper at dusk and night */
  var snowFogC=[new THREE.Color(0xc7d2da),new THREE.Color(0xb3a49c),
                new THREE.Color(0x3d4c5a)];
  var snowSkyTop=[new THREE.Color(0xaebbc4),new THREE.Color(0x6a6878),
                  new THREE.Color(0x1d2836)];
  var snowSkyHor=[new THREE.Color(0xd9e1e6),new THREE.Color(0xc4b2a4),
                  new THREE.Color(0x3a4a59)];
  var snowTmp1=new THREE.Color(),snowTmp2=new THREE.Color();
  function modeLerp(arr,m,out){
    var i=m<1?0:1;return out.copy(arr[i]).lerp(arr[i+1],m-i);
  }

  /* ---------- lights ---------- */
  var hemi=new THREE.HemisphereLight(0xcfe6f5,0x5a6e4a,.95);scene.add(hemi);
  var sun=new THREE.DirectionalLight(0xfff2dd,2.6);
  sun.position.set(55,80,45);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.camera.left=-62;sun.shadow.camera.right=62;
  sun.shadow.camera.top=62;sun.shadow.camera.bottom=-42;
  sun.shadow.camera.near=10;sun.shadow.camera.far=260;sun.shadow.bias=-.0006;
  scene.add(sun);scene.add(sun.target);
  var warm1=new THREE.PointLight(0xffb45e,0,90,1.6);warm1.position.set(-8,14,16);scene.add(warm1);
  var warm2=new THREE.PointLight(0xffb45e,0,90,1.6);warm2.position.set(20,14,14);scene.add(warm2);

  /* day / dusk / night palettes, m in [0,2] */
  var PAL=[
    {skyTop:0x3f8fd2,skyHor:0xdff2f7,fog:0xc4d9e4,sun:0xfff2dd,sunI:2.6,
     sunPos:[55,80,45],hemiSky:0xcfe6f5,hemiGnd:0x5a6e4a,hemiI:.95,
     win:0x33454e,winLit:0x9fc3cf,lamp:0x6b5f49,warm:0,cloud:.92,star:0,expo:1.05},
    {skyTop:0x3d4a72,skyHor:0xf2a56b,fog:0xc99a78,sun:0xff9a52,sunI:1.7,
     sunPos:[-70,20,38],hemiSky:0x8a7fa8,hemiGnd:0x4a4238,hemiI:.55,
     win:0x4a3d33,winLit:0xffb45e,lamp:0xffc37a,warm:110,cloud:.5,star:.25,expo:1.0},
    {skyTop:0x060f22,skyHor:0x16283e,fog:0x0d1a26,sun:0x9db8e8,sunI:.5,
     sunPos:[-40,70,-30],hemiSky:0x2a3d5c,hemiGnd:0x141c16,hemiI:.36,
     win:0x1c242c,winLit:0xffc37a,lamp:0xffd9a0,warm:190,cloud:.06,star:1,expo:1.02}
  ];
  PAL.forEach(function(p){
    ['skyTop','skyHor','fog','sun','hemiSky','hemiGnd','win','winLit','lamp'].forEach(function(k){
      p[k]=new THREE.Color(p[k]);
    });
  });
  var modeM=0,modeTarget=0,manualMode=null,lastWinM=-1;
  function applyMode(m){
    var i=m<1?0:1,t=m-i,a=PAL[i],b=PAL[i+1];
    skyUni.top.value.copy(a.skyTop).lerp(b.skyTop,t);
    skyUni.hor.value.copy(a.skyHor).lerp(b.skyHor,t);
    scene.fog.color.copy(a.fog).lerp(b.fog,t);
    sun.color.copy(a.sun).lerp(b.sun,t);
    sun.intensity=lerp(a.sunI,b.sunI,t);
    sun.position.set(lerp(a.sunPos[0],b.sunPos[0],t),lerp(a.sunPos[1],b.sunPos[1],t),
      lerp(a.sunPos[2],b.sunPos[2],t));
    hemi.color.copy(a.hemiSky).lerp(b.hemiSky,t);
    hemi.groundColor.copy(a.hemiGnd).lerp(b.hemiGnd,t);
    hemi.intensity=lerp(a.hemiI,b.hemiI,t);
    warm1.intensity=warm2.intensity=lerp(a.warm,b.warm,t);
    cloudMat.opacity=lerp(a.cloud,b.cloud,t);cloudMat.emissiveIntensity=cloudMat.opacity*.45;
    cloudGroup.visible=cloudMat.opacity>.03;
    starMat.opacity=lerp(a.star,b.star,t)*.9;
    renderer.toneMappingExposure=lerp(a.expo,b.expo,t);
    lightMesh.material.color.copy(a.lamp).lerp(b.lamp,t);
    var glow=smooth(.55,1.35,m);
    if(window.__mtourGableGlass)window.__mtourGableGlass.material.emissiveIntensity=glow*1.15;
    if(window.__mtourCabGlass)window.__mtourCabGlass.material.emissiveIntensity=.25+glow*1.2;
    if(Math.abs(m-lastWinM)>.012){
      lastWinM=m;
      var dark=new THREE.Color().copy(a.win).lerp(b.win,t);
      var lit=new THREE.Color().copy(a.winLit).lerp(b.winLit,t);
      winList.forEach(function(w,k){
        if(w.lit)tmpColor.copy(dark).lerp(lit,glow).multiplyScalar(lerp(1,w.warm,glow));
        else tmpColor.copy(dark);
        winMesh.setColorAt(k,tmpColor);
      });
      if(winMesh.instanceColor)winMesh.instanceColor.needsUpdate=true;
    }
  }

  /* ---------- camera stops ---------- */
  /* frontal, like the photographs: open on the whole property, travel
     in to the lift and balconies, pull back as dusk falls, and end
     on the same framing lit for the night */
  var STOPS=[
    {pos:[3,10.5,63],tgt:[1,10,-8]},        /* the whole property, by day */
    {pos:[-7,12.5,35],tgt:[5.8,12,-4]},     /* the glass lift, checkered face */
    {pos:[25,13,37],tgt:[18,12,-4]},        /* balconies, glass gable, rooms */
    {pos:[-21,12,59],tgt:[0,10,-6]},        /* terraces at dusk */
    {pos:[3,10.5,63],tgt:[1,10,-8]}         /* the whole property, by night */
  ];
  function camAt(p,outPos,outTgt){
    var x=clamp(p,0,1)*4,i=Math.min(3,Math.floor(x)),t=x-i;
    t=t*t*(3-2*t);
    var a=STOPS[i],b=STOPS[i+1];
    for(var k=0;k<3;k++){
      outPos[k]=lerp(a.pos[k],b.pos[k],t);
      outTgt[k]=lerp(a.tgt[k],b.tgt[k],t);
    }
  }
  /* drag to look around (horizontal drag; vertical still scrolls) */
  var dragAz=0,dragPol=0,tDragAz=0,tDragPol=0,dragging=false,lastPX=0,lastPY=0;
  canvas.addEventListener('pointerdown',function(e){
    dragging=true;lastPX=e.clientX;lastPY=e.clientY;
    canvas.setPointerCapture&&canvas.setPointerCapture(e.pointerId);
    if(dragHint)dragHint.classList.add('gone');
  });
  canvas.addEventListener('pointermove',function(e){
    if(!dragging)return;
    tDragAz=clamp(tDragAz-(e.clientX-lastPX)*.0026,-.55,.55);
    tDragPol=clamp(tDragPol-(e.clientY-lastPY)*.0014,-.12,.30);
    lastPX=e.clientX;lastPY=e.clientY;
  });
  ['pointerup','pointercancel'].forEach(function(ev){
    canvas.addEventListener(ev,function(){dragging=false});
  });

  /* lighting mode + exploded controls */
  var modeBtns=[].slice.call(document.querySelectorAll('.mtour-tools [data-mode]'));
  modeBtns.forEach(function(btn){
    btn.addEventListener('click',function(){
      var v=btn.getAttribute('data-mode');
      manualMode=(v==='auto')?null:+v;
      modeBtns.forEach(function(b){b.setAttribute('aria-pressed',b===btn?'true':'false')});
      countStop();
    });
  });
  var explodeBtn=document.getElementById('mtourExplode'),explodeT=0,explodeTarget=0;
  if(explodeBtn)explodeBtn.addEventListener('click',function(){
    explodeTarget=explodeTarget?0:1;
    explodeBtn.setAttribute('aria-pressed',explodeTarget?'true':'false');
    countStop();
  });

  function resize(){
    var w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    renderer.setSize(w,h,false);
    snowUni.uPx.value=renderer.getPixelRatio();
    camera.aspect=w/h;
    camera.fov=camera.aspect<.8?56:(camera.aspect<1.2?47:42);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize',resize);resize();

  var pos=[0,0,0],tgt=[0,0,0],lastT=performance.now(),elapsed=0;
  function frame(now){
    requestAnimationFrame(frame);
    if(now-lastT<32)return;
    var dt=Math.min(.05,(now-lastT)/1000);lastT=now;elapsed+=dt;
    var r=tour.getBoundingClientRect();
    if(r.top>window.innerHeight*1.35||r.bottom<-window.innerHeight*.35)return;
    var k=reduced?1:1-Math.pow(.0018,dt);
    currentP+=(targetP-currentP)*k;
    if(Math.abs(targetP-currentP)<.0004)currentP=targetP;
    setStop(currentP);
    /* light follows the scroll unless pinned by the buttons */
    modeTarget=(manualMode!==null)?manualMode
      :smooth(.5,.7,currentP)+smooth(.78,.94,currentP);
    modeM+=(modeTarget-modeM)*(reduced?1:Math.min(1,dt*2.6));
    if(Math.abs(modeTarget-modeM)<.002)modeM=modeTarget;
    applyMode(modeM);
    if(Math.abs(modeTarget-modeM)>.002||Math.abs(explodeTarget-explodeT)>.002)
      renderer.shadowMap.needsUpdate=true;
    /* exploded roofs */
    explodeT+=(explodeTarget-explodeT)*(reduced?1:Math.min(1,dt*3.2));
    roofs.forEach(function(m){
      var lift=(m===liftCap)?4.6:3.1;
      m.position.y=m.userData.baseY+explodeT*lift;
    });
    /* the lift cab travels its shaft */
    if(liftCab&&!reduced)
      liftCab.position.y=11+Math.sin(elapsed*.22)*7.6;
    /* camera */
    camAt(currentP,pos,tgt);
    dragAz+=(tDragAz-dragAz)*Math.min(1,dt*6);
    dragPol+=(tDragPol-dragPol)*Math.min(1,dt*6);
    var sway=reduced?0:Math.sin(elapsed*.14)*.012;
    var dx=pos[0]-tgt[0],dy=pos[1]-tgt[1],dz=pos[2]-tgt[2];
    var dist=Math.hypot(dx,dy,dz);
    if(camera.aspect<1)dist*=lerp(1.52,1.04,camera.aspect);
    dist*=1-explodeT*.16; /* exploded roofs stay in frame */
    var az=Math.atan2(dx,dz)+dragAz+sway;
    var pol=clamp(Math.asin(clamp(dy/Math.hypot(dx,dy,dz),-1,1))+dragPol,-.08,1.05);
    camera.position.set(
      tgt[0]+dist*Math.cos(pol)*Math.sin(az),
      tgt[1]+dist*Math.sin(pol),
      tgt[2]+dist*Math.cos(pol)*Math.cos(az));
    camera.lookAt(tgt[0],tgt[1],tgt[2]);
    /* snowfall: heavy and clearly visible by day, fullest at night;
       fades smoothly with the Snow switch */
    var snowTarget=snowOn?1:0;
    snowT+=(snowTarget-snowT)*Math.min(1,dt*2.2);
    if(Math.abs(snowTarget-snowT)<.003)snowT=snowTarget;
    snow.visible=snowT>.004;
    if(snow.visible){
      snowUni.uTime.value+=dt;
      var sFrac=modeM<1?lerp(.90,.97,modeM):lerp(.97,1,modeM-1);
      var sAlpha=modeM<1?lerp(.92,1,modeM):lerp(1,1.02,modeM-1);
      snowUni.uFrac.value=sFrac;
      snowUni.uAlpha.value=sAlpha*snowT;
    }
    /* whiteout: fog closes in and the sky flattens to overcast grey,
       so the hill and far wings wash out with distance; the sun
       diffuses, clouds and stars disappear into the murk */
    var fogNear=modeM<1?lerp(56,40,modeM):lerp(40,34,modeM-1);
    var fogFar=modeM<1?lerp(198,150,modeM):lerp(150,130,modeM-1);
    scene.fog.near=lerp(150,fogNear,snowT);
    scene.fog.far=lerp(360,fogFar,snowT);
    scene.fog.color.lerp(modeLerp(snowFogC,modeM,snowTmp1),snowT*.92);
    skyUni.top.value.lerp(modeLerp(snowSkyTop,modeM,snowTmp1),snowT*.9);
    skyUni.hor.value.lerp(modeLerp(snowSkyHor,modeM,snowTmp2),snowT*.9);
    sun.intensity*=1-.5*snowT*(1-modeM*.32);
    hemi.intensity*=1+.18*snowT;
    cloudMat.opacity*=1-.88*snowT;
    cloudGroup.visible=cloudMat.opacity>.03;
    starMat.opacity*=1-snowT;
    /* heavy accumulation whenever snow is on: caps fade in, lawns
       and hill go white (eased at night so they don't glow) */
    snowCapMat.opacity=snowT*.97;
    pineSnowMat.opacity=snowT*.5;
    var capsOn=snowT>.02;
    for(var ci=0;ci<capMeshes.length;ci++)capMeshes[ci].visible=capsOn;
    var dust=snowT*lerp(1,.45,modeM/2);
    for(var di=0;di<dustMats.length;di++){
      dustMats[di].emissive.copy(dustCol);
      dustMats[di].emissiveIntensity=dust*dustAmt[di];
    }
    renderer.render(scene,camera);
  }
  applyMode(0);
  requestAnimationFrame(frame);
})();
