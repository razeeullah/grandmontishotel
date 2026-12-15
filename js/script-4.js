/* Live demo project: owner console, ROI, room/gallery modals, agency mode tabs, guided pitch */
(function(){
  var counts={enquiry:0,room:0,floor:0,gallery:0};
  var els={enquiry:'cntEnquiry',room:'cntRoom',floor:'cntFloor',gallery:'cntGallery'};
  window.__demoCount=function(k){
    if(!(k in counts))return;counts[k]++;
    var el=document.getElementById(els[k]);if(el)el.textContent=counts[k];
  };
  function pkr(n){return 'Rs '+Math.round(n).toLocaleString('en-US')}
  var rates={};
  document.querySelectorAll('[data-rate-input]').forEach(function(inp){
    rates[inp.getAttribute('data-rate-input')]=+inp.value||0;
    inp.addEventListener('input',function(){
      rates[inp.getAttribute('data-rate-input')]=Math.max(0,+inp.value||0);update();
    });
  });
  var disc=document.getElementById('demoDiscount'),discOut=document.getElementById('demoDiscountOut');
  var announceIn=document.getElementById('demoAnnounceInput'),announce=document.getElementById('demoAnnounce');
  function estimate(){
    var room=document.getElementById('roomSel').value;
    var useRoom=rates[room]!=null?room:'Deluxe Room';
    var nights=Math.max(1,Math.round((new Date(co.value)-new Date(ci.value))/864e5)||1);
    var rate=rates[useRoom]||0,d=+disc.value||0;
    var gross=rate*nights,total=gross*(1-d/100);
    return {room:room,useRoom:useRoom,nights:nights,rate:rate,d:d,gross:gross,total:total};
  }
  function update(){
    document.querySelectorAll('[data-rate-display]').forEach(function(el){
      el.textContent=pkr(rates[el.getAttribute('data-rate-display')]||0)+' / night';
    });
    discOut.textContent=disc.value+'% off';
    announce.textContent=announceIn.value||'Book direct for the best rate we offer anywhere';
    var e=estimate();
    document.getElementById('estRoom').textContent=e.room+(e.room!==e.useRoom?' (priced as '+e.useRoom+')':'');
    document.getElementById('estDates').textContent=fmt(ci.value)+' → '+fmt(co.value)+' · '+e.nights+' night'+(e.nights>1?'s':'');
    document.getElementById('estRate').textContent=pkr(e.rate)+' × '+e.nights;
    document.getElementById('estDiscount').textContent='−'+e.d+'% · save '+pkr(e.gross-e.total);
    document.getElementById('estTotal').textContent=pkr(e.total);
    var avg=Object.keys(rates).reduce(function(a,k){return a+rates[k]},0)/Math.max(1,Object.keys(rates).length);
    var bookings=+document.getElementById('roiBookings').value||0;
    var comm=+document.getElementById('roiCommission').value||0;
    var shift=+document.getElementById('roiShift').value||0;
    var monthly=bookings*(shift/100)*avg*(comm/100);
    document.getElementById('roiMonthly').textContent=pkr(monthly)+' / month';
    document.getElementById('roiYearly').textContent=pkr(monthly*12)+' a year at an average published rate of '+pkr(avg);
  }
  disc.addEventListener('input',update);
  announceIn.addEventListener('input',update);
  ['roiBookings','roiCommission','roiShift'].forEach(function(id){
    document.getElementById(id).addEventListener('input',update);
  });
  [ci,co,document.getElementById('roomSel'),document.getElementById('guests')].forEach(function(el){
    el.addEventListener('change',update);
  });
  update();

  /* Agency Pitch & Owner Mode tabs & drawer toggle */
  var agencySec=document.getElementById('agency-mode');
  var agencyBtn=document.getElementById('agencyModeBtn');
  var tabBtns=document.querySelectorAll('[data-agency-tab]');
  var tabPanels=document.querySelectorAll('.agency-panel');
  function setAgencyTab(id){
    if(agencySec)agencySec.hidden=false;
    if(agencyBtn)agencyBtn.setAttribute('aria-expanded','true');
    tabBtns.forEach(function(b){
      b.setAttribute('aria-selected',b.getAttribute('data-agency-tab')===id?'true':'false');
    });
    tabPanels.forEach(function(p){p.hidden=(p.id!==id)});
  }
  tabBtns.forEach(function(b){
    b.addEventListener('click',function(){setAgencyTab(b.getAttribute('data-agency-tab'))});
  });
  if(agencyBtn&&agencySec){
    agencyBtn.addEventListener('click',function(){
      agencySec.hidden=false;
      agencyBtn.setAttribute('aria-expanded','true');
      agencySec.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    });
  }
  document.querySelectorAll('[data-open-agency]').forEach(function(el){
    el.addEventListener('click',function(){setAgencyTab('demo')});
  });

  document.getElementById('demoEnquiryBtn').addEventListener('click',function(){
    var e=estimate();
    pendingNote='Demo estimate: '+pkr(e.total)+' for '+e.nights+' night'+(e.nights>1?'s':'')+
      ' after '+e.d+'% direct discount (published rate — please confirm availability)';
    document.getElementById('dlgTitle').textContent='Your enquiry is ready';
    window.__demoCount('enquiry');openEnquiry();
  });
  document.querySelectorAll('[data-room]').forEach(function(b){
    b.addEventListener('click',function(){
      document.getElementById('dlgTitle').textContent='Your enquiry is ready';
      window.__demoCount('enquiry');update();
    });
  });
  document.getElementById('book').addEventListener('submit',function(){
    document.getElementById('dlgTitle').textContent='Your enquiry is ready';
    window.__demoCount('enquiry');
  });
  document.querySelectorAll('[data-tier]').forEach(function(b){
    b.addEventListener('click',function(){
      document.getElementById('dlgTitle').textContent='Pitch follow-up ready';
      document.getElementById('waBtn').style.display='none';
      document.getElementById('dlgSub').textContent='Copy-paste message for the client — pricing stays in the meeting, this just opens the door.';
      document.getElementById('enquiryText').textContent=
        'Assalam-o-Alaikum, thank you for your time today.\n\n'+
        'As discussed, the '+b.getAttribute('data-tier')+' package rebuilds Grand Montis as a direct-booking site: '+
        'a clear homepage with direct booking, a scrollable 3D model of the hotel, room details with real rates, packages you control, and monthly enquiry reporting.\n\n'+
        'Next step: verify hosting reachability, confirm room rates and names, and we start Week 1. Shall I send the full proposal?';
      if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
    });
  });

  /* Room detail modal */
  var roomData={
    'Standard Room':{img:'assets/twin.webp',tag:'Up to 2 adults, 1 child · Rs 9,500',
      desc:'Two beds or a double facing the valley slope, with en-suite hot water, Wi-Fi, and 24/7 room service.',
      list:['Up to 2 adults, 1 child','Mountain-view setting','En-suite with hot shower','High-speed Wi-Fi · 24/7 room service']},
    'Deluxe Room':{img:'assets/deluxe.jpg',tag:'Most booked · Up to 2 adults',
      desc:'King bed facing a full wall of glass overlooking the Thandiani pine forest.',
      list:['Up to 2 adults','King bed, forest-view window','En-suite with hot shower','Steps from DinX Restaurant']},
    'Royal Suite':{img:'assets/royal.jpg',tag:'Special rate · Up to 2 adults, 1 child',
      desc:'Opens onto its own private terrace above the lower lawn. Published special: Rs 9,000/night (regularly Rs 22,000).',
      list:['Up to 2 adults, 1 child','Private terrace over the lawn','En-suite with hot shower','Honeymoon package available']},
    'Family Executive':{img:'assets/family.jpg',tag:'For families · Up to 2 adults, 1 child',
      desc:'Extra space and a sitting area for families under one roof, steps from DinX Restaurant.',
      list:['Up to 2 adults, 1 child','Separate sitting area','En-suite with hot shower','Weekend Family Escape package available']}
  };
  var roomDlg=document.getElementById('roomDialog'),currentRoom='Deluxe Room';
  document.querySelectorAll('[data-view-room]').forEach(function(b){
    b.addEventListener('click',function(){
      currentRoom=b.getAttribute('data-view-room');
      var d=roomData[currentRoom];if(!d)return;
      document.getElementById('roomDlgImg').src=d.img;
      document.getElementById('roomDlgImg').alt=currentRoom+' at Grand Montis';
      document.getElementById('roomDlgTag').textContent=d.tag;
      document.getElementById('roomDlgTitle').textContent=currentRoom;
      document.getElementById('roomDlgDesc').textContent=d.desc;
      document.getElementById('roomDlgList').innerHTML=d.list.map(function(x){return '<li>'+x+'</li>'}).join('');
      document.getElementById('roomDlgRate').textContent=pkr(rates[currentRoom]||0)+' / night';
      window.__demoCount('room');
      if(typeof roomDlg.showModal==='function')roomDlg.showModal();else roomDlg.setAttribute('open','');
    });
  });
  function closeRoom(){if(roomDlg.open)roomDlg.close();else roomDlg.removeAttribute('open')}
  document.getElementById('roomDlgClose').addEventListener('click',closeRoom);
  document.getElementById('roomDlgDone').addEventListener('click',closeRoom);
  roomDlg.addEventListener('click',function(e){if(e.target===roomDlg)closeRoom()});
  document.getElementById('roomDlgBook').addEventListener('click',function(){
    closeRoom();
    document.getElementById('roomSel').value=currentRoom;pendingNote='';update();
    document.getElementById('dlgTitle').textContent='Your enquiry is ready';
    window.__demoCount('enquiry');openEnquiry();
  });

  /* Gallery lightbox */
  var shots=[].slice.call(document.querySelectorAll('[data-gallery]')),lbIdx=0;
  var lb=document.getElementById('lightbox');
  function showShot(i){
    lbIdx=(i+shots.length)%shots.length;
    var img=shots[lbIdx].querySelector('img');
    document.getElementById('lbImg').src=img.getAttribute('src');
    document.getElementById('lbImg').alt=img.alt;
    document.getElementById('lbCap').textContent=shots[lbIdx].getAttribute('data-cap')+' · '+(lbIdx+1)+' / '+shots.length;
  }
  shots.forEach(function(b,i){b.addEventListener('click',function(){
    showShot(i);window.__demoCount('gallery');
    if(typeof lb.showModal==='function')lb.showModal();else lb.setAttribute('open','');
  })});
  document.getElementById('lbPrev').addEventListener('click',function(){showShot(lbIdx-1)});
  document.getElementById('lbNext').addEventListener('click',function(){showShot(lbIdx+1)});
  document.getElementById('lbClose').addEventListener('click',function(){
    if(lb.open)lb.close();else lb.removeAttribute('open')});
  lb.addEventListener('click',function(e){if(e.target===lb&&lb.open)lb.close()});

  /* Guided pitch presenter */
  var steps=[
    {sel:'#top',title:'A grounded hero for the actual hotel',
     text:'“Above the crowds, in the pines.” Opens on Grand Montis by day with plainspoken mountain-lodge positioning and two direct actions. Booking stays paired with room rates below.'},
    {sel:'#film',film:true,title:'Real property footage, scrubbed by scroll',
     text:'Grand Montis’ own film scrubbed chapter by chapter as the visitor scrolls — aerial arrival, glass lift, DinX dining room, pine mist, and morning breakfast.'},
    {sel:'#tour',tour:true,title:'Interactive 3D property model',
     text:'Modelled feature by feature from the hotel photographs. Guests can drag to orbit, toggle Day/Dusk/Night, switch snowfall, or open Exploded View.'},
    {sel:'#rooms',title:'Published rates and WhatsApp booking funnel',
     text:'Standard Rs 9,500, Deluxe Rs 14,500, Royal Suite Rs 9,000 special (fixed from the live site’s -144% error to 59% saved), and Family Executive Rs 28,000, feeding straight into WhatsApp.'},
    {sel:'#facilities',title:'Consolidated ridge life & ten hotel facilities',
     text:'Merged duplicate Experiences and Facilities card grids into three concrete ridge photographs and a scannable 10-item specification ledger.'},
    {sel:'#demo',tab:'demo',title:'Agency Mode: live owner rate console & ROI',
     text:'Separated below the guest site so pricing never interrupts guests. Edit nightly rates live to watch room cards and commission retention update immediately.'},
    {sel:'#pitch',tab:'pitch',title:'Agency Mode: current website audit',
     text:'Side-by-side comparison of the current site gaps (reachability, broken discount maths, hidden rates) against this direct-booking rebuild.'},
    {sel:'.tier-grid',tab:'pitch',title:'Project tiers & six-week schedule',
     text:'Essential $1,500, Premium $2,500, Signature $3,500 — with the 3D tour, scroll film, and owner console in Signature.'},
    {sel:'.final',title:'Clear closing path',
     text:'Guest experience ends cleanly on a single availability action; agency tools remain cleanly tucked below the guest footer.'}
  ];
  var bar=document.getElementById('pitchBar'),stepIdx=-1,autoTimer=null;
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function goStep(i){
    stepIdx=Math.max(0,Math.min(steps.length-1,i));
    var st=steps[stepIdx];
    document.getElementById('pitchStep').textContent='Guided pitch · Step '+(stepIdx+1)+' of '+steps.length;
    document.getElementById('pitchTitle').textContent=st.title;
    document.getElementById('pitchText').textContent=st.text;
    document.getElementById('pitchCount').textContent=(stepIdx+1)+' / '+steps.length;
    document.getElementById('pitchPrev').disabled=stepIdx===0;
    document.getElementById('pitchNext').textContent=stepIdx===steps.length-1?'Finish':'Next →';
    if(st.tab)setAgencyTab(st.tab);
    if(st.tour||st.film){
      var secEl=document.getElementById(st.tour?'tour':'film');
      var total=secEl.offsetHeight-window.innerHeight;
      var y=secEl.getBoundingClientRect().top+window.scrollY+total*.55;
      window.scrollTo({top:y,behavior:reduced?'auto':'smooth'});
      if(st.tour)window.__demoCount('floor');
    }else{
      var el=document.querySelector(st.sel);
      if(el)el.scrollIntoView({behavior:reduced?'auto':'smooth',block:st.sel==='.tier-grid'?'center':'start'});
    }
  }
  function stopAuto(){
    if(autoTimer)clearInterval(autoTimer);autoTimer=null;
    var b=document.getElementById('pitchAuto');
    b.textContent='Auto-play';b.setAttribute('aria-pressed','false');
  }
  function exitPitch(){stopAuto();if(typeof setSpin==='function')setSpin(false);bar.classList.remove('on');stepIdx=-1}
  document.querySelectorAll('.js-start-pitch').forEach(function(b){
    b.addEventListener('click',function(){bar.classList.add('on');goStep(0)});
  });
  document.getElementById('pitchNext').addEventListener('click',function(){
    if(stepIdx>=steps.length-1)exitPitch();else goStep(stepIdx+1);
  });
  document.getElementById('pitchPrev').addEventListener('click',function(){goStep(stepIdx-1)});
  document.getElementById('pitchExit').addEventListener('click',exitPitch);
  document.getElementById('pitchAuto').addEventListener('click',function(){
    if(autoTimer){stopAuto();return}
    this.textContent='Pause';this.setAttribute('aria-pressed','true');
    autoTimer=setInterval(function(){
      if(stepIdx>=steps.length-1){exitPitch()}else goStep(stepIdx+1);
    },7000);
  });
  document.addEventListener('keydown',function(e){
    if(!bar.classList.contains('on'))return;
    if(e.key==='ArrowRight')document.getElementById('pitchNext').click();
    else if(e.key==='ArrowLeft')document.getElementById('pitchPrev').click();
    else if(e.key==='Escape')exitPitch();
  });
})();
