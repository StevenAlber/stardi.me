/* stardi.me — lehe käitumine. Vormi- ja makseloogika on sama mis varem (Web3Forms → Stripe Payment Link). */
(function(){
  'use strict';

  /* Ajutised teated (aastalõpu hinnarida ja koondamiste lause).
     Nähtavad ainult enne ühist ajapiiri 2026-12-31T22:00:00Z = 1.1.2027 00:00 Eesti aja järgi.
     Ilma JavaScriptita jäävad need peitu (atribuut hidden). */
  function nowMs(){ return (window.__STARDI_NOW__ !== undefined) ? Number(window.__STARDI_NOW__) : Date.now(); }
  document.querySelectorAll('[data-until]').forEach(function(el){
    var until = Date.parse(el.getAttribute('data-until'));
    if (isNaN(until)) return;
    var left = until - nowMs();
    if (left > 0) {
      el.hidden = false;
      if (left < 2147483000) setTimeout(function(){ el.hidden = true; }, left);
    } else {
      el.hidden = true;
    }
  });

  /* Sujuv ilmumine */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function(el){ io.observe(el); });
  } else {
    reveals.forEach(function(el){ el.classList.add('visible'); });
  }

  /* Päis ja mobiili püsiriba */
  var nav = document.getElementById('nav');
  var sticky = document.getElementById('stickyCta');
  var hero = document.querySelector('.hero');
  var kontakt = document.getElementById('kontakt');
  function onScroll(){
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
    if (sticky && hero && kontakt) {
      var heroBot = hero.getBoundingClientRect().bottom;
      var kTop = kontakt.getBoundingClientRect().top;
      sticky.classList.toggle('visible', heroBot < 0 && kTop > window.innerHeight);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Valdkonna valik */
  var ta = document.getElementById('idea');
  document.querySelectorAll('.idea-tag').forEach(function(tag){
    tag.addEventListener('click', function(){
      var on = !tag.classList.contains('selected');
      tag.classList.toggle('selected', on);
      tag.setAttribute('aria-pressed', on ? 'true' : 'false');
      var vals = Array.prototype.map.call(document.querySelectorAll('.idea-tag.selected'), function(t){ return t.dataset.v; });
      var existing = ta.value.replace(/^Valdkonnad: .*\n?/, '').trim();
      ta.value = vals.length ? 'Valdkonnad: ' + vals.join(', ') + (existing ? '\n' + existing : '') : existing;
    });
  });

  /* Tellimisvorm */
  function showErr(id, msg){
    var f = document.getElementById(id);
    f.style.borderColor = '#D93A2B';
    f.focus();
    alert(msg);
    f.addEventListener('input', function(){ f.style.borderColor = ''; }, { once: true });
  }
  var PAGE_LOADED_AT = Date.now();
  var PAYMENT_LINK = 'https://buy.stripe.com/8x23cvdS5a5Df1K4xWasg07';
  var BTN_TEXT = 'Soovin alustada \u2014 349 \u20ac';

  function handleSubmit(e){
    e.preventDefault();
    // Rämpsukaitse: honeypot täidetud VÕI vorm täidetud alla 2 sek = robot
    if (document.getElementById('company_website').value) { window.location.href = PAYMENT_LINK; return; }
    if (Date.now() - PAGE_LOADED_AT < 2000) { alert('Palun t\u00e4ida vorm rahulikult \u2013 proovi uuesti.'); return; }
    var name = document.getElementById('name').value.trim();
    var email = document.getElementById('email').value.trim();
    var idea = document.getElementById('idea').value.trim();
    var tags = document.querySelectorAll('.idea-tag.selected');
    if (!name) { showErr('name', 'Palun sisesta oma nimi'); return; }
    if (!email || email.indexOf('@') < 0 || email.indexOf('.') < 0) { showErr('email', 'Palun sisesta korrektne e-post'); return; }
    if (!idea && tags.length === 0) { alert('Palun vali v\u00e4hemalt \u00fcks valdkond v\u00f5i kirjelda, mis sind huvitab'); return; }
    var btn = document.getElementById('submitBtn');
    btn.textContent = 'Saadan andmed...';
    btn.classList.add('is-sending');
    btn.disabled = true;
    var situation = document.getElementById('situation').value;
    var language = document.getElementById('language').value;
    var formData = {
      access_key: '908f25a7-022f-4318-9c81-ad416e0d176c',
      name: name, email: email, situation: situation, language: language,
      idea: document.getElementById('idea').value,
      subject: 'Uus taotlus: ' + name + ' \u2014 stardi.me'
    };
    var paymentUrl = PAYMENT_LINK
      + '?prefilled_email=' + encodeURIComponent(email)
      + '&client_reference_id=' + encodeURIComponent(name);
    function reset(){ btn.textContent = BTN_TEXT; btn.classList.remove('is-sending'); btn.disabled = false; }
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(formData)
    }).then(function(r){ return r.json(); }).then(function(d){
      if (d.success) { btn.textContent = 'Suunan maksele...'; window.location.href = paymentUrl; }
      else { reset(); alert('Andmete saatmisel tekkis viga. Palun proovi uuesti.'); }
    }).catch(function(){
      reset(); alert('Andmete saatmisel tekkis viga. Palun proovi uuesti v\u00f5i kirjuta hello@stardi.me');
    });
  }
  var form = document.getElementById('startForm');
  if (form) form.addEventListener('submit', handleSubmit);
  window.handleSubmit = handleSubmit;
})();
