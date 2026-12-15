/* Full-site coverage: mobile nav, account, contact form, cookie consent */
(function(){
  var menuBtn=document.getElementById('menuBtn'),nav=document.getElementById('mainNav');
  menuBtn.addEventListener('click',function(){
    var open=nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded',open?'true':'false');
  });
  nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){
    nav.classList.remove('open');menuBtn.setAttribute('aria-expanded','false')})});

  var acct=document.getElementById('accountDialog'),acctMode='Register';
  document.querySelectorAll('[data-account]').forEach(function(b){
    b.addEventListener('click',function(){
      acctMode=b.getAttribute('data-account');
      document.getElementById('acctTitle').textContent=acctMode;
      document.getElementById('acctSubmit').textContent=acctMode+' by email';
      document.getElementById('acctSub').textContent=acctMode==='Register'
        ?'Create your guest account for faster bookings and community offers. This demo sends the request to the hotel by email — the final build adds secure sign-in.'
        :'Welcome back. This demo requests a sign-in link from the hotel by email — the final build adds secure sign-in.';
      if(typeof acct.showModal==='function')acct.showModal();else acct.setAttribute('open','');
    });
  });
  function closeAcct(){if(acct.open)acct.close();else acct.removeAttribute('open')}
  document.getElementById('acctClose').addEventListener('click',closeAcct);
  acct.addEventListener('click',function(e){if(e.target===acct)closeAcct()});
  document.getElementById('acctForm').addEventListener('submit',function(e){
    e.preventDefault();
    var name=document.getElementById('acctName').value.trim();
    var email=document.getElementById('acctEmail').value.trim();
    var body='Assalam-o-Alaikum Grand Montis,%0A%0AI would like to '+acctMode.toLowerCase()+' for a guest account.%0A%0AName: '+encodeURIComponent(name)+'%0AEmail: '+encodeURIComponent(email);
    var a=document.createElement('a');a.href='mailto:info@grandmontishotel.com?subject='+encodeURIComponent(acctMode+' — Grand Montis guest account')+'&body='+body;document.body.appendChild(a);a.click();a.remove();
    closeAcct();
  });

  function touchText(){
    return ['Assalam-o-Alaikum Grand Montis,','',
      'Name: '+document.getElementById('tfName').value.trim(),
      'Email: '+document.getElementById('tfEmail').value.trim(),
      'Subject: '+(document.getElementById('tfSubject').value.trim()||'General enquiry'),'',
      document.getElementById('tfMessage').value.trim()].join('\n');
  }
  document.getElementById('touchForm').addEventListener('submit',function(e){
    e.preventDefault();
    var t=touchText();
    document.getElementById('dlgTitle').textContent='Your message is ready';
    document.getElementById('dlgSub').textContent='Send it straight to the hotel on WhatsApp (+92-335-0000-996), or copy it here.';
    document.getElementById('enquiryText').textContent=t;
    var wa=document.getElementById('waBtn');
    wa.href='https://wa.me/923350000996?text='+encodeURIComponent(t);
    wa.style.display='';
    if(window.__demoCount)window.__demoCount('enquiry');
    if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
  });
  document.getElementById('tfMail').addEventListener('click',function(){
    var subj=document.getElementById('tfSubject').value.trim()||'Website enquiry';
    var a=document.createElement('a');a.href='mailto:info@grandmontishotel.com?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(touchText());document.body.appendChild(a);a.click();a.remove();
  });

  var cookie=document.getElementById('cookieBar');
  var cookieShown=false;
  function showCookie(){if(!cookieShown){cookieShown=true;cookie.hidden=false}}
  setTimeout(showCookie,14000);
  window.addEventListener('scroll',function(){if(window.scrollY>700)showCookie()},{passive:true});
  function hideCookie(){cookie.hidden=true}
  document.getElementById('cookieAccept').addEventListener('click',hideCookie);
  document.getElementById('cookieDecline').addEventListener('click',hideCookie);
  var priv=document.getElementById('privacyDialog');
  function closePriv(){if(priv.open)priv.close();else priv.removeAttribute('open')}
  document.getElementById('cookiePolicy').addEventListener('click',function(){
    if(typeof priv.showModal==='function')priv.showModal();else priv.setAttribute('open','')});
  document.getElementById('privClose').addEventListener('click',closePriv);
  document.getElementById('privDone').addEventListener('click',closePriv);
  priv.addEventListener('click',function(e){if(e.target===priv)closePriv()});
})();
