/* 말씀하루 UI — 2026 리디자인
   데이터·학습 로직은 app.js 그대로 두고, 화면(뷰)과 상호작용만 이 파일에서 그린다. */
(function () {
  'use strict';

  var $1 = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DAY = 86400000;

  function dstr(d) { return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); }
  function addDays(s, n) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return dstr(d); }
  function pct(a, b) { return b ? Math.max(0, Math.min(100, a / b * 100)) : 0; }

  /* ---------------- icons ---------------- */
  var ICONS = {
    home: '<path d="M3.5 10.6 12 3.6l8.5 7"/><path d="M5.5 9.6V20.2h13V9.6"/><path d="M9.8 20.2v-5.4h4.4v5.4"/>',
    book: '<path d="M4 5.2h5.6A2.4 2.4 0 0 1 12 7.6V20a2 2 0 0 0-2-2H4z"/><path d="M20 5.2h-5.6A2.4 2.4 0 0 0 12 7.6V20a2 2 0 0 1 2-2h6z"/>',
    test: '<path d="M4.5 20.2h15"/><path d="m6.5 16.2 3.6-9.4 2.9 5.8 2.4-3.8 2.1 7.4"/>',
    memo: '<rect x="4.2" y="3.4" width="15.6" height="17.2" rx="3"/><path d="M8 8.2h8M8 12h8M8 15.8h4.6"/>',
    chart: '<rect x="3.6" y="3.6" width="7" height="7" rx="2"/><rect x="13.4" y="3.6" width="7" height="7" rx="2"/><rect x="3.6" y="13.4" width="7" height="7" rx="2"/><rect x="13.4" y="13.4" width="7" height="7" rx="2"/>',
    search: '<circle cx="11" cy="11" r="6.6"/><path d="m20 20-4-4"/>',
    sound: '<path d="M4.6 9.4h3l4-3.2v11.6l-4-3.2h-3z"/><path d="M15.6 9a4.3 4.3 0 0 1 0 6"/><path d="M17.8 6.6a7.6 7.6 0 0 1 0 10.8"/>',
    copy: '<rect x="8.6" y="8.6" width="11" height="11" rx="2.4"/><path d="M15.4 8.6V6.4A1.8 1.8 0 0 0 13.6 4.6H6.4A1.8 1.8 0 0 0 4.6 6.4v7.2a1.8 1.8 0 0 0 1.8 1.8h2.2"/>',
    eye: '<path d="M2.8 12S6.4 5.8 12 5.8 21.2 12 21.2 12 17.6 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.9"/>',
    eyeoff: '<path d="M4 4l16 16"/><path d="M9.6 6.3A9.6 9.6 0 0 1 12 6c5.6 0 9.2 6 9.2 6a17 17 0 0 1-3 3.6"/><path d="M6.4 7.9A16.6 16.6 0 0 0 2.8 12s3.6 6 9.2 6a9.4 9.4 0 0 0 3.4-.6"/><path d="M10.3 10.4a2.4 2.4 0 0 0 3.3 3.3"/>',
    check: '<path d="m4.6 12.6 4.7 4.6L19.4 6.8"/>',
    arrow: '<path d="m9.4 5.6 6.4 6.4-6.4 6.4"/>',
    back: '<path d="M19.4 12H4.8"/><path d="m10.4 5.6-6.4 6.4 6.4 6.4"/>',
    pen: '<path d="M4.5 19.5 5.6 15 16.1 4.5a2.1 2.1 0 0 1 3 3L8.6 18.1z"/><path d="M13.9 6.7 17 9.8"/>',
    spark: '<path d="M12 3.6v3.2M12 17.2v3.2M4.6 12H7.8M16.2 12h3.2M6.8 6.8l2.2 2.2M15 15l2.2 2.2M17.2 6.8 15 9M9 15l-2.2 2.2"/>',
    play: '<path d="M8.4 5.6 18 12l-9.6 6.4z"/>',
    lock: '<rect x="5" y="10.4" width="14" height="9.6" rx="2.6"/><path d="M8.6 10.4V7.8a3.4 3.4 0 0 1 6.8 0v2.6"/>'
  };
  function icon(name, size, cls) {
    var s = size || 22;
    return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="' + s + '" height="' + s +
      '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || '') + '</svg>';
  }

  /* ---------------- small parts ---------------- */
  function ring(p, opts) {
    opts = opts || {};
    var size = opts.size || 78, sw = opts.sw || 6, r = (size - sw) / 2, c = 2 * Math.PI * r;
    var off = c * (1 - Math.max(0, Math.min(100, p)) / 100);
    return '<svg class="ring" viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" aria-hidden="true">' +
      '<circle class="ring__bg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="' + sw + '"/>' +
      '<circle class="ring__fg' + (opts.tone ? ' is-' + opts.tone : '') + '" data-ring="' + off.toFixed(1) + '" cx="' + size / 2 + '" cy="' + size / 2 +
      '" r="' + r + '" fill="none" stroke-width="' + sw + '" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + c.toFixed(1) + '"/>' +
      '</svg>';
  }
  function track(p) { return '<div class="track" aria-hidden="true"><i style="width:' + p.toFixed(1) + '%"></i></div>'; }
  function dateLabel() { return new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date()); }

  function weekStrip() {
    var names = ['일', '월', '화', '수', '목', '금', '토'];
    var today = new Date(localDate() + 'T12:00:00');
    var out = '';
    for (var i = 6; i >= 0; i--) {
      var d = new Date(today.getTime() - i * DAY);
      var on = !!state.read[dstr(d)];
      out += '<span class="wk' + (on ? ' on' : '') + (i === 0 ? ' today' : '') + '"><i></i><em>' + names[d.getDay()] + '</em></span>';
    }
    return '<div class="weekstrip" aria-label="최근 7일">' + out + '</div>';
  }

  /* ---------------- verse ---------------- */
  function langSeg() {
    var opts = [['ko', '한국어'], ['en', 'English'], ['both', '한·영']];
    var i = Math.max(0, opts.map(function (o) { return o[0]; }).indexOf(state.language));
    return '<div class="seg seg--lang" style="--n:3;--i:' + i + '" role="tablist" aria-label="언어">' +
      opts.map(function (o) {
        return '<button type="button" role="tab" aria-selected="' + (state.language === o[0]) + '" class="' + (state.language === o[0] ? 'on' : '') +
          '" data-action="lang" data-lang="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div>';
  }

  function verseBlock(v, lang) {
    var s = getText(v, lang);
    var tip = '';
    if (!s) {
      tip = lang === 'en'
        ? '<p class="hint">NIV 본문을 불러오지 못했어요. 아래에서 직접 등록할 수 있어요.</p>'
        : loadFail.has(v.id)
          ? '<p class="hint">본문을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</p><button type="button" class="btn soft sm" data-action="reload">다시 불러오기</button>'
          : '<p class="hint" role="status">본문을 불러오는 중이에요…</p>';
    }
    var body = s
      ? '<p class="vtext ' + (lang === 'en' ? 'vtext--en' : '') + '">' + esc(s) + '</p>'
      : tip;
    var foot = '';
    if (lang === 'en') {
      foot = '<details class="vmore"><summary>NIV 본문 직접 등록</summary>' +
        '<p class="hint">정식 NIV 성경에서 확인한 본문을 붙여넣으면 이 기기에 저장돼요.</p>' +
        '<textarea class="input" id="nivEntry" rows="4" placeholder="NIV 영어 구절 입력">' + esc(s) + '</textarea>' +
        '<button type="button" class="btn soft sm" data-action="saveNiv" data-id="' + v.id + '">저장</button></details>';
    }

    return '<div class="vblock">' +
      '<div class="vblock__top"><span class="vlab">' + (lang === 'ko' ? '개역한글' : 'NIV') + '</span>' +
      (s ? '<button type="button" class="iconbtn xs" data-action="speak" data-lang="' + lang + '" aria-label="' + (lang === 'ko' ? '한국어' : '영어') + '로 읽어주기">' + icon('sound', 17) + '</button>' : '') +
      '</div>' + body + foot + '</div>';
  }

  function attrLine(v) {
    var a = [];
    if (state.language !== 'en' && getText(v, 'ko')) a.push('개역한글');
    if (state.language !== 'ko' && getText(v, 'en')) a.push('NIV');
    return a.length ? '<p class="src">' + a.join(' · ') + '</p>' : '';
  }

  function verseHero(v, opts) {
    opts = opts || {};
    var done = !!state.learned[v.id];
    var showEn = state.language === 'both' || state.language === 'en';
    return '<article class="verse' + (opts.detail ? ' verse--detail' : '') + '" id="verse-hero">' +
      '<div class="verse__top"><span class="topic">' + v.topic + ' · ' + TOPICS[v.topic] + '</span>' +
      '<span class="ord">' + v.ordinal + ' / 60</span></div>' +
      '<h2 class="vref">' + esc(v.ref) + '</h2>' +
      langSeg() +
      '<div class="verse-body">' +
      ((state.language === 'both' || state.language === 'ko') ? verseBlock(v, 'ko') : '') +
      (showEn ? verseBlock(v, 'en') : '') +
      '</div>' +
      attrLine(v) +
      '<p class="veilnote">말씀을 가렸어요 · 눌러서 다시 보기</p>' +
      '<div class="verse__acts">' +
      '<button type="button" class="chipbtn" data-ui="veil">' + icon('eyeoff', 17) + '<span>가리기</span></button>' +
      '<button type="button" class="chipbtn" data-action="copy">' + icon('copy', 17) + '<span>복사</span></button>' +
      (opts.hideMark ? '' : '<button type="button" class="btn primary grow" data-action="mark">' + icon('check', 18) + (done ? '학습 완료됨' : '학습 완료') + '</button>') +
      '</div>' +
      '</article>';
  }

  /* ---------------- today ---------------- */
  function vToday() {
    var v = VERSES[todayIndex()];
    var done = countDone();
    return '<div class="screen cols cols--today">' +
      '<section class="journey">' +
      '<div class="journey__row"><span class="daytag">DAY ' + (dayNo() + 1) + '</span>' +
      '<span class="journey__meta">' + done + ' / 60 · ' + Math.round(done / 60 * 100) + '%</span></div>' +
      track(pct(done, 60)) + weekStrip() +
      '</section>' +
      '<div class="col-main"><div class="sechead"><h1>오늘의 말씀</h1>' +
      '<span class="pillsm">' + (state.read[localDate()] ? '오늘 학습 완료' : '하루 한 구절') + '</span></div>' +
      verseHero(v) + '</div>' +
      '<div class="col-side"><div class="duo">' +
      '<button type="button" class="tile" data-action="practice" data-id="' + v.id + '">' + icon('spark', 20) +
      '<span><b>빈칸 암송</b><small>단어 가리고 연습</small></span></button>' +
      '<button type="button" class="tile" data-action="test" data-id="' + v.id + '">' + icon('pen', 20) +
      '<span><b>실전 테스트</b><small>바로 확인</small></span></button>' +
      '</div>' +
      reviewCard() +
      '<details class="panel guide"><summary>말씀 암송하는 법<span>5단계</span></summary>' +
      '<ol class="steps">' +
      '<li><b>읽기</b> 한국어와 영어로 천천히 읽어요.</li>' +
      '<li><b>듣기</b> 재생 버튼으로 듣고 따라 말해요.</li>' +
      '<li><b>가리기</b> 말씀을 가리고 기억해 내요.</li>' +
      '<li><b>빈칸</b> 중요한 단어부터 채워 봐요.</li>' +
      '<li><b>복습</b> 예정된 구절을 다시 확인해요.</li>' +
      '</ol></details>' +
      '</div></div>';
  }

  /* ---------------- library ---------------- */
  function vLibrary() {
    var items = VERSES.filter(function (v) {
      return v.topic === group && (!search || v.ref.indexOf(search) >= 0 || v.id.toLowerCase().indexOf(search.toLowerCase()) >= 0);
    });
    var doneTopic = VERSES.filter(function (v) { return v.topic === group && state.learned[v.id]; }).length;
    var tabs = 'ABCDE'.split('').map(function (t, i) {
      return '<button type="button" class="' + (t === group ? 'on' : '') + '" data-action="group" data-topic="' + t +
        '" aria-label="' + t + ' ' + TOPICS[t] + '">' + t + '</button>';
    }).join('');
    return '<div class="screen">' +
      '<div class="sechead"><h1>전체 구절</h1><span class="pillsm">' + countDone() + ' / 60 학습</span></div>' +
      '<label class="searchwrap">' + icon('search', 18) +
      '<input class="searchinput" id="search" type="search" placeholder="구절·주제·번호 검색 (로마서, C4)" value="' + esc(search) + '" autocomplete="off">' +
      '</label>' +
      '<div class="seg seg--topic" style="--n:5;--i:' + 'ABCDE'.indexOf(group) + '" role="tablist" aria-label="주제">' + tabs + '</div>' +
      '<section class="topiccard">' +
      '<div class="topiccard__head"><div><h2>' + group + ' · ' + TOPICS[group] + '</h2><small>' + doneTopic + ' / 12 완료</small></div>' +
      '<span class="pillsm">' + Math.round(doneTopic / 12 * 100) + '%</span></div>' +
      track(pct(doneTopic, 12)) +
      '<ul class="vlist">' + (items.map(function (v) {
        var done = !!state.learned[v.id];
        return '<li class="vrow' + (done ? ' done' : '') + '" data-action="select" data-id="' + v.id + '">' +
          '<span class="vrow__num">' + v.ordinal + '</span>' +
          '<span class="vrow__main"><b>' + esc(v.ref) + '</b><small>' + (CARD_SUBTITLES[v.id] || TOPICS[v.topic]) + '</small></span>' +
          '<span class="vrow__state">' + (done ? icon('check', 17) : icon('arrow', 16)) + '</span></li>';
      }).join('') || '<li class="empty">해당 구절이 없어요.</li>') + '</ul>' +
      '</section></div>';
  }

  /* ---------------- detail ---------------- */
  function vDetail() {
    var v = current();
    return '<div class="screen cols cols--detail">' +
      '<div class="col-main"><button type="button" class="backlink" data-action="back">' + icon('back', 18) + '전체 구절</button>' +
      verseHero(v, { detail: true }) + '</div>' +
      '<div class="col-side"><div class="pager"><button type="button" class="pager__btn" data-action="verseprev">' + icon('back', 18) + '이전</button>' +
      '<span class="pager__mid">' + (selected + 1) + ' / 60</span>' +
      '<button type="button" class="pager__btn" data-action="versenext">다음' + icon('arrow', 18) + '</button></div>' +
      '<div class="duo">' +
      '<button type="button" class="tile" data-action="practice" data-id="' + v.id + '">' + icon('spark', 20) + '<span><b>빈칸 암송</b><small>연습하기</small></span></button>' +
      '<button type="button" class="tile" data-action="test" data-id="' + v.id + '">' + icon('pen', 20) + '<span><b>실전 테스트</b><small>확인하기</small></span></button>' +
      '</div>' +
      '<button type="button" class="btn soft full" data-action="openmemo" data-id="' + v.id + '">' + icon('memo', 18) + '타이핑 암송 노트</button>' +
      '<button type="button" class="linkbtn" data-action="reload">본문 다시 불러오기</button>' +
      '</div></div>';
  }

  /* ---------------- practice ---------------- */
  function vPractice() {
    var v = current();
    var levels = ['쉬움 · 20%', '보통 · 40%', '어려움 · 60%', '도전 · 80%', '마스터 · 100%'];
    return '<div class="screen">' +
      '<div class="screenhead"><button type="button" class="iconbtn" data-action="back" aria-label="뒤로">' + icon('back', 20) + '</button>' +
      '<div class="screenhead__t"><h1>빈칸 암송</h1><small>' + esc(v.ref) + '</small></div></div>' +
      '<div class="panel">' +
      '<label class="fieldrow"><span>난이도</span><select class="select" id="practiceLevel">' +
      levels.map(function (l, i) { return '<option value="' + (i + 1) + '"' + (practiceLevel === i + 1 ? ' selected' : '') + '>' + l + '</option>'; }).join('') +
      '</select></label>' +
      '<div class="seg seg--mode" style="--n:2;--i:' + (practiceMode === 'type' ? 1 : 0) + '" role="tablist" aria-label="연습 방식">' +
      '<button type="button" class="' + (practiceMode === 'tap' ? 'on' : '') + '" data-action="practicemode" data-value="tap">눌러서 확인</button>' +
      '<button type="button" class="' + (practiceMode === 'type' ? 'on' : '') + '" data-action="practicemode" data-value="type">직접 채우기</button>' +
      '</div>' +
      '<div class="practice">' + practiceText(v) + '</div>' +
      (practiceMode === 'type' ? '<button type="button" class="btn primary full" data-action="checkblanks">빈칸 채점하기</button>' : '') +
      '<div class="rowbtns"><button type="button" class="btn soft sm" data-action="shuffleblanks">다른 빈칸</button>' +
      '<button type="button" class="btn soft sm" data-action="allreveal">' + (blanksRevealed ? '정답 숨기기' : '정답 보기') + '</button>' +
      '<button type="button" class="btn ghost sm" data-action="test" data-id="' + v.id + '">테스트 →</button></div>' +
      '</div>' +
      '<div class="pager"><button type="button" class="pager__btn" data-action="verseprev">' + icon('back', 18) + '이전</button>' +
      '<span class="pager__mid">' + (selected + 1) + ' / 60</span>' +
      '<button type="button" class="pager__btn" data-action="versenext">다음' + icon('arrow', 18) + '</button></div>' +
      '<button type="button" class="btn soft full" data-action="openmemo" data-id="' + v.id + '">' + icon('memo', 18) + '타이핑 암송 노트</button>' +
      '</div>';
  }

  /* ---------------- test ---------------- */
  var METHOD = { blank: '빈칸 채우기', order: '순서 배열', reference: '구절 맞추기', write: '전문 암송' };

  function vTest() {
    var running = quizQueue.length > 0 && quizPos < quizQueue.length;
    if (running) return vRun();
    if (quizQueue.length && quizPos >= quizQueue.length) return vFinish();
    return vSetup();
  }

  function vSetup() {
    var pool = labPool(), spec = examSpec();
    var category = /^(single|full|shuffle)_[A-E]$/.test(testScope) ? 'topic' : 'all';
    var topic = ((testScope.match(/^[a-z]+_([A-E])$/) || [])[1]) || 'A';
    var variant = testScope.indexOf('single_') === 0 ? 'single' : testScope.indexOf('full_') === 0 ? 'full' : 'shuffle';
    var allVariant = category === 'all' ? testScope : 'random_10';
    var label = category === 'topic'
      ? (TOPICS[topic] + ' · ' + (variant === 'single' ? '1구절 랜덤' : variant === 'full' ? '12구절 순서' : '12구절 랜덤'))
      : (allVariant.indexOf('random_') === 0 ? '전체 60구절 중 ' + allVariant.split('_')[1] + '문제' : allVariant === 'full_60' ? '60구절 전체 · 순서' : '60구절 전체 · 랜덤');
    var sel = function (id, opts, value) {
      return '<select class="select" id="' + id + '">' + opts.map(function (o) {
        return '<option value="' + o[0] + '"' + (o[0] === value ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
      }).join('') + '</select>';
    };
    var topicOpts = Object.keys(TOPICS).map(function (k) { return [k, k + ' · ' + TOPICS[k]]; });
    return '<div class="screen">' +
      '<div class="sechead"><h1>암송 테스트</h1><span class="pillsm">' + spec.count + '문제</span></div>' +
      '<section class="panel setup">' +
      '<div class="stephead"><span class="stepnum">1</span><div><b>범위</b><small>어떤 말씀으로 볼까요</small></div></div>' +
      '<label class="fieldrow"><span>범위</span>' +
      sel('examCategory', [['topic', 'A~E 주제별'], ['all', '전체 60구절']], category) + '</label>' +
      (category === 'topic'
        ? '<div class="fieldrow"><span>주제</span>' + sel('examTopic', topicOpts, topic) + '</div>' +
        '<div class="fieldrow"><span>출제</span>' + sel('examVariant', [['single', '12구절 중 1개'], ['full', '12구절 전체 · 순서'], ['shuffle', '12구절 전체 · 랜덤']], variant) + '</div>'
        : '<div class="fieldrow"><span>문제 수</span>' + sel('examAllVariant',
          [5, 10, 15, 20, 30].map(function (n) { return ['random_' + n, '60구절 중 ' + n + '문제']; })
            .concat([['full_60', '60구절 전체 · 순서'], ['shuffle_60', '60구절 전체 · 랜덤']]), allVariant) + '</div>') +
      '<div class="stephead"><span class="stepnum">2</span><div><b>방식</b><small>어떻게 확인할까요</small></div></div>' +
      '<div class="fieldrow"><span>방식</span>' + sel('examMethod',
        [['blank', '빈칸 채우기'], ['write', '전문 암송 (타이핑)'], ['order', '순서 배열'], ['reference', '구절 맞추기'],
         ['initial', '첫 글자 힌트'], ['keyword', '핵심 단어'], ['truefalse', 'O / X 판단'], ['flash', '플래시카드'], ['mixed', '종합 랜덤']], testMode) + '</div>' +
      '<div class="stephead"><span class="stepnum">3</span><div><b>언어</b><small>암송할 언어</small></div></div>' +
      '<div class="fieldrow"><span>언어</span>' + sel('examLang', [['ko', '한국어'], ['en', 'NIV 영어']], testLang()) + '</div>' +
      '<div class="summary"><span>' + esc(label) + '</span><b>' + METHOD[testMode] + '</b>' +
      '<small>' + (testLang() === 'en' ? 'NIV 영어' : '한국어') + ' · 출제 가능 ' + pool.length + '구절</small></div>' +
      (shortPool(pool, spec) && testLang() === 'ko' && koLoad !== 'fail' ? '<div class="notice" style="margin-bottom:12px" role="status"><p>한국어 본문을 준비하고 있어요. <span id="koprogress">' + koCount() + '</span> / 60</p></div>'
        : shortPool(pool, spec) ? '<div class="notice"><p>이 범위는 ' + spec.count + '구절이 필요한데 ' + pool.length + '구절만 준비됐어요. 본문을 먼저 불러오거나 영어 NIV로 바꿔 주세요.</p>' +
        '<div class="duo"><button type="button" class="btn soft sm" data-action="precache">한국어 60구절 준비</button>' +
        '<button type="button" class="btn ghost sm" data-ui="uselang">NIV 영어로</button></div></div>' : '') +
      '<button type="button" class="btn primary full tall" data-action="labstart">시험 시작하기' + icon('arrow', 18) + '</button>' +
      '</section></div>';
  }

  function quizBody(v, m) {
    if (m === 'blank') return labLegacy(v, 'blank');
    if (m === 'reference') return labLegacy(v, 'reference');
    if (m === 'write') return labLegacy(v, 'write');
    if (m === 'order' || m === 'initial' || m === 'keyword' || m === 'truefalse' || m === 'flash') return labQuestion(v, m);
    return '';
  }

  function shortPool(pool, spec) {
    return pool.length > 0 && pool.length < spec.count;
  }

  function vRun() {
    var v = quizVerse(), m = labMode();
    var graded = labResult !== null;
    return '<div class="screen screen--exam">' +
      '<div class="examhead"><button type="button" class="iconbtn" data-action="labsettings" aria-label="시험 나가기">✕</button>' +
      '<div class="examhead__mid">' + track(pct(quizPos + 1, quizQueue.length)) +
      '<span class="examhead__meta">' + (quizPos + 1) + ' / ' + quizQueue.length + ' · ' + (METHOD[testMode] || labTitle(m)) + '</span></div>' +
      '<span class="pillsm">' + (testLang() === 'en' ? 'NIV' : '한글') + '</span></div>' +
      '<div class="qcard" id="exam-stage">' +
      '<div class="qcard__top"><span class="pillsoft">' + labTitle(m) + '</span><span class="qid">' + v.id + '</span></div>' +
      (m === 'write' ? '<h2 class="qref">' + esc(v.ref) + '</h2><p class="hint">본문을 가리고 기억나는 대로 적어 보세요. 띄어쓰기와 문장부호는 채점에서 빼요.</p>' :
        m === 'reference' ? '<h2 class="qref lock">' + icon('lock', 18) + ' 정답은 채점 후</h2><p class="hint">아래 말씀은 어디에 기록된 구절일까요?</p>' :
          m === 'blank' ? '<h2 class="qref">' + esc(v.ref) + '</h2>' :
            m === 'flash' ? '' :
              '<h2 class="qref">' + esc(v.ref) + '</h2>') +
      '<div class="qbody">' + quizBody(v, m) + '</div>' +
      (graded ? '<div class="graded"><div class="graded__score' + (labResult >= 80 ? ' ok' : labResult >= 50 ? ' mid' : ' bad') + '">' + labResult + '<small>점</small></div>' +
        '<p class="vtext vtext--en">' + esc(getText(v, testLang()) || '') + '</p></div>' : '') +
      '<div class="examacts">' +
      (graded
        ? '<button type="button" class="btn primary full tall" data-action="labnext">' + (quizPos === quizQueue.length - 1 ? '결과 보기' : '다음 문제') + icon('arrow', 18) + '</button>'
        : m === 'flash'
          ? '<p class="hint center">카드를 넘겨 스스로 확인하고, 아래에서 골라 주세요.</p>'
          : '<button type="button" class="btn primary full tall" data-action="labgrade">정답 확인 · 채점</button>') +
      '</div></div></div>';
  }

  function vFinish() {
    var p = labTotal ? Math.round(labCorrect / labTotal * 100) : 0;
    return '<div class="screen">' +
      '<div class="finish">' +
      '<div class="ringbox big">' + ring(p, { size: 124, sw: 9, tone: p >= 80 ? '' : p >= 50 ? 'mid' : 'bad' }) +
      '<div class="ringbox__txt"><b>' + p + '<small>%</small></b><small>정답률</small></div></div>' +
      '<h1>시험을 마쳤어요</h1><p class="hint">오늘도 말씀을 붙들었어요.</p>' +
      '<div class="stats3"><div><b>' + labTotal + '</b><small>푼 문제</small></div><div><b>' + labCorrect + '</b><small>80점 이상</small></div><div><b>' + (labTotal - labCorrect) + '</b><small>다시 볼 문제</small></div></div>' +
      '<button type="button" class="btn primary full tall" data-action="labstart">새 문제로 다시</button>' +
      '<button type="button" class="btn soft full" data-action="labsettings">시험 설정 바꾸기</button>' +
      '</div></div>';
  }

  /* quiz bodies (same logic as before, new markup) */
  labQuestion = function (v, m) {
    var s = getText(v, testLang()) || '', w = labWords(s);
    if (m === 'order') {
      var chunks = labChunks(s);
      if (!labOrder.length) labOrder = shuffled(chunks).map(function (t, i) { return { text: t, key: i }; });
      var used = labOrder.filter(function (x) { return x.used; }).sort(function (a, b) { return a.rank - b.rank; });
      return '<p class="hint">문장 조각을 차례대로 눌러 말씀을 완성하세요.</p>' +
        '<div class="orderbox">' + (used.map(function (x) {
          return '<button type="button" class="chunk used" data-action="labundo" data-i="' + x.key + '">' + esc(x.text) + '</button>';
        }).join('') || '<span class="ph">여기에 조각이 쌓여요</span>') + '</div>' +
        '<div class="chunks">' + labOrder.filter(function (x) { return !x.used; }).map(function (x) {
          return '<button type="button" class="chunk" data-action="labchunk" data-i="' + x.key + '">' + esc(x.text) + '</button>';
        }).join('') + '</div>';
    }
    if (m === 'initial') {
      var mask = w.map(function (t) { return t.replace(/[\p{L}\p{N}]/gu, function (ch, i) { return i === 0 ? ch : '_'; }); }).join(' ');
      return '<p class="hint">첫 글자만 보고 본문 전체를 떠올려 보세요.</p><div class="mask">' + esc(mask) + '</div>' +
        '<textarea id="labAnswer" class="input" rows="3" placeholder="기억나는 말씀을 적어 보세요">' + esc(labDraft) + '</textarea>';
    }
    if (m === 'keyword') {
      var a = w.filter(function (x) { return normalize(x).length > 3; });
      var targets = Array.from(new Set(a)).sort(function (x, y) { return hashStr(v.id + ':' + x) - hashStr(v.id + ':' + y); }).slice(0, Math.min(4, a.length));
      if (!targets.length) targets = w.slice(0, 2);
      window.labKeywords = targets;
      return '<p class="hint">아래 단어를 모두 넣어 말씀을 암송하세요.</p><div class="kw">' +
        targets.map(function (x) { return '<span class="pillsoft">' + esc(x) + '</span>'; }).join('') + '</div>' +
        '<textarea id="labAnswer" class="input" rows="3" placeholder="구절 전체를 적어 보세요">' + esc(labDraft) + '</textarea>';
    }
    if (m === 'truefalse') {
      var other = VERSES.find(function (x) { return x.id !== v.id && getText(x, testLang()) && x.topic === v.topic; }) ||
        VERSES.find(function (x) { return x.id !== v.id && getText(x, testLang()); });
      var truth = hashStr(v.id + quizPos) % 2 === 0;
      window.labTruth = truth;
      return '<p class="hint">아래 말씀이 <b>' + esc(v.ref) + '</b>의 본문일까요?</p>' +
        '<div class="qverse">' + esc(truth ? s : getText(other, testLang())) + '</div>' +
        '<div class="duo"><button type="button" class="btn ' + (labPick === 'yes' ? 'primary' : 'soft') + '" data-action="labpick" data-pick="yes">맞아요</button>' +
        '<button type="button" class="btn ' + (labPick === 'no' ? 'primary' : 'soft') + '" data-action="labpick" data-pick="no">아니에요</button></div>';
    }
    if (m === 'flash') {
      return '<p class="hint">성경 위치만 보고 암송한 뒤 카드를 넘겨 확인하세요.</p>' +
        '<button type="button" class="flashcard' + (labReveal ? ' on' : '') + '" data-action="labflip">' +
        (labReveal ? '<span class="vtext">' + esc(s) + '</span>' : '<span class="flashref">' + esc(v.ref) + '</span><small>눌러서 뒤집기</small>') + '</button>' +
        '<div class="duo"><button type="button" class="btn soft" data-action="labself" data-point="0">다시 외우기</button>' +
        '<button type="button" class="btn primary" data-action="labself" data-point="100">외웠어요</button></div>';
    }
    return '';
  };

  labLegacy = function (v, m) {
    var s = getText(v, testLang()) || '';
    if (m === 'write') {
      return '<textarea id="labAnswer" class="input" rows="6" placeholder="암송한 말씀을 입력하세요" spellcheck="false">' + esc(labDraft) + '</textarea>';
    }
    if (m === 'reference') {
      return '<div class="qverse">' + esc(s) + '</div><div class="choices">' +
        choiceOptions(v).map(function (x) {
          return '<button type="button" class="choice' + (labPick === x.id ? ' on' : '') + '" data-action="labpick" data-pick="' + x.id + '">' + esc(x.ref) + '</button>';
        }).join('') + '</div>';
    }
    var words = labWords(s);
    var idx = new Set(words.map(function (_, i) { return i; }).sort(function (a, b) {
      return hashStr(v.id + ':' + quizPos + ':' + a) - hashStr(v.id + ':' + quizPos + ':' + b);
    }).slice(0, Math.max(1, Math.round(words.length * .35))));
    return '<p class="hint">빠진 단어를 순서대로, / 로 구분해 적으세요.</p><div class="qverse spaced">' +
      words.map(function (w, i) { return idx.has(i) ? '<span class="blankword">[' + (i + 1) + ']</span>' : esc(w); }).join(' ') +
      '</div><textarea id="labAnswer" class="input" rows="3" placeholder="빠진 단어만 / 로 구분"></textarea>' +
      '<div hidden id="labKey">' + esc(JSON.stringify(words.filter(function (_, i) { return idx.has(i); }))) + '</div>';
  };

  practiceText = function (v) {
    var parts = practiceParts(v);
    if (!parts.length) return '<p class="hint">먼저 본문을 불러와 주세요.</p>';
    return parts.map(function (p) {
      if (p.space) return esc(p.space);
      if (!p.hidden) return esc(p.word);
      if (practiceMode === 'type') {
        var ok = normalize(blankAnswers[p.index]) === normalize(p.word);
        return '<input class="blankinput' + (blankCheck ? (ok ? ' ok' : ' bad') : '') + '" data-blank="' + p.index +
          '" aria-label="' + (p.index + 1) + '번째 빈칸" value="' + esc(blankAnswers[p.index] || '') +
          '" placeholder="____" autocomplete="off" spellcheck="false" style="width:' + Math.max(4, Math.min(9, p.word.length)) + 'ch">';
      }
      return '<span class="blankword' + (blanksRevealed ? ' on' : '') + '" data-action="reveal" role="button" tabindex="0" aria-label="정답 보기">' + esc(p.word) + '</span>';
    }).join('');
  };

  /* ---------------- memo ---------------- */
  function vMemo() {
    var v = memoVerse(), key = memoKey(), draft = (state.memoDrafts || {})[key] || '', correct = getText(v, memoLang);
    var tone = memoScore === null ? '' : memoScore >= 80 ? '' : memoScore >= 50 ? 'mid' : 'bad';
    return '<div class="screen">' +
      '<div class="screenhead"><div class="screenhead__t"><h1>암송 노트</h1><small>' + esc(v.ref) + ' · ' + (memoLang === 'ko' ? '한국어' : 'NIV') + '</small></div>' +
      '<span class="pillsm">' + (memoIndex + 1) + ' / 60</span></div>' +
      '<div class="seg seg--lang" style="--n:2;--i:' + (memoLang === 'en' ? 1 : 0) + '" role="tablist" aria-label="언어">' +
      '<button type="button" role="tab" class="' + (memoLang === 'ko' ? 'on' : '') + '" data-action="memolang" data-lang="ko">한국어</button>' +
      '<button type="button" role="tab" class="' + (memoLang === 'en' ? 'on' : '') + '" data-action="memolang" data-lang="en">English</button></div>' +
      '<textarea id="memoInput" class="paper" placeholder="기억나는 말씀을 적어 보세요…" spellcheck="false">' + esc(draft) + '</textarea>' +
      '<p class="memo-hint">입력 즉시 자동 저장 · ' + draft.length + '자 작성됨</p>' +
      (memoScore !== null
        ? '<div class="memo-result"><div class="ringbox sm">' + ring(memoScore, { size: 62, sw: 6, tone: tone }) +
        '<div class="ringbox__txt"><b>' + memoScore + '</b><small>점</small></div></div>' +
        '<p class="hint">' + (memoScore >= 90 ? '거의 그대로 옮겼어요.' : memoScore >= 70 ? '잘 기억했어요. 빠진 부분만 확인해요.' : '틀린 부분을 확인하고 한 번 더 적어 보세요.') + '</p></div>' : '') +
      (memoShow ? '<div class="answerbox"><b>정답 · ' + esc(v.ref) + '</b><p class="vtext">' + (correct ? esc(correct) : '이 언어의 본문을 불러오는 중이에요.') + '</p></div>' : '') +
      '<div class="memoacts"><button type="button" class="btn primary full tall" data-action="memograde">채점하기</button>' +
      '<div class="duo"><button type="button" class="btn soft" data-action="memoreveal">' + (memoShow ? '정답 숨기기' : '정답 보기') + '</button>' +
      '<button type="button" class="btn soft" data-action="memoclear">새로 쓰기</button></div>' +
      '<button type="button" class="btn soft full" data-action="memotest">전문 암송으로 시험</button></div>' +
      '<div class="pager"><button type="button" class="pager__btn" data-action="memoprev">' + icon('back', 18) + '이전</button>' +
      '<span class="pager__mid">' + (memoIndex + 1) + ' / 60</span>' +
      '<button type="button" class="pager__btn" data-action="memonext">다음' + icon('arrow', 18) + '</button></div>' +
      '</div>';
  }

  /* ---------------- record / more ---------------- */
  function heatmap() {
    var weeks = 12, cells = '', maxRun = 0, run = 0;
    var today = new Date(localDate() + 'T12:00:00');
    var start = new Date(today.getTime() - ((weeks - 1) * 7 + today.getDay()) * DAY);
    for (var i = 0; i < weeks * 7; i++) {
      var d = new Date(start.getTime() + i * DAY), k = dstr(d), on = !!state.read[k], future = k > localDate();
      if (on) { run++; maxRun = Math.max(maxRun, run); } else if (!future) { run = 0; }
      cells += '<i class="' + (on ? 'on' : future ? 'future' : '') + '" title="' + k + (on ? ' 학습' : '') + '"></i>';
    }
    return { html: '<div class="heat" role="img" aria-label="최근 12주 학습 기록">' + cells + '</div>', maxRun: maxRun };
  }

  function vMore() {
    var done = countDone();
    var pts = Object.values(state.tests);
    var avg = pts.length ? Math.round(pts.reduce(function (a, b) { return a + b; }, 0) / pts.length) : 0;
    var heat = heatmap();
    var enCount = VERSES.filter(function (v) { return getText(v, 'en'); }).length;
    return '<div class="screen">' +
      '<div class="sechead"><h1>나의 기록</h1><span class="pillsm">' + done + ' / 60</span></div>' +
      '<section class="statcard">' +
      '<div class="ringbox">' + ring(pct(done, 60), { size: 88 }) +
      '<div class="ringbox__txt"><b>' + Math.round(done / 60 * 100) + '<small>%</small></b><small>완료</small></div></div>' +
      '<div class="statcard__grid"><div><b>' + done + '</b><small>암송 구절</small></div>' +
      '<div><b>' + streak() + '</b><small>연속 학습일</small></div>' +
      '<div><b>' + avg + '</b><small>평균 점수</small></div></div></section>' +
      '<div class="panels"><section class="panel"><div class="panel__head"><b>최근 12주</b><small>최장 ' + heat.maxRun + '일 연속</small></div>' +
      heat.html + '<div class="heatkey">적음<i></i><i class="m"></i><i class="on"></i>많음</div></section>' +
      '<section class="panel"><div class="panel__head"><b>주제별 진행</b></div>' +
      Object.keys(TOPICS).map(function (t) {
        var n = VERSES.filter(function (v) { return v.topic === t && state.learned[v.id]; }).length;
        return '<div class="topicbar"><div class="topicbar__row"><b>' + t + ' · ' + TOPICS[t] + '</b><small>' + n + '/12</small></div>' + track(pct(n, 12)) + '</div>';
      }).join('') + '</section>' +
      '<section class="panel"><div class="panel__head"><b>학습 시작일</b></div>' +
      '<input type="date" class="input" id="start" value="' + esc(state.start) + '" max="' + localDate() + '">' +
      '<p class="hint">시작일을 기준으로 매일 다음 구절이 배정돼요. 60일이 지나면 A1부터 다시 이어져요.</p>' +
      '<div class="duo"><button type="button" class="btn soft" data-action="export">백업 내보내기</button>' +
      '<button type="button" class="btn soft" data-action="import">백업 불러오기</button></div></section>' +
      '<details class="panel"><summary><b>영어 NIV 등록</b><span>' + enCount + ' / 60</span></summary>' +
      '<p class="hint">정당하게 이용할 수 있는 NIV 본문을 직접 등록해요. 한국어 본문과 학습 기록은 그대로 남아요.</p>' +
      '<div class="duo"><button type="button" class="btn ghost sm" data-action="nivtemplate">CSV 양식</button>' +
      '<button type="button" class="btn ghost sm" data-action="nivimport">파일 가져오기</button></div>' +
      '<textarea class="input" id="nivbulk" rows="4" placeholder="한 줄에 A1[TAB]영어 본문"></textarea>' +
      '<button type="button" class="btn soft full sm" data-action="nivpaste">붙여넣은 본문 등록</button>' +
      '<p class="hint" id="nivprogress">등록 현황 ' + enCount + ' / 60구절</p></details>' +
      '<section class="panel"><div class="panel__head"><b>오프라인</b></div>' +
      '<button type="button" class="btn soft full" data-action="precache">한국어 60구절 저장</button>' +
      '<p class="hint" id="cacheprogress">한국어 ' + VERSES.filter(function (v) { return getText(v, 'ko'); }).length + ' / 60 · 영어 NIV 기본 포함</p>' +
      '<p class="note">본문을 처음 받을 때만 인터넷이 필요해요. 한 번 저장하면 비행기 모드에서도 열려요.</p></section></div>' +
      '<p class="foot">말씀하루 · 60구절 · 기록은 이 기기에만 저장돼요</p>' +
      '</div>';
  }

  /* ---------------- navigation ---------------- */
  let preTestLang = null;
  /* 메뉴 차례: 간 쪽에서 밀려 들어오게. 구절과 연습은 '전체 구절'의 안쪽 */
  var PAGE_AT = { today: 0, library: 1, detail: 2, practice: 3, test: 4, memo: 5, more: 6 }, moved = 0;
  navigate = function (p) {
    moved = (PAGE_AT[p] || 0) - (PAGE_AT[page] || 0);
    var wasTest = page === 'test';
    if (p === 'test' && !wasTest) {
      preTestLang = state.language;
      // '한·영'으로 읽던 사람은 한국어 시험부터 열고, 나갈 때 읽던 언어로 돌아온다
      if (state.language === 'both') state.language = 'ko';
    }
    if (p === 'memo') {
      memoIndex = page === 'detail' || page === 'practice' ? selected : (Number.isInteger(memoIndex) ? memoIndex : todayIndex());
      memoShow = false; memoScore = null;
    }
    if (p === 'test' && testId) {
      var tv = VERSES.find(function (x) { return x.id === testId; });
      testScope = tv ? tv.topic : 'today'; quizQueue = [testId]; quizPos = 0;
    }
    else if (p === 'test') { quizQueue = []; quizPos = 0; labReset(); }
    page = p;
    testResult = null; lastAnswer = ''; reveal = false; blanksRevealed = false;
    if (p !== 'test' && preTestLang) { state.language = preTestLang; preTestLang = null; }
    try { save(); } catch (e) { }
    window.scrollTo(0, 0);
    render();
  };

  /* ---------------- review (spaced repetition) ---------------- */
  var STEPS = [1, 3, 7, 14, 30, 60, 120];
  function reviews() { if (!state.reviews) state.reviews = {}; return state.reviews; }
  function scheduleReview(id, point) {
    var r = reviews(), rec = r[id] || { n: 0, due: localDate() };
    if (point >= 80) { rec.n = (rec.n || 0) + 1; rec.due = addDays(localDate(), STEPS[Math.min(rec.n - 1, STEPS.length - 1)]); }
    else { rec.n = 0; rec.due = addDays(localDate(), 1); }
    rec.last = localDate(); rec.score = point; r[id] = rec;
    try { save(); } catch (e) { }
  }
  function dueList() {
    var r = reviews(), t = localDate();
    return VERSES.filter(function (v) { return state.learned[v.id]; }).map(function (v) {
      var rec = r[v.id];
      return { v: v, due: rec ? rec.due : t, n: rec ? (rec.n || 0) : 0 };
    }).filter(function (x) { return x.due <= t; })
      .sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : b.n - a.n; });
  }
  function reviewCard() {
    var due = dueList();
    var head = '<div class="panel__head"><b>오늘 복습</b><small>' + due.length + '개</small></div>';
    var body;
    if (!due.length) {
      body = '<p class="hint">지금 복습할 구절은 없어요. 학습 완료로 표시한 구절이 날짜에 맞춰 다시 나와요.</p>';
    } else {
      body = '<ul class="duelist">' + due.slice(0, 3).map(function (x) {
        return '<li data-action="test" data-id="' + x.v.id + '"><span class="dot"></span>' +
          '<span class="duelist__t"><b>' + esc(x.v.ref) + '</b><small>' + (x.n ? x.n + '회차 복습' : '첫 복습') + '</small></span>' +
          '<span class="duelist__go">' + icon('arrow', 16) + '</span></li>';
      }).join('') + '</ul>' + (due.length > 3 ? '<p class="hint">외 ' + (due.length - 3) + '개가 더 있어요.</p>' : '');
    }
    return '<section class="panel review">' + head + body + '</section>';
  }

  /* ---------------- search sheet ---------------- */
  function wireSearch() {
    var sheet = $1('#searchsheet'), input = $1('#glosearch'), res = $1('#searchres');
    if (!sheet || !input || !res) return;
    function run() {
      var q = input.value.trim().toLowerCase();
      var hits = VERSES.filter(function (v) {
        return !q || v.ref.toLowerCase().indexOf(q) >= 0 || v.id.toLowerCase().indexOf(q) >= 0 ||
          TOPICS[v.topic].toLowerCase().indexOf(q) >= 0;
      });
      res.innerHTML = hits.slice(0, 30).map(function (v) {
        return '<li class="sres" data-id="' + v.id + '"><span class="vrow__num">' + v.ordinal + '</span>' +
          '<span class="vrow__main"><b>' + esc(v.ref) + '</b><small>' + TOPICS[v.topic] + (state.learned[v.id] ? ' · 완료' : '') + '</small></span>' +
          (state.learned[v.id] ? icon('check', 16) : icon('arrow', 15)) + '</li>';
      }).join('') || '<li class="empty">검색 결과가 없어요.</li>';
    }
    function open() {
      sheet.classList.add('on'); sheet.setAttribute('aria-hidden', 'false');
      input.value = ''; run();
      setTimeout(function () { input.focus({ preventScroll: true }); }, 60);
    }
    function close() { sheet.classList.remove('on'); sheet.setAttribute('aria-hidden', 'true'); }
    input.addEventListener('input', run);
    $1('#btn-search').addEventListener('click', open);
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
      if (e.key === 'Escape') close();
    });
    sheet.addEventListener('click', function (e) {
      if (e.target.closest('[data-ui="closesearch"]')) { close(); return; }
      var hit = e.target.closest('.sres');
      if (!hit) return;
      var idx = VERSES.findIndex(function (v) { return v.id === hit.dataset.id; });
      if (idx >= 0) { selected = idx; close(); navigate('detail'); }
    });
  }

  /* ---------------- toast ---------------- */
  var toastTimer = null;
  toast = function (msg) {
    var el = $1('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, 2600);
  };

  /* ---------------- precache ---------------- */
  preload = async function () {
    var btn = document.querySelector('[data-action="precache"]');
    if (btn) { btn.disabled = true; btn.textContent = '저장하는 중…'; }
    var failed = 0;
    for (var i = 0; i < VERSES.length; i++) {
      if (!getText(VERSES[i], 'ko')) {
        try { await fetchVerse(VERSES[i], 'ko'); } catch (e) { failed++; }
      }
      var p = $1('#cacheprogress');
      if (p) p.textContent = '한국어 저장 ' + VERSES.filter(function (v) { return getText(v, 'ko'); }).length + ' / 60';
    }
    koLoad = failed ? 'fail' : 'idle';
    toast(failed ? '저장 완료 · ' + failed + '개는 연결을 확인해 주세요' : '한국어 60구절을 저장했어요');
    render();
  };

  /* 한국어 시험에 필요한 본문이 모자라면 알아서 받아 둔다 (한 번에 여섯 구절씩) */
  var koLoad = 'idle';   /* idle | loading | fail */
  function koCount() { return VERSES.filter(function (v) { return getText(v, 'ko'); }).length; }
  async function loadKo() {
    if (koLoad !== 'idle') return;
    koLoad = 'loading';
    var left = VERSES.filter(function (v) { return !getText(v, 'ko'); }), bad = 0;
    async function run() {
      while (left.length) {
        try { await fetchVerse(left.shift(), 'ko'); } catch (e) { bad++; }
        var p = $1('#koprogress');
        if (p) p.textContent = koCount();
      }
    }
    await Promise.all([run(), run(), run(), run(), run(), run()]);
    koLoad = bad ? 'fail' : 'idle';
    if (page === 'test' && !quizQueue.length) render();
  }

  /* ---------------- render ---------------- */
  render = function () {
    var running = page === 'test' && quizQueue.length > 0 && quizPos < quizQueue.length;
    document.body.classList.toggle('exam', running);
    document.body.setAttribute('data-at', page);   // 넓은 화면에서 화면마다 폭이 달라요
    var view = $1('#view');
    view.innerHTML = page === 'today' ? vToday()
      : page === 'library' ? vLibrary()
        : page === 'test' ? vTest()
          : page === 'more' ? vMore()
            : page === 'practice' ? vPractice()
              : page === 'memo' ? vMemo()
                : vDetail();
    var d = $1('#date');
    if (d) { d.textContent = dateLabel(); d.dataset.day = localDate(); }
    var s = $1('#streak');
    if (s) s.textContent = streak();
    $$('.tab').forEach(function (b) { b.classList.toggle('active', b.dataset.page === page); });
    if (page === 'today') ensure(VERSES[todayIndex()]);
    if (page === 'detail' || page === 'practice') ensure(current());
    if (page === 'memo') ensure(memoVerse());
    if (page === 'test' && quizVerse()) ensure(quizVerse());
    if (page === 'test' && !quizQueue.length && testLang() === 'ko' && koLoad === 'idle' && shortPool(labPool(), examSpec())) loadKo();
    fx();
  };

  function fx() {
    var view = $1('#view');
    if (view && moved) { view.classList.remove('in'); FX.view(view, moved); moved = 0; }
    else if (view) { view.classList.remove('in'); void view.offsetWidth; view.classList.add('in'); }
    $$('[data-ring]').forEach(function (el) {
      var target = el.getAttribute('data-ring');
      requestAnimationFrame(function () {
        el.style.transition = 'stroke-dashoffset .95s cubic-bezier(.22,.85,.25,1)';
        el.style.strokeDashoffset = target;
      });
    });
  }

  FX.slide($1('.tabbar__inner'), [['', '.active']]);

  /* ---------------- ui-only interactions ---------------- */
  document.addEventListener('click', function (e) {
    var veil = e.target.closest('[data-ui="veil"]');
    if (veil) {
      var body = $1('.verse-body'), art = $1('.verse');
      if (body) {
        var on = body.classList.toggle('veiled');
        art.classList.toggle('is-veiled', on);
        veil.querySelector('span').textContent = on ? '보이기' : '가리기';
        veil.innerHTML = icon(on ? 'eye' : 'eyeoff', 17) + '<span>' + (on ? '보이기' : '가리기') + '</span>';
        veil.setAttribute('aria-pressed', on);
      }
      return;
    }
    var useEn = e.target.closest('[data-ui="uselang"]');
    if (useEn) {
      state.language = 'en'; save(); render();
      toast('NIV 영어로 바꿨어요');
      return;
    }
    var vb = e.target.closest('.verse-body.veiled');
    if (vb) {
      vb.classList.remove('veiled');
      var a = $1('.verse'); if (a) a.classList.remove('is-veiled');
      var b = $1('[data-ui="veil"]');
      if (b) { b.innerHTML = icon('eyeoff', 17) + '<span>가리기</span>'; b.setAttribute('aria-pressed', 'false'); }
    }
  });

  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-action="reveal"]')) {
      e.preventDefault();
      e.target.click();
    }
  });

  /* header shade */
  window.addEventListener('scroll', function () {
    var h = $1('#hdr'); if (h) h.classList.toggle('scrolled', (window.scrollY || 0) > 6);
  }, { passive: true });

  /* ---------------- PWA ---------------- */
  function pwa() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').then(function (reg) {
          function watch(w) {
            if (!w) return;
            w.addEventListener('statechange', function () {
              if (w.state === 'installed' && navigator.serviceWorker.controller) toast('새 버전이 준비됐어요. 다시 열면 적용돼요.');
            });
          }
          if (reg.installing) watch(reg.installing);
          reg.addEventListener('updatefound', function () { watch(reg.installing); });
        }).catch(function (e) { console.warn('SW', e); });
      });
    }
    var banner = $1('#offline');
    function net() { if (banner) banner.classList.toggle('on', !navigator.onLine); }
    window.addEventListener('online', net); window.addEventListener('offline', net); net();

    var deferred = null, btn = null;
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault(); deferred = e;
      if (btn) return;
      btn = document.createElement('button');
      btn.className = 'installbtn';
      btn.innerHTML = icon('home', 17) + ' 홈 화면에 추가';
      btn.addEventListener('click', function () {
        if (!deferred) return;
        deferred.prompt();
        deferred.userChoice.finally(function () { deferred = null; btn.remove(); btn = null; });
      });
      document.body.appendChild(btn);
    });
    window.addEventListener('appinstalled', function () { if (btn) { btn.remove(); btn = null; } });
  }

  /* ---------------- review hooks ---------------- */
  if (typeof window.labGrade === 'function') {
    var _labGrade = window.labGrade;
    window.labGrade = function (point) {
      var v = null;
      try { v = quizVerse(); } catch (e) { }
      _labGrade(point);
      if (v) scheduleReview(v.id, point);
    };
  }
  if (typeof window.markRead === 'function') {
    var _markRead = window.markRead;
    window.markRead = function (v) {
      _markRead(v);
      var r = reviews();
      if (!r[v.id]) { r[v.id] = { n: 0, due: addDays(localDate(), 1) }; try { save(); } catch (e) { } }
    };
  }

  /* ---------------- boot ---------------- */
  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    memoLang = 'ko';
    wireSearch();
    pwa();
    render();
  }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
