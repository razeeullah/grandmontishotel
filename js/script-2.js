/* Snow switch for the 3D tour only — the hero stays clear.
   On by default; off when the visitor prefers reduced motion.
   The tour listens for the same state. */
(function(){
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on=!reduced;
  window.__snowOn=on;
  var btn=document.getElementById('snowToggle');
  function reflect(){if(btn)btn.setAttribute('aria-pressed',on?'true':'false');
    document.body.classList.toggle('snow-on',on)}
  reflect();
  if(btn)btn.addEventListener('click',function(){
    on=!on;window.__snowOn=on;reflect();
    window.dispatchEvent(new CustomEvent('gm-snow',{detail:{on:on}}));
  });
})();
