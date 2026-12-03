/* 말씀하루 · 2026 refit layer: spaced review, streak week, quick search, PWA */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DAY = 86400000;
  function dstr(d) { return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); }
  function addDays(s, n) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return dstr(d); }
  function reviews() { if (!state.reviews) state.reviews = {}; return state.reviews; }

  /* ---------- spaced repetition ---------- */
  var STEPS = [1, 3, 7, 14, 30, 60, 120];
  function schedule(id, point) {
    var r = reviews();
    var rec = r[id] || { n: 0, due: localDate() };
    if (point >= 80) {
      rec.n = (rec.n || 0) + 1;
      rec.due = addDays(localDate(), STEPS[Math.min(rec.n - 1, STEPS.length - 1)]);
    } else {
      rec.n = 0;
      rec.due = addDays(localDate(), 1);
    }
    rec.last = localDate();
    rec.score = point;
    r[id] = rec;
    try { save(); } catch (e) {}
  }
  if (typeof window.labGrade === 'function') {
    var _labGrade = window.labGrade;
    window.labGrade = function (point) {
      var v = null;
      try { v = quizVerse(); } catch (e) {}
      _labGrade(point);
      if (v) schedule(v.id, point);
    };
  }
  if (typeof window.markRead === 'function') {
    var _markRead = window.markRead;
    window.markRead = function (v) {
      _markRead(v);
      var r = reviews();
      if (!r[v.id]) { r[v.id] = { n: 0, due: addDays(localDate(), 1) }; try { save(); } catch (e) {} }
    };
  }
  function dueList() {
    var r = reviews(), t = localDate();
    return VERSES.filter(function (v) { return state.learned[v.id]; }).map(function (v) {
      var rec = r[v.id];
      return { v: v, due: rec ? rec.due : t, n: rec ? (rec.n || 0) : 0 };
    }).filter(function (x) { return x.due <= t; })
      .sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : b.n - a.n; });
  }

  /* ---------- icons ---------- */
  var LABELS = { today: '오늘', library: '60구절', test: '테스트', memo: '타이핑 노트', more: '기록·설정' };
  var NAV = [
    ['today', '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>'],
    ['library', '<path d="M4 4.5h7a3 3 0 0 1 3 3V21a2.5 2.5 0 0 0-2.5-2.5H4z"/><path d="M20 4.5h-3a3 3 0 0 0-3 3V21a2.5 2.5 0 0 1 2.5-2.5H20z"/>'],
    ['test', '<path d="M4 20h16"/><path d="m6.5 16 3.5-9 3 6 2.5-4 2 7"/>'],
    ['memo', '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>'],
    ['more', '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>']
  ];
  function buildNav() {
    $$('.bottom .nav').forEach(function (b) {
      var page = b.dataset.page;
      var hit = NAV.filter(function (n) { return n[0] === page; })[0];
      if (!hit || b.dataset.ux) return;
      var label = LABELS[page] || b.textContent.replace(/[^가-힣A-Za-z0-9·\s]/g, '').trim();
      b.dataset.ux = '1';
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + hit[1] + '</svg><span>' + label + '</span>';
      b.setAttribute('aria-label', label);
    });
  }

  /* ---------- today hero ---------- */
  function ring(pct) {
    var R = 30, C = 2 * Math.PI * R;
    return '<div class="ring"><svg viewBox="0 0 76 76" aria-hidden="true">' +
      '<circle cx="38" cy="38" r="' + R + '" stroke="#ffffff2b" stroke-width="6" fill="none"/>' +
      '<circle cx="38" cy="38" r="' + R + '" stroke="#f0c684" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct / 100)).toFixed(1) + '"/>' +
      '</svg><b>' + Math.round(pct) + '%</b><small>완료</small></div>';
  }
  function weekStrip() {
    var names = ['일', '월', '화', '수', '목', '금', '토'];
    var today = new Date(localDate() + 'T12:00:00');
    var cells = '';
    for (var i = 6; i >= 0; i--) {
      var d = new Date(today.getTime() - i * DAY);
      var k = dstr(d);
      var on = !!state.read[k];
      cells += '<div class="wk' + (on ? ' on' : '') + (i === 0 ? ' today' : '') + '"><span>' + names[d.getDay()] + '</span><i></i></div>';
    }
    return '<div class="week" aria-label="최근 7일 학습">' + cells + '</div>';
  }
  function paintHero() {
    var hero = $('.hero');
    if (!hero || hero.dataset.ux) return;
    var done = countDone(), total = 60, pct = done / total * 100;
    var v = VERSES[todayIndex()];
    hero.dataset.ux = '1';
    hero.innerHTML = '<div class="hero-row"><div>' +
      '<div class="eyebrow">60일 암송 여정 · Day ' + (dayNo() + 1) + '</div>' +
      '<h1>오늘도 말씀으로<br>하루를 채워요</h1>' +
      '<p>' + v.ref + ' · ' + (state.read[localDate()] ? '오늘 학습을 마쳤어요' : '읽고, 듣고, 암송해 보세요') + '</p>' +
      '</div>' + ring(pct) + '</div>' + weekStrip();
  }

  /* ---------- review card ---------- */
  function reviewCard() {
    var due = dueList();
    var head = '<div class="review-head"><div><div class="k">오늘 복습 · 간격 반복</div>' +
      '<h2>복습할 구절 <b>' + due.length + '</b>개</h2></div>' +
      (due.length ? '<button class="btn secondary small" data-ux-review aria-label="복습 시작">복습 시작</button>' : '') + '</div>';
    var body;
    if (!due.length) {
      var learned = Object.keys(state.learned).filter(function (k) { return state.learned[k]; }).length;
      body = '<div class="review-empty">' + (learned
        ? '오늘 복습할 구절이 없어요. 다음 복습은 예정일에 알려드릴게요.'
        : '학습 완료로 표시한 구절이 여기에 쌓여요. 먼저 오늘의 말씀을 학습해 보세요.') + '</div>';
    } else {
      body = due.slice(0, 3).map(function (x) {
        return '<button class="ritem" data-action="test" data-id="' + x.v.id + '"><span class="dot"></span>' +
          '<span><strong>' + x.v.ref + '</strong><small>' + x.v.topic + ' · ' + (x.n ? x.n + '회차 복습' : '첫 복습') + '</small></span>' +
          '<span class="go">테스트 →</span></button>';
      }).join('') + (due.length > 3 ? '<div class="review-empty" style="padding-top:2px">외 ' + (due.length - 3) + '개 구절이 더 있어요.</div>' : '');
    }
    return '<section class="review">' + head + body + '</section>';
  }
  function paintReview() {
    var view = $('#view');
    if (!view || view.querySelector('.review')) return;
    var heads = $$('#view .section h2');
    var guide = heads.filter(function (h) { return h.textContent.indexOf('학습 가이드') >= 0; })[0];
    if (!guide) return;
    var anchor = guide.closest('.section');
    anchor.insertAdjacentHTML('beforebegin', reviewCard());
    var startBtn = $('[data-ux-review]');
    if (startBtn) {
      startBtn.addEventListener('click', function () {
        var due = dueList();
        if (due.length) { testId = due[0].v.id; navigate('test'); }
      });
    }
  }

  /* ---------- heatmap on record page ---------- */
  function heatmap() {
    var weeks = 12, cells = [];
    var today = new Date(localDate() + 'T12:00:00');
    var end = new Date(today.getTime());
    var start = new Date(today.getTime() - ((weeks - 1) * 7 + today.getDay()) * DAY);
    var runs = 0, maxRun = 0, prev = false;
    for (var i = 0; i < weeks * 7; i++) {
      var d = new Date(start.getTime() + i * DAY);
      var k = dstr(d);
      var on = !!state.read[k];
      if (on) { runs++; maxRun = Math.max(maxRun, runs); } else { runs = 0; }
      var future = k > localDate();
      cells.push('<i title="' + k + (on ? ' 학습' : '') + '" style="' + (on ? 'background:#2e7a58' : future ? 'background:transparent;border:1px dashed #e3e7dc' : '') + '"></i>');
    }
    return '<div class="card" style="margin-top:13px;padding:16px 16px 12px"><div class="row" style="justify-content:space-between"><b style="font-size:13px">최근 12주 학습</b><span class="hint" style="font-size:11.5px">최장 ' + maxRun + '일 연속</span></div>' +
      '<div class="heat" role="img" aria-label="최근 12주 학습 잔디">' + cells.join('') + '</div>' +
      '<div class="row" style="justify-content:flex-end;gap:5px;margin-top:8px;font-size:10.5px;color:var(--muted)">적음 <i style="width:10px;height:10px;border-radius:3px;background:#edf0e7;display:inline-block"></i><i style="width:10px;height:10px;border-radius:3px;background:#a8cbb6;display:inline-block"></i><i style="width:10px;height:10px;border-radius:3px;background:#2e7a58;display:inline-block"></i> 많음</div></div>';
  }
  function paintHeat() {
    if (page !== 'more') return;
    var stat = $('#view .statrow');
    if (!stat || $('#view .heat')) return;
    stat.insertAdjacentHTML('afterend', heatmap());
  }

  /* ---------- quick search ---------- */
  function buildSearch() {
    var sheet = document.createElement('div');
    sheet.className = 'ux-sheet';
    sheet.innerHTML = '<div class="ux-panel" role="dialog" aria-label="구절 검색"><div class="ux-searchrow">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="flex:none;stroke:#74837a;fill:none;stroke-width:2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
      '<input id="ux-q" type="search" placeholder="구절·주제·번호 검색 (예: 로마서, C4)" autocomplete="off">' +
      '<button class="ux-close" aria-label="닫기">✕</button></div><div class="ux-res" id="ux-res"></div></div>';
    document.body.appendChild(sheet);
    var input = $('#ux-q', sheet), res = $('#ux-res', sheet);
    function run() {
      var q = input.value.trim().toLowerCase();
      var hits = VERSES.filter(function (v) {
        return !q || v.ref.toLowerCase().indexOf(q) >= 0 || v.id.toLowerCase().indexOf(q) >= 0 || TOPICS[v.topic].toLowerCase().indexOf(q) >= 0;
      }).slice(0, 24);
      res.innerHTML = hits.map(function (v) {
        return '<button class="ux-hit" data-id="' + v.id + '"><span class="num">' + v.ordinal + '</span><span><strong>' + v.ref + '</strong><small>' + TOPICS[v.topic] + (state.learned[v.id] ? ' · 학습 완료' : '') + '</small></span><span class="right">›</span></button>';
      }).join('') || '<div class="empty">검색 결과가 없어요.</div>';
    }
    input.addEventListener('input', run);
    run();
    sheet.addEventListener('click', function (e) {
      if (e.target === sheet || e.target.closest('.ux-close')) { sheet.classList.remove('on'); return; }
      var hit = e.target.closest('.ux-hit');
      if (!hit) return;
      var idx = VERSES.findIndex(function (v) { return v.id === hit.dataset.id; });
      if (idx >= 0) { selected = idx; sheet.classList.remove('on'); navigate('detail'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') sheet.classList.remove('on');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
    });
    function open() { sheet.classList.add('on'); input.value = ''; run(); setTimeout(function () { input.focus(); }, 40); }
    return open;
  }

  /* ---------- PWA ---------- */
  function pwa() {
    var chip = document.createElement('div');
    chip.className = 'ux-chip';
    chip.innerHTML = '<span class="t">오프라인 상태예요 · 저장된 말씀은 그대로 열려요</span>';
    document.body.appendChild(chip);
    function net() {
      chip.classList.toggle('offline', !navigator.onLine);
      chip.classList.toggle('on', !navigator.onLine);
    }
    window.addEventListener('online', net); window.addEventListener('offline', net); net();

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').then(function (reg) {
          function watch(worker) {
            worker.addEventListener('statechange', function () {
              if (worker.state === 'installed' && navigator.serviceWorker.controller) {
                toast('새 버전이 준비됐어요. 새로고침하면 적용됩니다.');
              }
            });
          }
          if (reg.installing) watch(reg.installing);
          reg.addEventListener('updatefound', function () { if (reg.installing) watch(reg.installing); });
        }).catch(function (e) { console.warn('SW', e); });
      });
    }

    var installBtn = null, deferred = null;
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault(); deferred = e;
      if (!installBtn) {
        installBtn = document.createElement('button');
        installBtn.className = 'ux-install';
        installBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" style="fill:none;stroke:currentColor;stroke-width:2"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg> 홈 화면에 추가';
        installBtn.addEventListener('click', function () {
          if (!deferred) return;
          deferred.prompt();
          deferred.userChoice.finally(function () { deferred = null; installBtn.remove(); installBtn = null; });
        });
        document.body.appendChild(installBtn);
      }
    });
    window.addEventListener('appinstalled', function () { if (installBtn) { installBtn.remove(); installBtn = null; } });
  }

  /* ---------- wiring ---------- */
  var searchOpen = null;
  function enhance() {
    buildNav();
    paintHero();
    paintReview();
    paintHeat();
    var top = $('.top');
    if (top && !top.dataset.uxSearch) {
      top.dataset.uxSearch = '1';
      var brand = $('.brand', top);
      if (brand && !$('.mk', brand)) brand.insertAdjacentHTML('afterbegin', '<span class="mk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 5h6a2 2 0 0 1 2 2v12a1.6 1.6 0 0 0-1.6-1.6H4z"/><path d="M20 5h-5a2 2 0 0 0-2 2v12a1.6 1.6 0 0 1 1.6-1.6H20z"/></svg></span>');
      var btn = document.createElement('button');
      btn.className = 'ux-find';
      btn.setAttribute('aria-label', '구절 검색');
      btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
      btn.addEventListener('click', function () { if (searchOpen) searchOpen(); });
      var pill = $('#streak');
      if (pill && pill.parentNode) pill.parentNode.insertBefore(btn, pill);
    }
    var st = $('#streak');
    if (st) st.classList.toggle('hot', streak() > 0);
    var header = $('.top');
    if (header) {
      var y = window.scrollY || 0;
      header.classList.toggle('scrolled', y > 4);
    }
  }
  window.addEventListener('scroll', function () {
    var h = $('.top'); if (h) h.classList.toggle('scrolled', (window.scrollY || 0) > 4);
  }, { passive: true });

  var _render = window.render;
  window.render = function () { _render(); try { enhance(); } catch (e) { console.warn('ux', e); } };
  searchOpen = buildSearch();
  pwa();
  enhance();
})();
