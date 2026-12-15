var header=document.getElementById('siteHeader');
addEventListener('scroll',function(){header.classList.toggle('scrolled',scrollY>40)},{passive:true});
header.classList.toggle('scrolled',scrollY>40);

document.getElementById('notesToggle').addEventListener('change',function(e){
  document.body.classList.toggle('notes-on',e.target.checked);
});

var io=new IntersectionObserver(function(es){es.forEach(function(en){
  if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}})},{threshold:.12});
document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});

var ci=document.getElementById('checkin'),co=document.getElementById('checkout');
function iso(d){return d.toISOString().slice(0,10)}
var today=new Date(),defIn=new Date(Date.now()+7*864e5),defOut=new Date(Date.now()+9*864e5);
ci.min=iso(today);ci.value=iso(defIn);co.value=iso(defOut);co.min=iso(defIn);
ci.addEventListener('change',function(){
  var d=new Date(ci.value);d.setDate(d.getDate()+1);co.min=iso(d);
  if(co.value<=ci.value)co.value=iso(d);
});

var dlg=document.getElementById('enquiryDialog'),pendingNote='';
function fmt(v){return new Date(v+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}
function openEnquiry(){
  var nights=Math.round((new Date(co.value)-new Date(ci.value))/864e5);
  var room=document.getElementById('roomSel').value;
  var guests=document.getElementById('guests').value;
  var lines=['Assalam-o-Alaikum Grand Montis,','I would like to book direct:','',
    'Room: '+room,'Check-in: '+fmt(ci.value),'Check-out: '+fmt(co.value),
    'Nights: '+nights,'Guests: '+guests];
  if(pendingNote)lines.push('Interested in: '+pendingNote);
  lines.push('','Please confirm availability and the best direct rate. Thank you.');
  document.getElementById('enquiryText').textContent=lines.join('\n');
  var wa=document.getElementById('waBtn');
  wa.href='https://wa.me/923350000996?text='+encodeURIComponent(lines.join('\n'));
  wa.style.display='';
  document.getElementById('dlgSub').textContent=nights+' night'+(nights>1?'s':'')+' · '+room+' · '+guests+
    '. Send it straight to the hotel on WhatsApp (+92 335 0000996), or copy it here to see exactly what the guest sends.';
  if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
}
document.getElementById('book').addEventListener('submit',function(e){
  e.preventDefault();
  if(!ci.value||!co.value||co.value<=ci.value){ci.focus();return}
  openEnquiry();
});
document.querySelectorAll('[data-room]').forEach(function(b){
  b.addEventListener('click',function(){
    document.getElementById('roomSel').value=b.getAttribute('data-room');
    pendingNote=b.getAttribute('data-note')||'';
    openEnquiry();
  });
});
function closeDlg(){if(dlg.open)dlg.close();else dlg.removeAttribute('open');pendingNote=''}
document.getElementById('dlgClose').addEventListener('click',closeDlg);
document.getElementById('dlgDone').addEventListener('click',closeDlg);
dlg.addEventListener('click',function(e){if(e.target===dlg)closeDlg()});
document.getElementById('copyBtn').addEventListener('click',function(){
  var t=document.getElementById('enquiryText').textContent;
  function done(){var toast=document.getElementById('toast');toast.classList.add('show');
    setTimeout(function(){toast.classList.remove('show')},2200)}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,done);
  else{var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);
    ta.select();try{document.execCommand('copy')}catch(e){}ta.remove();done()}
});
