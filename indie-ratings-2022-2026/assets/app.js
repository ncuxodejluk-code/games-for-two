/* Подборка «в духе Hades»: карусель скриншотов, лайтбокс с листанием, кнопка «Наверх» */

/* --- карусели --- */
(function(){
  var roots = [].slice.call(document.querySelectorAll('[data-carousel]'));
  roots.forEach(function(root){
    var track = root.querySelector('.shots-track');
    var shots = [].slice.call(track.querySelectorAll('.shot'));
    if(!shots.length) return;
    var prev = root.querySelector('.shots-btn.prev');
    var next = root.querySelector('.shots-btn.next');
    var dots = root.querySelector('.shots-dots');
    var count = root.querySelector('.shots-count');
    var idx = 0;

    shots.forEach(function(_, i){
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Скриншот ' + (i + 1));
      b.addEventListener('click', function(){ go(i); });
      dots.appendChild(b);
    });

    function paint(){
      [].forEach.call(dots.children, function(b, i){ b.classList.toggle('on', i === idx); });
      if(count) count.textContent = (idx + 1) + ' / ' + shots.length;
      if(prev) prev.disabled = idx === 0;
      if(next) next.disabled = idx === shots.length - 1;
    }
    function go(i, instant){
      idx = Math.max(0, Math.min(shots.length - 1, i));
      var left = shots[idx].offsetLeft - shots[0].offsetLeft;
      try { track.scrollTo({left: left, behavior: instant ? 'auto' : 'smooth'}); }
      catch(e){ track.scrollLeft = left; }
      paint();
    }
    if(prev) prev.addEventListener('click', function(){ go(idx - 1); });
    if(next) next.addEventListener('click', function(){ go(idx + 1); });

    var raf = null;
    track.addEventListener('scroll', function(){
      if(raf) return;
      raf = requestAnimationFrame(function(){
        raf = null;
        var step = shots.length > 1 ? (shots[1].offsetLeft - shots[0].offsetLeft) : 1;
        if(!step) return;
        var i = Math.round(track.scrollLeft / step);
        if(i !== idx){ idx = Math.max(0, Math.min(shots.length - 1, i)); paint(); }
      });
    }, {passive: true});

    root.tabIndex = 0;
    root.addEventListener('keydown', function(e){
      if(e.key === 'ArrowLeft'){ e.preventDefault(); go(idx - 1); }
      if(e.key === 'ArrowRight'){ e.preventDefault(); go(idx + 1); }
    });
    paint();
  });
})();

/* --- лайтбокс с листанием кадров одной игры --- */
(function(){
  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.innerHTML = '<button class="lb-btn prev" type="button" aria-label="Предыдущий кадр">\u2039</button>' +
                 '<img alt="">' +
                 '<button class="lb-btn next" type="button" aria-label="Следующий кадр">\u203A</button>' +
                 '<div class="lb-count"></div>';
  document.body.appendChild(lb);
  var im = lb.querySelector('img');
  var cnt = lb.querySelector('.lb-count');
  var bPrev = lb.querySelector('.lb-btn.prev');
  var bNext = lb.querySelector('.lb-btn.next');
  var list = [], pos = 0;

  function show(){
    im.src = list[pos];
    cnt.textContent = (pos + 1) + ' / ' + list.length;
    var many = list.length > 1;
    bPrev.style.display = many ? '' : 'none';
    bNext.style.display = many ? '' : 'none';
    cnt.style.display = many ? '' : 'none';
  }
  function open(images, i){
    list = images; pos = i;
    show();
    lb.classList.add('on');
    document.body.style.overflow = 'hidden';
  }
  function close(){
    lb.classList.remove('on');
    document.body.style.overflow = '';
  }
  function step(d){
    if(list.length < 2) return;
    pos = (pos + d + list.length) % list.length;
    show();
  }

  document.addEventListener('click', function(e){
    var s = e.target.closest('.shot');
    if(s){
      var root = s.closest('[data-carousel]');
      if(root){
        var shots = [].slice.call(root.querySelectorAll('.shot'));
        open(shots.map(function(x){ return x.getAttribute('data-full'); }), shots.indexOf(s));
        return;
      }
    }
    if(!lb.classList.contains('on')) return;
    if(e.target.closest('.lb-btn.prev')){ step(-1); return; }
    if(e.target.closest('.lb-btn.next')){ step(1); return; }
    if(e.target === im || e.target === lb || e.target.closest('.lb-count')){ close(); }
  });

  document.addEventListener('keydown', function(e){
    if(!lb.classList.contains('on')) return;
    if(e.key === 'Escape') close();
    if(e.key === 'ArrowLeft') step(-1);
    if(e.key === 'ArrowRight') step(1);
  });
})();

/* --- кнопка «Наверх» --- */
(function(){
  var btn = document.querySelector('.totop');
  if(!btn) return;
  var touch = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  function upd(){
    var nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 120;
    if(window.scrollY > 500 && !(touch && nearBottom)){ btn.classList.add('on'); } else { btn.classList.remove('on'); }
  }
  window.addEventListener('scroll', upd, {passive: true});
  window.addEventListener('resize', upd);
  upd();
  btn.addEventListener('click', function(){ window.scrollTo({top: 0, behavior: 'smooth'}); });
})();

/* --- «Ссылка на игру» --- */
(function(){
  function copyText(text){
    function legacy(){
      return new Promise(function(resolve, reject){
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:-2000px;left:-2000px;opacity:0';
        document.body.appendChild(ta); ta.focus(); ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch(e){ ok = false; }
        document.body.removeChild(ta);
        if(ok){ resolve(); } else { reject(new Error('copy failed')); }
      });
    }
    if(navigator.clipboard && window.isSecureContext){
      return navigator.clipboard.writeText(text).catch(legacy);
    }
    return legacy();
  }
  var CARDS = document.querySelectorAll('article.card[id]');
  for(var i = 0; i < CARDS.length; i++){
    (function(card){
      var foot = card.querySelector('.foot');
      if(!foot) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copylink';
      var nameEl = card.querySelector('h3');
      var gameName = nameEl ? nameEl.textContent.trim() : '';
      var hint = 'Скопировать ссылку на игру' + (gameName ? ' «' + gameName + '»' : '');
      btn.title = hint;
      btn.setAttribute('aria-label', hint);
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg><span>Ссылка на игру</span>';
      var label = btn.querySelector('span');
      var timer = null;
      function reset(){ btn.classList.remove('done'); label.textContent = 'Ссылка на игру'; }
      btn.addEventListener('click', function(){
        var base = location.href.split('#')[0].split('?')[0];
        copyText(base + '#' + card.id).then(function(){
          btn.classList.add('done'); label.textContent = 'Скопировано';
        }).catch(function(){ label.textContent = 'Не вышло'; });
        clearTimeout(timer); timer = setTimeout(reset, 1800);
      });
      var steam = foot.querySelector('.steam');
      if(steam){ foot.insertBefore(btn, steam); } else { foot.appendChild(btn); }
    })(CARDS[i]);
  }
})();
