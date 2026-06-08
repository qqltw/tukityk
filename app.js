/* Тукитук — interactions v2 */
(function(){
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---- nav scroll + theme ---- */
  var nav = document.getElementById('nav');
  var sections = [].slice.call(document.querySelectorAll('[data-nav-theme]'));
  function onScroll(){
    nav.classList.toggle('scrolled', scrollY > 30);
    // detect dark scene under nav
    var y = 60, dark = false;
    for (var i=0;i<sections.length;i++){
      var r = sections[i].getBoundingClientRect();
      if (r.top <= y && r.bottom >= y){ dark = sections[i].dataset.navTheme === 'dark'; break; }
    }
    // default scenes (paper) → light theme nav
    if (!dark){
      // check any scene at y
      var allScenes = document.querySelectorAll('section,header,footer');
      for (var i=0;i<allScenes.length;i++){
        var r = allScenes[i].getBoundingClientRect();
        if (r.top <= y && r.bottom >= y){
          dark = (allScenes[i].dataset && allScenes[i].dataset.navTheme === 'dark');
          break;
        }
      }
    }
    nav.classList.toggle('dark', dark);
  }
  addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  /* ---- mobile menu ---- */
  var ov = document.getElementById('mOver');
  document.getElementById('burger').onclick = function(){ ov.classList.add('open'); };
  document.getElementById('mClose').onclick = function(){ ov.classList.remove('open'); };
  ov.querySelectorAll('a').forEach(function(a){ a.onclick = function(){ ov.classList.remove('open'); }; });

  /* ---- hero orbs ---- */
  var orbs = document.getElementById('orbs');
  if (orbs && !reduce){
    for (var i=0;i<12;i++){
      var b = document.createElement('i');
      var s = 8+Math.random()*46;
      b.style.width = s+'px'; b.style.height = s+'px';
      b.style.left = Math.random()*100+'%';
      b.style.animationDuration = (9+Math.random()*9)+'s';
      b.style.animationDelay = (-Math.random()*12)+'s';
      orbs.appendChild(b);
    }
  }

  /* ---- reveal on scroll ---- */
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (!e.isIntersecting) return;
      var el = e.target;
      if (el.hasAttribute('data-stagger')){
        var k = el.children, d = 0;
        for (var i=0;i<k.length;i++){ k[i].style.transitionDelay = d+'ms'; d += 70; }
      }
      el.classList.add('in');
      io.unobserve(el);
      if (el.querySelector('[data-count]') || el.hasAttribute('data-count')) startCounts(el);
    });
  }, {threshold:0.01, rootMargin:'0px 0px -10% 0px'});
  function revealNow(){
    document.querySelectorAll('.reveal:not(.in),[data-stagger]:not(.in)').forEach(function(el){
      var r = el.getBoundingClientRect();
      if (r.top < innerHeight - 60){
        if (el.hasAttribute('data-stagger')){
          var k = el.children, d = 0;
          for (var i=0;i<k.length;i++){ k[i].style.transitionDelay = d+'ms'; d += 70; }
        }
        el.classList.add('in');
        if (el.querySelector('[data-count]')) startCounts(el);
      }
    });
  }
  document.querySelectorAll('.reveal,[data-stagger]').forEach(function(el){ io.observe(el); });
  addEventListener('load', revealNow);
  setTimeout(revealNow, 300);

  /* ---- count up ---- */
  function startCounts(scope){
    scope.querySelectorAll('[data-count]').forEach(function(el){
      if (el._c) return; el._c = true;
      var target = parseFloat(el.dataset.count);
      var dec = parseInt(el.dataset.dec||'0',10);
      var suf = el.dataset.suffix||'';
      if (reduce){ el.textContent = fmt(target,dec)+suf; return; }
      var dur = 1600, t0 = null;
      function step(ts){
        if (!t0) t0 = ts;
        var p = Math.min((ts-t0)/dur,1);
        var ease = 1-Math.pow(1-p,3);
        el.textContent = fmt(target*ease,dec)+suf;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = fmt(target,dec)+suf;
      }
      requestAnimationFrame(step);
    });
  }
  function fmt(n,dec){
    if (dec > 0) return n.toFixed(dec).replace('.',',');
    return Math.round(n).toLocaleString('ru-RU');
  }

  /* ---- reviews ---- */
  var REVIEWS = [
    {n:'Анастасия К.',src:'Яндекс',d:'12 мая',t:'роллы — лучшие в ростове. упаковка как у бутика, всё свежее, туки прилетел за 28 минут.'},
    {n:'Дмитрий Л.',src:'App Store',d:'8 мая',t:'давно не видел такого внимания к деталям. приложение работает четко, пушит когда курьер у двери.'},
    {n:'Марина Р.',src:'2ГИС',d:'2 мая',t:'пицца дровяная — реально дровяная. корочка хрустит, начинка щедрая. браво шефу.'},
    {n:'Олег П.',src:'Яндекс',d:'29 апр',t:'заказывал на корпоратив — приехало вовремя, эстетично подано. коллеги в восторге.'},
    {n:'Sofia M.',src:'App Store',d:'24 апр',t:'матча латте — реально церемониальная. чувствуется качество. бренд цепляет с первого касания.'},
    {n:'Артём В.',src:'2ГИС',d:'20 апр',t:'без агрегаторов и комиссий — заказ выгоднее, чем в delivery club. бонусы реально копятся.'},
    {n:'Карина Н.',src:'Яндекс',d:'18 апр',t:'вок с уткой — топ. порция большая, соус не водянистый. фирменная коробка — даже жалко выкидывать.'},
    {n:'Виктория Ш.',src:'App Store',d:'15 апр',t:'десерты идеальные для подарка. чизкейк выглядит как из инсты — и на вкус соответствует.'}
  ];
  var star = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.3 6.9.7-5.1 4.6 1.4 6.8L12 17.8 5.9 20.4l1.4-6.8L2.2 9l6.9-.7z"/></svg>';
  var track = document.getElementById('revTrack');
  if (track){
    var html = '';
    REVIEWS.concat(REVIEWS).forEach(function(r){
      html += '<article class="rev-card">'+
        '<div class="rh"><div class="ava"><img src="assets/tuki.svg" alt=""></div>'+
        '<div class="rn"><b>'+r.n+'</b><small>'+r.src+'</small></div></div>'+
        '<div class="stars">'+star+star+star+star+star+'</div>'+
        '<p>'+r.t+'</p>'+
        '<div class="rd">'+r.d+' — проверено</div>'+
        '</article>';
    });
    track.innerHTML = html;
    var bs = document.getElementById('bigStars');
    if (bs) bs.innerHTML = star+star+star+star+star;
    if (!reduce){
      var x = 0, speed = 0.4, paused = false, half = 0;
      var wrap = track.parentNode;
      wrap.addEventListener('mouseenter', function(){ paused = true; });
      wrap.addEventListener('mouseleave', function(){ paused = false; });
      function loop(){
        if (!half) half = track.scrollWidth/2;
        if (!paused){
          x -= speed;
          if (Math.abs(x) >= half) x = 0;
          track.style.transform = 'translateX('+x+'px)';
        }
        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);
    }
  }

  /* ---- map search demo ---- */
  var ms = document.querySelector('.map-search');
  if (ms){
    var btn = ms.querySelector('button'), inp = ms.querySelector('input');
    btn.onclick = function(){
      if (!inp.value.trim()){ inp.focus(); return; }
      btn.textContent = 'туки летит!';
      btn.style.background = 'var(--c-blue)';
      setTimeout(function(){ btn.textContent = 'проверить'; btn.style.background = ''; }, 1800);
    };
  }

  /* ---- categories click ---- */
  document.querySelectorAll('.cat').forEach(function(c){
    c.onclick = function(){ location.hash = 'app'; };
  });

  /* ---- cookie ---- */
  var ck = document.getElementById('cookie');
  if (!localStorage.getItem('tt-ck')){ setTimeout(function(){ ck.classList.add('show'); }, 2500); }
  function close(){ ck.classList.remove('show'); ck.classList.add('hide'); localStorage.setItem('tt-ck','1'); }
  document.getElementById('ckOk').onclick = close;
  document.getElementById('ckNo').onclick = close;
})();
