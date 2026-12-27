/* ==========================================================================
   사이다 회귀 웹툰관 — 쇼츠 연속 재생 플레이어 (모바일 우선, 인페이지 모달)
   - 카드의 [data-shorts-open] 버튼 → 전체화면 다크 세로 플레이어
   - 자동 다음 화(1.2초 카운트다운), 이전/다음 버튼, 위/아래 스와이프, 키보드
   - 다음 화 프리로드, 회차 목록 드로어, 본 회차 표시, 이어보기(localStorage)
   - 합본(5화 묶음) 목록은 데이터에 직접 MP4가 있을 때만 "합본" 탭으로 노출
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.WEBTOON_SHORTS || {};
  var openerEls = Array.prototype.slice.call(document.querySelectorAll('[data-shorts-open]'));
  if (!openerEls.length || !Object.keys(DATA).length) return;

  var PROGRESS_KEY = 'wth_progress_v1';
  var AUTONEXT_KEY = 'wth_autonext_v1';
  var COUNTDOWN_MS = 1200;
  var SWIPE_MIN = 60;

  function loadJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function saveJSON(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  var progress = loadJSON(PROGRESS_KEY, {});
  if (!progress || typeof progress !== 'object') progress = {};
  var autoNext = loadJSON(AUTONEXT_KEY, true) !== false;

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* ---------- 1. 플레이어 DOM 주입 ---------- */

  var wrapper = document.createElement('div');
  wrapper.innerHTML =
    '<div class="sp" id="sp" role="dialog" aria-modal="true" aria-label="쇼츠 연속 재생" hidden>' +
      '<div class="sp-frame">' +
        '<header class="sp-top">' +
          '<button type="button" class="sp-ibtn" id="spClose" aria-label="플레이어 닫기">' +
            '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' +
          '</button>' +
          '<div class="sp-head">' +
            '<p class="sp-series" id="spSeries"></p>' +
            '<p class="sp-title" id="spTitle"></p>' +
          '</div>' +
          '<button type="button" class="sp-auto" id="spAuto" aria-pressed="true" aria-label="자동넘김 켜짐" title="영상이 끝나면 다음 화로 자동 넘김">' +
            '<span>자동넘김</span><b id="spAutoState">ON</b>' +
          '</button>' +
          '<button type="button" class="sp-ibtn" id="spList" aria-label="회차 목록 열기" aria-expanded="false">' +
            '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>' +
          '</button>' +
        '</header>' +
        '<div class="sp-nowline" aria-hidden="true"><i id="spBar"></i></div>' +
        '<div class="sp-stage" id="spStage" tabindex="-1">' +
          '<video id="spVideo" playsinline webkit-playsinline controls preload="metadata"></video>' +
          '<video id="spPreload" class="sp-preload" playsinline muted preload="metadata" aria-hidden="true" tabindex="-1"></video>' +
          '<button type="button" class="sp-edge sp-prev" id="spPrev" aria-label="이전 화">' +
            '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</button>' +
          '<button type="button" class="sp-edge sp-next" id="spNext" aria-label="다음 화">' +
            '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</button>' +
          '<div class="sp-overlay" id="spOverlay" hidden><div class="sp-overlay-card" id="spOverlayCard"></div></div>' +
          '<div class="sp-count" id="spCount" hidden>' +
            '<div class="sp-count-card"><span class="sp-count-num"><b id="spCountNum">1.2</b><small>초</small></span><span class="sp-count-txt">후 다음 화</span>' +
              '<button type="button" id="spCountCancel">취소</button></div>' +
            '<div class="sp-count-bar"><i id="spCountBar"></i></div>' +
          '</div>' +
          '<div class="sp-toast" id="spToast" role="status" aria-live="polite" hidden></div>' +
        '</div>' +
        '<footer class="sp-bottom">' +
          '<button type="button" class="sp-big" id="spPrevBig">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>이전 화</button>' +
          '<button type="button" class="sp-big sp-big-mid" id="spListBig">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>회차 목록</button>' +
          '<button type="button" class="sp-big sp-big-next" id="spNextBig">다음 화' +
            '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
        '</footer>' +
        '<aside class="sp-drawer" id="spDrawer" aria-label="회차 목록" aria-hidden="true" hidden>' +
          '<div class="sp-drawer-scrim" id="spScrim"></div>' +
          '<div class="sp-sheet">' +
            '<div class="sp-sheet-head">' +
              '<strong id="spSheetTitle">회차 목록</strong>' +
              '<div class="sp-modes" id="spModes" hidden>' +
                '<button type="button" data-mode="episodes" class="is-active" aria-pressed="true">1화씩</button>' +
                '<button type="button" data-mode="compilations" aria-pressed="false">합본</button>' +
              '</div>' +
              '<button type="button" class="sp-ibtn" id="spDrawerClose" aria-label="회차 목록 닫기">' +
                '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' +
              '</button>' +
            '</div>' +
            '<div class="sp-sheet-body" id="spGrid"></div>' +
            '<div class="sp-sheet-foot"><a id="spSource" href="#" target="_blank" rel="noopener">원본 쇼츠 페이지 열기 ↗</a></div>' +
          '</div>' +
        '</aside>' +
      '</div>' +
    '</div>';
  var sp = wrapper.firstChild;
  document.body.appendChild(sp);

  function $(id) { return document.getElementById(id); }
  var spClose = $('spClose'), spSeries = $('spSeries'), spTitle = $('spTitle'),
    spAuto = $('spAuto'), spAutoState = $('spAutoState'), spList = $('spList'), spBar = $('spBar'),
    spStage = $('spStage'), video = $('spVideo'), preload = $('spPreload'),
    spOverlay = $('spOverlay'), spOverlayCard = $('spOverlayCard'),
    spPrev = $('spPrev'), spNext = $('spNext'),
    spCount = $('spCount'), spCountNum = $('spCountNum'), spCountBar = $('spCountBar'), spCountCancel = $('spCountCancel'),
    spToast = $('spToast'),
    spPrevBig = $('spPrevBig'), spNextBig = $('spNextBig'), spListBig = $('spListBig'),
    spDrawer = $('spDrawer'), spScrim = $('spScrim'), spSheetTitle = $('spSheetTitle'),
    spModes = $('spModes'), spDrawerClose = $('spDrawerClose'), spGrid = $('spGrid'), spSource = $('spSource');

  /* ---------- 2. 상태 ---------- */

  var state = {
    open: false,
    seriesId: null,
    mode: 'episodes',
    list: [],
    idx: 0,
    opener: null,
    loadSeq: 0,
    countdown: null,
    boosted: false,
    preloadSrc: '',
    hintShown: false
  };
  var wakeLock = null;
  var toastTimer = null;

  function focusStage() {
    try { spStage.focus({ preventScroll: true }); } catch (e) { try { spStage.focus(); } catch (e2) {} }
  }

  function buildList(series, mode) {
    if (mode === 'compilations' && series.compilations && series.compilations.length) {
      return series.compilations.map(function (c) {
        return { n: 0, t: c.t, d: c.d || '', src: c.src, from: c.from, to: c.to, isComp: true };
      });
    }
    return series.episodes.map(function (e, i) {
      return { n: i + 1, t: e.t, d: e.d || '', src: series.base + 'ep' + pad2(i + 1) + '.mp4', isComp: false };
    });
  }

  /* ---------- 3. 진도(localStorage) ---------- */

  function getProg(id) {
    var p = progress[id];
    if (!p || typeof p !== 'object') p = { last: 0, watched: [] };
    if (!Array.isArray(p.watched)) p.watched = [];
    return p;
  }

  function markWatched(item) {
    var series = DATA[state.seriesId];
    if (!series) return;
    var total = series.episodes.length;
    var p = getProg(state.seriesId);
    var from = item.isComp ? item.from : item.n;
    var to = item.isComp ? item.to : item.n;
    var last = item.isComp ? Math.min(item.to, total) : item.n;
    var changed = false;
    for (var n = from; n <= to; n++) {
      if (p.watched.indexOf(n) === -1) { p.watched.push(n); changed = true; }
    }
    if (changed) p.watched.sort(function (a, b) { return a - b; });
    if (p.last !== last || p.done) { p.last = last; p.done = false; changed = true; }
    if (changed) {
      p.ts = Date.now();
      progress[state.seriesId] = p;
      saveJSON(PROGRESS_KEY, progress);
      updateCardLabels();
      refreshGrid();
    }
  }

  function markEnded(item) {
    var series = DATA[state.seriesId];
    if (!series) return;
    var total = series.episodes.length;
    var p = getProg(state.seriesId);
    var cur = item.isComp ? item.to : item.n;
    p.last = cur < total ? cur + 1 : total;
    p.done = cur >= total;
    p.ts = Date.now();
    progress[state.seriesId] = p;
    saveJSON(PROGRESS_KEY, progress);
    updateCardLabels();
    refreshGrid();
  }

  function updateCardLabels() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-shorts-resume]'), function (el) {
      var id = el.getAttribute('data-shorts-resume');
      var series = DATA[id];
      if (!series) return;
      var p = getProg(id);
      var total = series.episodes.length;
      var label;
      if (p.done) label = '완독 · 다시 보기';
      else if (p.last > 0) label = '이어보기 (' + p.last + '화)';
      else label = '1화부터 · ' + total + '화 연속';
      el.textContent = label;
      el.classList.toggle('is-resume', p.last > 0 && !p.done);
      el.classList.toggle('is-done', !!p.done);
      var btn = el.closest('[data-shorts-open]');
      if (btn) {
        var base = btn.getAttribute('data-label') || '쇼츠 연속 보기';
        btn.setAttribute('aria-label', series.series + ' ' + (p.last > 0 && !p.done ? '이어보기 ' + p.last + '화부터 ' : '') + base);
      }
    });
  }

  /* ---------- 4. 열기 / 닫기 ---------- */

  function openPlayer(id, startEp) {
    var series = DATA[id];
    if (!series) return;
    if (!state.open) state.opener = document.activeElement;

    state.seriesId = id;
    state.mode = 'episodes';
    state.list = buildList(series, 'episodes');

    var p = getProg(id);
    var ep = startEp || p.last || 1;
    if (ep > state.list.length) ep = state.list.length;
    if (ep < 1) ep = 1;
    state.idx = ep - 1;

    spSeries.textContent = series.series;
    spSource.href = series.page;
    spSheetTitle.textContent = '회차 목록';
    spModes.hidden = !(series.compilations && series.compilations.length);
    syncAutoUI();
    setModeButtons();

    if (!state.open) {
      state.open = true;
      sp.hidden = false;
      document.documentElement.classList.add('sp-open');
      try { window.history.pushState({ sp: id }, ''); } catch (e) {}
      requestWakeLock();
    }
    renderGrid();
    loadIndex(state.idx, true);
    focusStage();
    if (!state.hintShown) {
      state.hintShown = true;
      showToast('위로 밀면 다음 화 · 아래로 밀면 이전 화', 2600);
    }
  }

  function hidePlayer() {
    if (!state.open) return;
    cancelCountdown(false);
    closeDrawer(true);
    try { video.pause(); } catch (e) {}
    try { video.removeAttribute('src'); video.load(); } catch (e) {}
    try { preload.removeAttribute('src'); preload.load(); } catch (e) {}
    state.preloadSrc = '';
    state.loadSeq += 1;
    releaseWakeLock();
    spCount.hidden = true;
    hideOverlay();
    sp.hidden = true;
    document.documentElement.classList.remove('sp-open');
    state.open = false;
    updateCardLabels();
    var op = state.opener;
    state.opener = null;
    if (op && op.focus) { try { op.focus({ preventScroll: true }); } catch (e) { try { op.focus(); } catch (e2) {} } }
  }

  function closePlayer() {
    if (!state.open) return;
    hidePlayer();
    if (window.history.state && window.history.state.sp) {
      try { window.history.back(); } catch (e) {}
    }
  }

  /* ---------- 5. 화 이동 / 재생 ---------- */

  function loadIndex(i, autoplay) {
    cancelCountdown(false);
    hideOverlay();
    var item = state.list[i];
    if (!item) return;
    state.idx = i;
    state.boosted = false;
    var seq = ++state.loadSeq;

    var total = state.list.length;
    spTitle.textContent = item.isComp ? ('합본 · ' + item.t) : (item.n + '화 · ' + item.t);
    spBar.style.width = (total ? ((i + 1) / total) * 100 : 0).toFixed(2) + '%';
    updateNavState();
    refreshGrid();

    try { video.pause(); } catch (e) {}
    video.src = item.src;
    video.load();
    if (autoplay) tryPlay(seq);
    preloadNext(i + 1, false);
  }

  function tryPlay(seq) {
    var p;
    try { p = video.play(); } catch (e) { showTapOverlay(); return; }
    if (p && typeof p.then === 'function') {
      p.then(function () {
        if (seq === state.loadSeq) hideOverlayIf('tap');
      }).catch(function (err) {
        if (seq !== state.loadSeq) return;
        var name = err && err.name;
        if (name === 'AbortError' || name === 'NotSupportedError') return; // 새 소스 로드로 인한 중단 / error 이벤트가 처리
        showTapOverlay();
      });
    }
  }

  function goToIndex(i, autoplay) {
    if (i < 0 || i >= state.list.length) return;
    cancelCountdown(false);
    closeDrawer();
    loadIndex(i, autoplay !== false);
    focusStage();
  }

  function next() {
    if (!state.open) return;
    cancelCountdown(false);
    if (state.idx >= state.list.length - 1) { showToast('마지막 화예요'); return; }
    goToIndex(state.idx + 1, true);
  }

  function prev() {
    if (!state.open) return;
    cancelCountdown(false);
    if (state.idx <= 0) { showToast('첫 화예요'); return; }
    goToIndex(state.idx - 1, true);
  }

  function updateNavState() {
    var atFirst = state.idx <= 0;
    var atLast = state.idx >= state.list.length - 1;
    spPrev.disabled = atFirst;
    spPrevBig.disabled = atFirst;
    spNext.disabled = atLast;
    spNextBig.disabled = atLast;
  }

  /* ---------- 6. 다음 화 프리로드 ---------- */

  function preloadNext(i, aggressive) {
    var item = state.list[i];
    if (!item) {
      if (state.preloadSrc) {
        state.preloadSrc = '';
        try { preload.removeAttribute('src'); preload.load(); } catch (e) {}
      }
      return;
    }
    if (!aggressive) {
      if (state.preloadSrc === item.src) return;
      state.preloadSrc = item.src;
      preload.preload = 'metadata';
      preload.src = item.src;
      try { preload.load(); } catch (e) {}
      return;
    }
    // 재생이 70%를 넘으면 (세이브데이터/2G가 아닐 때) 다음 화를 본격적으로 미리 받아 둔다
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''))) return;
    if (state.preloadSrc !== item.src) {
      state.preloadSrc = item.src;
      preload.preload = 'auto';
      preload.src = item.src;
      try { preload.load(); } catch (e) {}
    } else if (preload.preload !== 'auto') {
      preload.preload = 'auto';
      try { preload.load(); } catch (e) {}
    }
  }

  function maybeBoostPreload() {
    if (state.boosted) return;
    var d = video.duration;
    if (!d || !isFinite(d)) return;
    if (video.currentTime / d < 0.7) return;
    state.boosted = true;
    preloadNext(state.idx + 1, true);
  }

  /* ---------- 7. 자동 넘김 카운트다운 ---------- */

  var raf = window.requestAnimationFrame
    ? window.requestAnimationFrame.bind(window)
    : function (fn) { return window.setTimeout(function () { fn(Date.now()); }, 16); };
  function now() { return (window.performance && window.performance.now) ? window.performance.now() : Date.now(); }

  function startCountdown(ms) {
    cancelCountdown(false);
    spCount.hidden = false;
    spCountNum.textContent = (ms / 1000).toFixed(1);
    spCountBar.style.width = '0%';
    var token = 'cd' + Date.now() + Math.random();
    state.countdown = { token: token };
    var start = now();
    function tick() {
      if (!state.countdown || state.countdown.token !== token) return;
      var remain = Math.max(0, ms - (now() - start));
      spCountNum.textContent = (remain / 1000).toFixed(1);
      spCountBar.style.width = (100 - (remain / ms) * 100).toFixed(1) + '%';
      if (remain <= 0) {
        state.countdown = null;
        spCount.hidden = true;
        if (state.idx < state.list.length - 1) goToIndex(state.idx + 1, true);
        return;
      }
      raf(tick);
    }
    raf(tick);
  }

  function cancelCountdown(showEnded) {
    if (!state.countdown) return;
    state.countdown = null;
    spCount.hidden = true;
    if (showEnded) showEndedOverlay(false);
  }

  /* ---------- 8. 오버레이(안내 문구) ---------- */

  function showOverlay(kind, html) {
    spOverlay.dataset.kind = kind;
    spOverlayCard.innerHTML = html;
    spOverlay.hidden = false;
  }
  function hideOverlay() {
    spOverlay.hidden = true;
    spOverlay.dataset.kind = '';
    spOverlayCard.innerHTML = '';
  }
  function hideOverlayIf(kind) {
    if (!spOverlay.hidden && spOverlay.dataset.kind === kind) hideOverlay();
  }
  function showTapOverlay() {
    showOverlay('tap',
      '<button type="button" class="sp-tapbtn" data-ov="play"><span aria-hidden="true">▶</span> 탭해서 재생</button>');
  }
  function showEndedOverlay(isLast) {
    if (isLast) {
      showOverlay('ended',
        '<p class="sp-ov-msg">마지막 화까지 봤어요</p>' +
        '<p class="sp-ov-sub">' + esc(state.list.length) + '화 완주!</p>' +
        '<div class="sp-ov-actions">' +
          '<button type="button" class="sp-ovbtn sp-ovbtn-gold" data-ov="first">1화부터 다시 보기</button>' +
          '<button type="button" class="sp-ovbtn" data-ov="replay">이 화 다시 보기</button>' +
        '</div>');
    } else {
      showOverlay('ended',
        '<p class="sp-ov-msg">재생이 끝났어요</p>' +
        '<p class="sp-ov-sub">' + (autoNext ? '' : '자동넘김이 꺼져 있어요.') + '</p>' +
        '<div class="sp-ov-actions">' +
          '<button type="button" class="sp-ovbtn sp-ovbtn-gold" data-ov="next">다음 화 보기 →</button>' +
          '<button type="button" class="sp-ovbtn" data-ov="replay">다시 보기</button>' +
        '</div>');
    }
  }
  function showErrorOverlay() {
    var item = state.list[state.idx];
    if (!item) return;
    var hasNext = state.idx < state.list.length - 1;
    showOverlay('error',
      '<p class="sp-ov-msg">이 회차 영상을 불러오지 못했어요</p>' +
      '<p class="sp-ov-sub">' + esc(item.isComp ? item.t : (item.n + '화 · ' + item.t)) + '<br>자동으로 건너뛰지 않아요. 다시 시도하거나 다음 화를 눌러 주세요.</p>' +
      '<div class="sp-ov-actions">' +
        '<button type="button" class="sp-ovbtn sp-ovbtn-gold" data-ov="retry">다시 시도</button>' +
        (hasNext ? '<button type="button" class="sp-ovbtn" data-ov="next">다음 화 →</button>' : '') +
        '<button type="button" class="sp-ovbtn" data-ov="close">닫기</button>' +
      '</div>');
  }

  /* ---------- 9. 토스트 ---------- */

  function showToast(msg, ms) {
    spToast.textContent = msg;
    spToast.hidden = false;
    spToast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      spToast.classList.remove('is-show');
      window.setTimeout(function () { if (!spToast.classList.contains('is-show')) spToast.hidden = true; }, 240);
    }, ms || 1600);
  }

  /* ---------- 10. 회차 목록 드로어 ---------- */

  function drawerOpen() {
    return !spDrawer.hidden && spDrawer.classList.contains('is-open');
  }
  function openDrawer() {
    if (drawerOpen()) return;
    refreshGrid();
    spDrawer.hidden = false;
    void spDrawer.offsetWidth;
    spDrawer.classList.add('is-open');
    spDrawer.setAttribute('aria-hidden', 'false');
    spList.setAttribute('aria-expanded', 'true');
    var cur = spGrid.querySelector('.is-current');
    if (cur && cur.scrollIntoView) {
      try { cur.scrollIntoView({ block: 'center' }); } catch (e) {}
    }
    try { spDrawerClose.focus({ preventScroll: true }); } catch (e2) {}
  }
  function closeDrawer(instant) {
    if (!drawerOpen()) { if (instant) spDrawer.hidden = true; return; }
    var hadFocus = spDrawer.contains(document.activeElement);
    spDrawer.classList.remove('is-open');
    spDrawer.setAttribute('aria-hidden', 'true');
    spList.setAttribute('aria-expanded', 'false');
    if (instant) {
      spDrawer.hidden = true;
    } else {
      window.setTimeout(function () { if (!drawerOpen()) spDrawer.hidden = true; }, 300);
      if (hadFocus) focusStage();
    }
  }

  function renderGrid() {
    spGrid.innerHTML = '';
    spGrid.dataset.mode = state.mode;
    state.list.forEach(function (item, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-idx', String(i));
      if (item.isComp) {
        btn.className = 'sp-comp';
        var t = document.createElement('span');
        t.className = 'sp-comp-t';
        t.textContent = item.t;
        var d = document.createElement('small');
        d.className = 'sp-comp-d';
        d.textContent = item.d;
        btn.appendChild(t);
        btn.appendChild(d);
        btn.setAttribute('aria-label', '합본 ' + item.t + (item.d ? ' ' + item.d : ''));
      } else {
        btn.className = 'sp-num';
        btn.textContent = String(item.n);
        btn.setAttribute('aria-label', item.n + '화 · ' + item.t);
        btn.title = item.n + '화 · ' + item.t;
      }
      spGrid.appendChild(btn);
    });
    refreshGrid();
  }

  function refreshGrid() {
    var kids = spGrid.children;
    if (!kids.length) return;
    var p = state.seriesId ? getProg(state.seriesId) : null;
    for (var i = 0; i < kids.length; i++) {
      var item = state.list[i];
      var btn = kids[i];
      if (!item) continue;
      var watched = false;
      if (p) watched = p.watched.indexOf(item.isComp ? item.to : item.n) !== -1;
      btn.classList.toggle('is-watched', watched);
      btn.classList.toggle('is-current', i === state.idx);
      if (i === state.idx) btn.setAttribute('aria-current', 'true'); else btn.removeAttribute('aria-current');
    }
  }

  function setModeButtons() {
    Array.prototype.forEach.call(spModes.querySelectorAll('button[data-mode]'), function (b) {
      var on = b.getAttribute('data-mode') === state.mode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function switchMode(mode) {
    if (mode === state.mode) return;
    var series = DATA[state.seriesId];
    if (!series) return;
    if (mode === 'compilations' && !(series.compilations && series.compilations.length)) return;
    state.mode = mode;
    state.list = buildList(series, mode);
    state.idx = 0;
    spSheetTitle.textContent = mode === 'compilations' ? '합본 목록' : '회차 목록';
    renderGrid();
    loadIndex(0, true);
  }

  /* ---------- 11. 자동넘김 토글 ---------- */

  function syncAutoUI() {
    spAutoState.textContent = autoNext ? 'ON' : 'OFF';
    spAuto.classList.toggle('is-off', !autoNext);
    spAuto.setAttribute('aria-pressed', autoNext ? 'true' : 'false');
    spAuto.setAttribute('aria-label', '자동넘김 ' + (autoNext ? '켜짐' : '꺼짐'));
  }

  function toggleAuto() {
    autoNext = !autoNext;
    saveJSON(AUTONEXT_KEY, autoNext);
    syncAutoUI();
    if (!autoNext && state.countdown) cancelCountdown(true);
    showToast('자동넘김 ' + (autoNext ? 'ON' : 'OFF'));
  }

  /* ---------- 12. 비디오 이벤트 ---------- */

  video.addEventListener('playing', function () {
    hideOverlayIf('tap');
    var item = state.list[state.idx];
    if (item) markWatched(item);
  });
  video.addEventListener('timeupdate', maybeBoostPreload);
  video.addEventListener('ended', function () {
    if (!state.open) return;
    var item = state.list[state.idx];
    if (!item) return;
    markEnded(item);
    if (state.idx < state.list.length - 1) {
      if (autoNext) startCountdown(COUNTDOWN_MS);
      else showEndedOverlay(false);
    } else {
      showEndedOverlay(true);
    }
  });
  video.addEventListener('error', function () {
    if (!state.open) return;
    if (video.error && video.error.code === 1) return; // MEDIA_ERR_ABORTED (소스 교체 중)
    cancelCountdown(false);
    showErrorOverlay();
  });
  video.addEventListener('click', function () {
    if (!spOverlay.hidden && spOverlay.dataset.kind === 'ended') hideOverlay();
  });

  /* ---------- 13. 입력 (버튼·키보드·스와이프) ---------- */

  openerEls.forEach(function (el) {
    el.addEventListener('click', function (ev) {
      ev.preventDefault();
      openPlayer(el.getAttribute('data-shorts-open'), 0);
    });
  });

  spClose.addEventListener('click', closePlayer);
  spList.addEventListener('click', function () { drawerOpen() ? closeDrawer() : openDrawer(); });
  spListBig.addEventListener('click', function () { drawerOpen() ? closeDrawer() : openDrawer(); });
  spDrawerClose.addEventListener('click', function () { closeDrawer(); });
  spScrim.addEventListener('click', function () { closeDrawer(); });
  spPrev.addEventListener('click', prev);
  spPrevBig.addEventListener('click', prev);
  spNext.addEventListener('click', next);
  spNextBig.addEventListener('click', next);
  spAuto.addEventListener('click', toggleAuto);
  spCountCancel.addEventListener('click', function () { cancelCountdown(true); });

  spGrid.addEventListener('click', function (ev) {
    var btn = ev.target.closest ? ev.target.closest('[data-idx]') : null;
    if (!btn) return;
    var i = parseInt(btn.getAttribute('data-idx'), 10);
    if (isNaN(i)) return;
    if (i === state.idx) { closeDrawer(); return; }
    goToIndex(i, true);
  });

  spModes.addEventListener('click', function (ev) {
    var btn = ev.target.closest ? ev.target.closest('button[data-mode]') : null;
    if (!btn) return;
    switchMode(btn.getAttribute('data-mode'));
  });

  spOverlay.addEventListener('click', function (ev) {
    if (ev.target === spOverlay) {
      if (spOverlay.dataset.kind === 'tap') { hideOverlay(); tryPlay(state.loadSeq); }
      else if (spOverlay.dataset.kind === 'ended') hideOverlay();
      return;
    }
    var btn = ev.target.closest ? ev.target.closest('[data-ov]') : null;
    if (!btn) return;
    var ov = btn.getAttribute('data-ov');
    if (ov === 'play') { hideOverlay(); tryPlay(state.loadSeq); }
    else if (ov === 'retry') { hideOverlay(); try { video.load(); } catch (e) {} tryPlay(state.loadSeq); }
    else if (ov === 'next') { hideOverlay(); next(); }
    else if (ov === 'replay') { hideOverlay(); try { video.currentTime = 0; } catch (e) {} tryPlay(state.loadSeq); }
    else if (ov === 'first') { hideOverlay(); goToIndex(0, true); }
    else if (ov === 'close') { closePlayer(); }
  });

  document.addEventListener('keydown', function (ev) {
    if (!state.open) return;
    var tag = (ev.target && ev.target.tagName || '').toLowerCase();
    var inField = tag === 'input' || tag === 'textarea' || tag === 'select';
    if (ev.key === 'Escape') {
      ev.preventDefault();
      if (drawerOpen()) closeDrawer(); else closePlayer();
      return;
    }
    if (inField) return;
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (drawerOpen()) return; // 목록을 보는 중엔 화 이동을 가로채지 않는다
    var onButton = tag === 'button' || tag === 'a';
    if (ev.key === ' ' || ev.code === 'Space') {
      if (onButton) return; // 버튼 기본 동작 우선
      ev.preventDefault();
      next();
      return;
    }
    if (ev.key === 'ArrowDown' || ev.key === 'PageDown') {
      ev.preventDefault();
      next();
    } else if (ev.key === 'ArrowUp' || ev.key === 'PageUp') {
      ev.preventDefault();
      prev();
    }
  });

  // 위/아래 터치 스와이프
  var touchStart = null;
  spStage.addEventListener('touchstart', function (ev) {
    if (ev.touches.length !== 1) { touchStart = null; return; }
    var t = ev.touches[0];
    touchStart = { x: t.clientX, y: t.clientY, t: Date.now() };
  }, { passive: true });
  spStage.addEventListener('touchcancel', function () { touchStart = null; }, { passive: true });
  spStage.addEventListener('touchend', function (ev) {
    if (!touchStart) return;
    var t = ev.changedTouches[0];
    var dx = t.clientX - touchStart.x;
    var dy = t.clientY - touchStart.y;
    var dt = Date.now() - touchStart.t;
    touchStart = null;
    if (dt > 800) return;
    if (Math.abs(dy) < SWIPE_MIN || Math.abs(dy) < Math.abs(dx) * 1.3) return;
    if (dy < 0) next(); else prev();
  }, { passive: true });

  // 안드로이드 뒤로 가기 → 플레이어 닫기
  window.addEventListener('popstate', function () {
    if (state.open) hidePlayer();
  });

  /* ---------- 14. 화면 켜짐 유지 (지원 브라우저에서만) ---------- */

  function requestWakeLock() {
    try {
      if (navigator.wakeLock && navigator.wakeLock.request && document.visibilityState === 'visible') {
        navigator.wakeLock.request('screen').then(function (lock) { wakeLock = lock; }).catch(function () {});
      }
    } catch (e) {}
  }
  function releaseWakeLock() {
    try { if (wakeLock && wakeLock.release) wakeLock.release(); } catch (e) {}
    wakeLock = null;
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && state.open && !wakeLock) requestWakeLock();
  });

  /* ---------- 15. 초기화 ---------- */

  // 카드 위 "이어보기 (N화)" 표시 갱신
  Array.prototype.forEach.call(document.querySelectorAll('[data-shorts-open]'), function (btn) {
    if (!btn.getAttribute('data-label')) btn.setAttribute('data-label', '쇼츠 연속 보기');
  });
  updateCardLabels();

  // 다른 탭에서 진도가 바뀌면 동기화
  window.addEventListener('storage', function (ev) {
    if (ev.key === PROGRESS_KEY) {
      progress = loadJSON(PROGRESS_KEY, {});
      if (!progress || typeof progress !== 'object') progress = {};
      updateCardLabels();
      refreshGrid();
    } else if (ev.key === AUTONEXT_KEY) {
      autoNext = loadJSON(AUTONEXT_KEY, true) !== false;
      syncAutoUI();
    }
  });
})();
