/* Общий скрипт сайта «Подборки игр Steam»:
   карусели скриншотов, лайтбокс, кнопка «Наверх», «Ссылка на игру», автообновление версии.
   Подключается на главной (assets/app.js) и на всех пяти каталогах (../assets/app.js). */
(function(){
  'use strict';

  /* --- карусели --- */
  (function(){
    var roots = [].slice.call(document.querySelectorAll('[data-carousel]'));
    roots.forEach(function(root){
      var track = root.querySelector('.shots-track');
      if(!track) return;
      var shots = [].slice.call(track.querySelectorAll('.shot'));
      if(!shots.length) return;
      var prev = root.querySelector('.shots-btn.prev');
      var next = root.querySelector('.shots-btn.next');
      var dots = root.querySelector('.shots-dots');
      var count = root.querySelector('.shots-count');
      var idx = 0;
      var programmatic = false;
      var settleTimer = null;

      if(dots){
        shots.forEach(function(_, i){
          var b = document.createElement('button');
          b.type = 'button';
          b.setAttribute('aria-label', 'Скриншот ' + (i + 1));
          b.addEventListener('click', function(){ go(i); });
          dots.appendChild(b);
        });
      }

      function paint(){
        if(dots){
          [].forEach.call(dots.children, function(b, i){ b.classList.toggle('on', i === idx); });
        }
        if(count) count.textContent = (idx + 1) + ' / ' + shots.length;
        if(prev) prev.disabled = idx === 0;
        if(next) next.disabled = idx === shots.length - 1;
      }
      function targetLeft(i){
        return shots[i].offsetLeft - shots[0].offsetLeft;
      }
      function syncFromScroll(){
        var step = shots.length > 1 ? (shots[1].offsetLeft - shots[0].offsetLeft) : 1;
        if(!step) return;
        var i = Math.round(track.scrollLeft / step);
        if(i !== idx){
          idx = Math.max(0, Math.min(shots.length - 1, i));
          paint();
        }
      }
      function stopProgrammatic(){
        programmatic = false;
        if(settleTimer){ clearTimeout(settleTimer); settleTimer = null; }
      }
      function go(i, instant){
        idx = Math.max(0, Math.min(shots.length - 1, i));
        var left = targetLeft(idx);
        if(instant){
          stopProgrammatic();
          try { track.scrollTo({left: left, behavior: 'auto'}); }
          catch(e){ track.scrollLeft = left; }
        } else {
          programmatic = true;
          if(settleTimer) clearTimeout(settleTimer);
          try { track.scrollTo({left: left, behavior: 'smooth'}); }
          catch(e){ track.scrollLeft = left; programmatic = false; }
          if(programmatic){
            /* страховка на случай, если браузер не доведёт плавную прокрутку до конца */
            settleTimer = setTimeout(function(){
              settleTimer = null;
              programmatic = false;
              syncFromScroll();
            }, 700);
          }
        }
        paint();
      }
      if(prev) prev.addEventListener('click', function(){ go(idx - 1); });
      if(next) next.addEventListener('click', function(){ go(idx + 1); });

      var raf = null;
      track.addEventListener('scroll', function(){
        if(programmatic){
          /* во время программной прокрутки не пересчитываем индекс по промежуточному scrollLeft:
             иначе счётчик и disabled-кнопки мигают */
          if(Math.abs(track.scrollLeft - targetLeft(idx)) <= 2){
            stopProgrammatic();
            syncFromScroll();
          }
          return;
        }
        if(raf) return;
        raf = requestAnimationFrame(function(){
          raf = null;
          syncFromScroll();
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
    if(!document.querySelector('.shot')) return;
    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Просмотр скриншотов');
    lb.setAttribute('aria-hidden', 'true');
    lb.tabIndex = -1;
    lb.innerHTML = '<button class="lb-btn prev" type="button" aria-label="Предыдущий кадр">\u2039</button>' +
                   '<img alt="" decoding="async">' +
                   '<button class="lb-btn next" type="button" aria-label="Следующий кадр">\u203A</button>' +
                   '<button class="lb-close" type="button" aria-label="Закрыть просмотр">\u2715</button>' +
                   '<div class="lb-count" aria-live="polite" aria-atomic="true"></div>';
    document.body.appendChild(lb);
    var im = lb.querySelector('img');
    var cnt = lb.querySelector('.lb-count');
    var bPrev = lb.querySelector('.lb-btn.prev');
    var bNext = lb.querySelector('.lb-btn.next');
    var list = [], pos = 0;
    var lastFocus = null;
    var prevOverflow = '';
    var preTimer = null;

    im.addEventListener('load', function(){ lb.classList.remove('loading'); });
    im.addEventListener('error', function(){ lb.classList.remove('loading'); });
    lb.addEventListener('click', function(e){
      /* клик мимо кнопок и изображения закрывает просмотр */
      if(e.target === lb) close();
    });

    function preloadNeighbors(p){
      if(list.length < 2) return;
      if(preTimer) clearTimeout(preTimer);
      preTimer = setTimeout(function(){
        preTimer = null;
        [1, -1].forEach(function(d){
          var item = list[(p + d + list.length) % list.length];
          if(!item || !item.src) return;
          var pre = new Image();
          pre.decoding = 'async';
          pre.src = item.src;
        });
      }, 120);
    }
    function show(){
      var item = list[pos];
      if(!item) return;
      lb.classList.add('loading');
      im.alt = item.alt || '';
      im.src = item.src;
      cnt.textContent = (pos + 1) + ' / ' + list.length;
      var many = list.length > 1;
      bPrev.style.display = many ? '' : 'none';
      bNext.style.display = many ? '' : 'none';
      cnt.style.display = many ? '' : 'none';
      preloadNeighbors(pos);
    }
    function focusables(){
      return [].slice.call(lb.querySelectorAll('button')).filter(function(el){
        return !el.disabled && el.offsetParent !== null;
      });
    }
    function open(shots, i){
      list = shots.map(function(x){
        var img = x.querySelector('img');
        return {
          src: x.getAttribute('data-full') || (img && img.getAttribute('src')) || '',
          alt: (img && img.getAttribute('alt')) || x.getAttribute('aria-label') || ''
        };
      });
      if(!list.length) return;
      pos = Math.max(0, Math.min(list.length - 1, i));
      lastFocus = document.activeElement;
      show();
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      lb.classList.add('on');
      lb.setAttribute('aria-hidden', 'false');
      if(lb.focus) lb.focus();
    }
    function close(){
      if(preTimer){ clearTimeout(preTimer); preTimer = null; }
      lb.classList.remove('on', 'loading');
      document.body.style.overflow = prevOverflow;
      if(lastFocus && lastFocus.focus) lastFocus.focus();
      lastFocus = null;
      lb.setAttribute('aria-hidden', 'true');
    }
    function step(d){
      if(list.length < 2) return;
      pos = (pos + d + list.length) % list.length;
      show();
    }

    document.addEventListener('click', function(e){
      var s = e.target.closest && e.target.closest('.shot');
      if(s){
        var root = s.closest('[data-carousel]');
        if(root){
          var shots = [].slice.call(root.querySelectorAll('.shot'));
          open(shots, shots.indexOf(s));
          return;
        }
      }
      if(!lb.classList.contains('on')) return;
      if(e.target.closest('.lb-close')){ close(); return; }
      if(e.target.closest('.lb-btn.prev')){ step(-1); return; }
      if(e.target.closest('.lb-btn.next')){ step(1); return; }
      if(e.target === im || e.target.closest('.lb-count')){ close(); }
    });

    document.addEventListener('keydown', function(e){
      if(!lb.classList.contains('on')) return;
      if(e.key === 'Escape'){ close(); return; }
      if(e.key === 'ArrowLeft'){ step(-1); return; }
      if(e.key === 'ArrowRight'){ step(1); return; }
      if(e.key === 'Tab'){
        /* удерживаем фокус внутри открытого диалога */
        var f = focusables();
        if(!f.length){ e.preventDefault(); return; }
        var first = f[0], last = f[f.length - 1];
        var active = document.activeElement;
        if(e.shiftKey){
          if(active === first || active === lb || !lb.contains(active)){ e.preventDefault(); last.focus(); }
        } else if(active === last){
          e.preventDefault(); first.focus();
        }
      }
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

  /* --- «Ссылка на игру» и объявление результата для скринридеров --- */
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
    if(!CARDS.length) return;
    var live = document.createElement('div');
    live.className = 'sr-only';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');
    document.body.appendChild(live);
    function announce(message){
      live.textContent = '';
      setTimeout(function(){ live.textContent = message; }, 50);
    }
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
            announce('Ссылка на игру' + (gameName ? ' «' + gameName + '»' : '') + ' скопирована');
          }).catch(function(){
            btn.classList.remove('done'); label.textContent = 'Не вышло';
            announce('Не удалось скопировать ссылку');
          });
          clearTimeout(timer); timer = setTimeout(reset, 1800);
        });
        var steam = foot.querySelector('.steam');
        if(steam){ foot.insertBefore(btn, steam); } else { foot.appendChild(btn); }
      })(CARDS[i]);
    }
  })();

  /* --- автообновление версии: единый источник — version.json рядом с папкой assets --- */
  (function(){
    var s = document.currentScript;
    if(!s){
      var scripts = document.getElementsByTagName('script');
      for(var i = scripts.length - 1; i >= 0; i--){
        if(/\/assets\/app\.js(?:[?#]|$)/.test(scripts[i].src)){ s = scripts[i]; break; }
      }
    }
    if(!s || !s.src) return;
    var src = s.src.split('#')[0].split('?')[0];
    var marker = '/assets/app.js';
    var cut = src.lastIndexOf(marker);
    if(cut === -1) return;
    /* version.json лежит рядом с папкой assets — и на главной, и на вложенных страницах */
    var url = src.slice(0, cut + 1) + 'version.json';
    var KEY = 'gft:version';
    function read(){
      try { return localStorage.getItem(KEY); } catch(e){ return null; }
    }
    function write(v){
      try { localStorage.setItem(KEY, v); return true; } catch(e){ return false; }
    }
    try {
      fetch(url + '?t=' + Date.now(), {cache: 'no-store'}).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
        if(!d || !d.v) return;
        var known = read();
        if(!write(d.v)) return;
        if(!known || known === d.v) return;
        /* версия сменилась с прошлого визита: перезагружаем страницу в обход кэша */
        var guard = 'vupd:' + d.v;
        try { if(sessionStorage.getItem(guard)) return; sessionStorage.setItem(guard, '1'); } catch(e){}
        location.replace(location.pathname + '?v=' + encodeURIComponent(d.v) + location.hash);
      }).catch(function(){});
    } catch(e){}
  })();
})();
