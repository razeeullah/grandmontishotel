/* Scroll film: scrolling scrubs the hotel's own video, chapter by chapter */
(function(){
  var sec=document.getElementById('film'),video=document.getElementById('filmVideo');
  if(!sec||!video)return;
  var caps=Array.prototype.slice.call(sec.querySelectorAll('.film-cap'));
  var dots=Array.prototype.slice.call(sec.querySelectorAll('.film-dot'));
  var fill=document.getElementById('filmFill'),hint=document.getElementById('filmHint');
  var playBtn=document.getElementById('filmPlay');
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var duration=36.17,shown=0,playing=false,playY=0,raf=null,active=-1;
  if(reduced)hint.textContent='Press play to watch the film';
  video.addEventListener('loadedmetadata',function(){
    if(video.duration&&isFinite(video.duration))duration=video.duration;
  });
  function clamp(v){return Math.max(0,Math.min(1,v))}
  function progress(){
    var total=sec.offsetHeight-window.innerHeight;
    if(total<=0)return 0;
    return clamp(-sec.getBoundingClientRect().top/total);
  }
  function setChapter(p){
    var idx=0;
    caps.forEach(function(c,i){if(p>=parseFloat(c.getAttribute('data-at'))-0.001)idx=i});
    if(idx!==active){
      active=idx;
      caps.forEach(function(c,i){
        c.classList.toggle('active',i===idx);
        if(i===idx)c.removeAttribute('aria-hidden');else c.setAttribute('aria-hidden','true');
      });
      dots.forEach(function(d,i){
        d.classList.toggle('active',i===idx);
        if(i===idx)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current');
      });
    }
    fill.style.transform='scaleY('+p+')';
    hint.style.opacity=(p>0.015||playing)?'0':'1';
  }
  function frame(){
    raf=requestAnimationFrame(frame);
    if(playing){shown=clamp(video.currentTime/duration);setChapter(shown);return}
    var target=progress();
    shown+=(target-shown)*0.14;
    if(Math.abs(target-shown)<0.0004)shown=target;
    setChapter(shown);
    if(reduced)return;
    var t=shown*Math.max(0,duration-0.05);
    if(video.readyState>=1&&!video.seeking&&Math.abs(video.currentTime-t)>0.04){
      try{video.currentTime=t}catch(e){}
    }
  }
  function start(){if(raf===null)frame()}
  function stop(){if(raf!==null){cancelAnimationFrame(raf);raf=null}}
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting)start();else if(!playing)stop()});
    },{rootMargin:'20% 0px'}).observe(sec);
    /* fetch the film only as the guest approaches it, so the hero stays fast */
    var loader=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){video.preload='auto';if(video.readyState<2)video.load();loader.disconnect()}
      });
    },{rootMargin:'180% 0px'});
    loader.observe(sec);
  }else{start()}
  function setPlayLabel(){
    playBtn.textContent=playing?'❚❚ Pause':(shown>=0.99?'↺ Replay film':'▶ Play film');
    playBtn.setAttribute('aria-label',playing?'Pause the hotel film':'Play the hotel film');
  }
  playBtn.addEventListener('click',function(){
    if(playing){playing=false;video.pause();shown=progress();setPlayLabel();return}
    if(shown>=0.99||video.ended)video.currentTime=0;
    playing=true;playY=window.scrollY;start();
    var pr=video.play();
    if(pr&&pr.catch)pr.catch(function(){playing=false;setPlayLabel()});
    setPlayLabel();
  });
  video.addEventListener('ended',function(){playing=false;shown=1;setChapter(1);setPlayLabel()});
  window.addEventListener('scroll',function(){
    if(playing&&Math.abs(window.scrollY-playY)>6){
      playing=false;video.pause();shown=progress();setPlayLabel();
    }
  },{passive:true});
  dots.forEach(function(d){
    d.addEventListener('click',function(){
      var at=parseFloat(d.getAttribute('data-go'));
      var total=sec.offsetHeight-window.innerHeight;
      var y=sec.offsetTop+at*total;
      window.scrollTo({top:y,behavior:reduced?'auto':'smooth'});
    });
  });
  setChapter(0);
})();
