/* Live demo project: owner console, ROI, room/gallery modals, guided pitch */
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
        'a clear, premium homepage with direct booking, a scrollable 3D model of the hotel, room pages with real rates, offers you control, and a monthly bookings report.\n\n'+
        'Next step: verify the hosting reachability, confirm room rates and names, and we start Week 1. Shall I send the full proposal?';
      if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
    });
  });

  /* room detail modal — the room page, in miniature */
  var roomData={
    'Standard Room':{img:'assets/twin.webp',tag:'Adult 2 · Child 1 · Rs 9,500',
      desc:'Refined comfort with elegant interiors and modern amenities, surrounded by serene mountain views — a peaceful and relaxing retreat.',
      list:['Adult 2 · Child 1','Mountain-view setting','En-suite with hot shower','High-speed Wi-Fi · 24/7 room service']},
    'Deluxe Room':{img:'assets/deluxe.jpg',tag:'Most booked · Adult 2 · Child 0',
      desc:'The signature Grand Montis room — a king bed facing a full wall of glass and nothing but pines beyond it.',
      list:['Adult 2 · Child 0','King bed, forest-view window','En-suite with hot shower','Steps from DinX Restaurant']},
    'Royal Suite':{img:'assets/royal.jpg',tag:'Special rate · Adult 2 · Child 1',
      desc:'Our most private stay — the Royal Suite opens onto its own terrace over the lawn. Published special: Rs 9,000/night, was Rs 22,000.',
      list:['Adult 2 · Child 1','Private terrace over the lawn','En-suite with hot shower','Honeymoon package available']},
    'Family Executive':{img:'assets/family.jpg',tag:'For families · Adult 2 · Child 1',
      desc:'The family flagship — room for everyone to spread out under one roof, steps from the restaurant.',
      list:['Adult 2 · Child 1','Sitting area for the whole family','En-suite with hot shower','Weekend Family Escape package available']}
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

  /* gallery lightbox */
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

  /* guided pitch presenter */
  var steps=[
    {sel:'#top',title:'The hook — a clear hero, not a brochure',
     text:'“Above the crowds. In the pines.” The real hotel, one promise, two actions — no form, no clutter. Booking sits with the rooms, where dates turn into a pre-filled WhatsApp enquiry. Today guests leave to ask “rent per day?” on Facebook — this page answers before they ask.'},
    {sel:'#film',film:true,title:'The real hotel — scroll the film',
     text:'This is Grand Montis’ own film, scrubbed by the scroll: aerial arrival, the sign and glass lift, DinX, the lawns at dusk, rooms, mist over the ridge, breakfast above the clouds. No stock footage, no brochure words — the property sells itself, chapter by chapter, and ends on “Dine above the clouds” with a booking action.'},
    {sel:'#tour',tour:true,title:'The hotel in 3D — day to night',
     text:'Guests scroll and the camera travels around a true 3D model of the hotel, built feature by feature from its photographs — terraced gardens, the checkered glass lift, balconies and rooms, into dusk, ending on the whole property lit at night. Drag to look around, switch Day/Dusk/Night live, even lift the roofs in exploded view. It still ends in a booking action.'},
    {sel:'#rooms',title:'Rooms that sell themselves',
     text:'The hotel’s real published rates on every card — Standard Rs 9,500, Deluxe Rs 14,500, Royal Suite Rs 9,000 special (was Rs 22,000, “-144% Off” bug fixed to 59%), Family Executive Rs 28,000 — with adult/child occupancy. Tap “View room” for the room page in miniature.'},
    {sel:'#facilities',title:'Every feature from the current site — covered',
     text:'Nothing is lost in the redesign: Register/Sign in, English selector, About/Company/Vision/Mission, Blog, snooker room, high-speed Wi-Fi, 24/7 room service, meeting spaces, complimentary parking, DinX signature dining, join-our-community, the Get-in-Touch form, cookie consent and both real phone numbers. Each one rewritten to sell, with an enquiry path attached.'},
    {sel:'#demo',title:'The owner runs it — no code, no agency',
     text:'Change a rate live and watch the guest estimate move. Then the commission maths: every booking shifted from an agent to direct keeps that commission in the hotel. This report is the renewal argument.'},
    {sel:'#pitch',title:'Why rebuild — the audit',
     text:'Reachability 3/10, booking 2/10, SEO 2/10, trust 3/10. Agents already sell Grand Montis packages the hotel never listed. The hotel is sellable; the website is not.'},
    {sel:'.tier-grid',title:'Investment — Signature is the anchor',
     text:'Essential $1,500, Premium $2,500, Signature $3,500 — and the 3D model tour, hotel scroll film, owner console and ROI reporting only live in Signature. Six weeks from hosting fix to launch.'},
    {sel:'.final',title:'The close',
     text:'“Verify the hosting. Approve the concept. Start taking direct bookings.” One action everywhere on the page, every tap counted — that focus is what makes the Signature build pay for itself.'}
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
    document.getElementById('pitchNext').textContent=stepIdx===steps.length-1?'Finish ✓':'Next →';
    if(st.sel==='#demo')document.getElementById('demoCollapse').open=true;
    if(st.sel==='#pitch')document.getElementById('pitchCollapse').open=true;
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
    b.textContent='▶ Auto-play';b.setAttribute('aria-pressed','false');
  }
  function exitPitch(){stopAuto();setSpin(false);bar.classList.remove('on');stepIdx=-1}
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
    this.textContent='⏸ Pause';this.setAttribute('aria-pressed','true');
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
