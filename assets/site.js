/* 지음공간 공통 스크립트 */
(function () {
  'use strict';

  /* ---------- 방문 분석 (GA4 측정 ID를 넣으면 작동, 개인정보·문의 내용은 보내지 않음) ---------- */
  window.jiumTrack = function (name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {}
  };
  var track = window.jiumTrack;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('tel:') === 0) track('click_call');
    else if (h.indexOf('sms:') === 0) track('click_sms');
    else if (h.indexOf('instagram.com') > -1 || h.indexOf('ig.me') > -1) track('click_instagram');
    else if (a.dataset.cat) track('select_category', { category: a.dataset.cat });
  });

  /* ---------- 상단 메뉴: 내리면 배경 ---------- */
  var nav = document.getElementById('nav');
  var cue = document.querySelector('.scrollcue');
  function onScroll() {
    var y = window.scrollY || 0;
    if (nav) nav.classList.toggle('solid', y > 40);
    if (cue) cue.classList.toggle('gone', y > 60);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 첫 화면 사진 넘김 ---------- */
  var hero = document.getElementById('hero');
  if (hero) {
    var layers = hero.querySelectorAll('.layer');
    var tabs = hero.querySelectorAll('.tabs button');
    var now = document.getElementById('heroNow');
    var idx = 0, timer, shown = false;
    var show = function (n) {
      idx = n;
      layers.forEach(function (el, i) {
        el.style.opacity = i === n ? 1 : 0;
        el.style.zIndex = i === n ? 2 : 1;
        if (i === n) el.querySelectorAll('img[data-src]').forEach(function (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); });
      });
      tabs.forEach(function (b, i) { b.classList.toggle('on', i === n); b.setAttribute('aria-pressed', i === n); });
      if (now) now.textContent = String(n + 1).padStart(2, '0');
      var hp = document.getElementById('hplus');
      if (hp && shown) { hp.classList.remove('go'); void hp.offsetWidth; hp.classList.add('go'); }
      shown = true;
      var next = layers[(n + 1) % layers.length];
      if (next) next.querySelectorAll('img[data-src]').forEach(function (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); });
    };
    var start = function () { clearInterval(timer); timer = setInterval(function () { if (!document.hidden) show((idx + 1) % layers.length); }, 5200); };
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { show(i); start(); }); });
    var sx = null;
    hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) { show((idx + (dx < 0 ? 1 : layers.length - 1)) % layers.length); start(); }
    }, { passive: true });
    show(0); start();
  }

  /* ---------- 사진 크게 보기 (확대·넘김·스와이프·키보드·전체화면) ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-lb]'));
  if (items.length) {
    var lb = document.createElement('div');
    lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', '사진 크게 보기');
    lb.innerHTML = '<img alt=""><button class="x" aria-label="닫기">×</button><button class="fs" aria-label="전체 화면">⤢</button>' +
      '<button class="pv" aria-label="이전 사진">‹</button><button class="nx" aria-label="다음 사진">›</button><div class="cnt"></div>';
    document.body.appendChild(lb);
    var img = lb.querySelector('img'), cnt = lb.querySelector('.cnt'), cur = 0, last = null;
    var paint = function () {
      var it = items[cur];
      img.src = it.dataset.lb; img.alt = it.dataset.alt || '';
      cnt.textContent = (cur + 1) + ' / ' + items.length;
    };
    var open = function (i) { last = document.activeElement; cur = i; paint(); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.x').focus(); track('photo_zoom'); };
    var close = function () {
      lb.classList.remove('open'); document.body.style.overflow = '';
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
      if (last) last.focus();
    };
    var step = function (d) { cur = (cur + d + items.length) % items.length; paint(); };
    items.forEach(function (el, i) { el.addEventListener('click', function () { open(i); }); });
    lb.querySelector('.x').onclick = close;
    lb.querySelector('.pv').onclick = function () { step(-1); };
    lb.querySelector('.nx').onclick = function () { step(1); };
    lb.querySelector('.fs').onclick = function () {
      if (!document.fullscreenElement && lb.requestFullscreen) lb.requestFullscreen(); else if (document.exitFullscreen) document.exitFullscreen();
    };
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    });
    var tx = null;
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* ---------- 공사 전후 비교 ---------- */
  document.querySelectorAll('.ba input').forEach(function (r) {
    var box = r.closest('.ba');
    var set = function () { box.style.setProperty('--x', r.value + '%'); };
    r.addEventListener('input', set); set();
  });


  /* ---------- 목록: 평수·예산 필터 (예산은 공개 금액 범위가 겹치는 현장) ---------- */
  var plist = document.getElementById('plist');
  var sels = document.querySelectorAll('.subf select');
  if (plist && sels.length) {
    var apply = function () {
      var f = {}; sels.forEach(function (s) { if (s.value) f[s.dataset.f] = s.value.split('-').map(Number); });
      var shown = 0;
      plist.querySelectorAll('.pcard').forEach(function (c) {
        var ok = true;
        if (f.py) { var v = parseFloat(c.dataset.py); ok = ok && !isNaN(v) && v > f.py[0] - (f.py[0] ? 0 : 1) && v <= f.py[1]; }
        if (f.bd) { var lo = parseFloat(c.dataset.lo), hi = parseFloat(c.dataset.hi); ok = ok && !isNaN(lo) && lo < f.bd[1] && hi > f.bd[0]; }
        c.hidden = !ok; if (ok) shown++;
      });
      document.getElementById('noMatch').hidden = shown > 0;
      try {
        var q = new URLSearchParams(location.search);
        sels.forEach(function (s) { if (s.value) q.set(s.dataset.f, s.value); else q.delete(s.dataset.f); });
        history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
      } catch (e) {}
    };
    try { var q0 = new URLSearchParams(location.search); sels.forEach(function (s) { if (q0.get(s.dataset.f)) s.value = q0.get(s.dataset.f); }); } catch (e) {}
    sels.forEach(function (s) { s.addEventListener('change', function () { track('filter_' + s.dataset.f, { value: s.value }); apply(); }); });
    apply();
  }

  /* ---------- 상세 페이지 조회 기록 ---------- */
  var slug = document.body.dataset.project;
  if (slug) track('view_project', { project: slug });
  var page = document.body.dataset.page;
  if (page === 'process') track('view_process');
  if (page === 'contact') track('view_contact');

  /* ---------- 견적 문의 ---------- */
  var form = document.getElementById('quote');
  if (!form) return;
  var endpoint = form.dataset.endpoint || '';
  var statusEl = document.getElementById('formStatus');
  var btn = form.querySelector('button[type=submit]');
  var started = false, sending = false, openedAt = Date.now();
  var KEY = 'jiumQuoteDraft';

  // 이전 페이지에서 넘어온 현장 정보
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('type')) { var t = form.elements.type; for (var i = 0; i < t.options.length; i++) if (t.options[i].value === q.get('type')) t.selectedIndex = i; }
    if (q.get('ref')) {
      form.elements.ref.value = q.get('ref');
      var refs = JSON.parse(document.getElementById('refData').textContent || '{}');
      var r = refs[q.get('ref')], box = document.getElementById('refBox');
      if (r && box) {
        box.innerHTML = '<b>참고한 프로젝트</b>';
        var t = document.createElement('span'); t.textContent = r.name + ' · ' + r.meta + (r.price ? ' · 당시 공사 예산 ' + r.price : '');
        box.appendChild(t); box.hidden = false;
      }
    }
  } catch (e) {}

  // 작성 중 내용 임시 보관(이 기기 안에서만), 오류가 나도 입력이 남도록
  try {
    var saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (saved) Object.keys(saved).forEach(function (k) { var el = form.elements[k]; if (el && el.type !== 'file' && el.type !== 'checkbox' && !el.value) el.value = saved[k]; });
  } catch (e) {}
  form.addEventListener('input', function () {
    if (!started) { started = true; track('quote_start'); }
    try {
      var o = {};
      ['name', 'tel', 'type', 'region', 'size', 'budget', 'start', 'open', 'lease', 'msg', 'how', 'when'].forEach(function (k) { if (form.elements[k]) o[k] = form.elements[k].value; });
      sessionStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) {}
  });

  var setStatus = function (cls, html) { statusEl.className = 'status ' + cls; statusEl.innerHTML = html; };
  var fieldOk = function (name, ok) { var w = form.elements[name] && form.elements[name].closest('.f'); if (w) w.classList.toggle('bad', !ok); return ok; };

  var readFiles = function (input) {
    var files = Array.prototype.slice.call(input.files || []);
    if (files.length > 3) return Promise.reject('사진·도면은 3개까지 첨부할 수 있습니다.');
    for (var i = 0; i < files.length; i++) {
      if (files[i].size > 5 * 1024 * 1024) return Promise.reject('파일 하나당 5MB 이하로 첨부해 주세요.');
      if (!/^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/.test(files[i].type) && !/\.(jpe?g|png|webp|heic|pdf)$/i.test(files[i].name)) return Promise.reject('사진(JPG·PNG) 또는 PDF만 첨부할 수 있습니다.');
    }
    return Promise.all(files.map(function (f) {
      return new Promise(function (res, rej) {
        var r = new FileReader();
        r.onload = function () { res({ name: f.name, type: f.type || 'application/octet-stream', data: String(r.result).split(',')[1] }); };
        r.onerror = function () { rej('첨부 파일을 읽지 못했습니다.'); };
        r.readAsDataURL(f);
      });
    }));
  };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    var el = form.elements;
    var tel = el.tel.value.replace(/[^0-9]/g, '');
    var ok = [
      fieldOk('name', el.name.value.trim().length >= 2),
      fieldOk('tel', /^0\d{8,10}$/.test(tel)),
      fieldOk('type', !!el.type.value),
      fieldOk('region', el.region.value.trim().length >= 2)
    ].every(Boolean);
    var agree = el.agree.checked;
    document.getElementById('agreeErr').style.display = agree ? 'none' : 'block';
    if (!ok || !agree) {
      var first = form.querySelector('.f.bad input, .f.bad select') || el.agree;
      first.focus();
      setStatus('fail', '표시된 항목을 확인해 주세요.');
      return;
    }
    // 스팸 방지: 숨은 칸이 채워졌거나 너무 빨리 제출되면 무시
    if (el.website.value || Date.now() - openedAt < 2500) { setStatus('fail', '잠시 후 다시 시도해 주세요.'); return; }

    var data = {
      token: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random(),
      name: el.name.value.trim(), tel: el.tel.value.trim(), type: el.type.value, region: el.region.value.trim(),
      size: el.size.value.trim(), budget: el.budget.value, start: el.start.value.trim(), open: el.open.value.trim(),
      lease: el.lease.value, msg: el.msg.value.trim(), how: el.how.value, when: el.when.value.trim(),
      ref: el.ref.value, page: location.pathname, utm: location.search.indexOf('utm_') > -1 ? location.search : (sessionStorage.getItem('jiumUtm') || '')
    };

    if (!endpoint) {
      // 접수 서버가 아직 연결되지 않은 경우: 문자/메일 앱으로 넘김 (완료라고 표시하지 않음)
      var body = '[홈페이지 견적 문의]\n성함: ' + data.name + '\n연락처: ' + data.tel + '\n공간: ' + data.type + '\n지역: ' + data.region +
        (data.size ? '\n면적: ' + data.size : '') + (data.budget ? '\n예산: ' + data.budget : '') + (data.msg ? '\n\n' + data.msg : '');
      var mobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      setStatus('wait', (mobile ? '문자 앱' : '메일 프로그램') + '이 열립니다. 내용을 확인한 뒤 <b>전송 버튼을 눌러야</b> 접수됩니다.');
      location.href = mobile
        ? 'sms:01083341754' + (/iPhone|iPad|iPod/i.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent(body)
        : 'mailto:jiumid@naver.com?subject=' + encodeURIComponent('[홈페이지] 견적 문의') + '&body=' + encodeURIComponent(body);
      return;
    }

    sending = true; btn.disabled = true; btn.textContent = '보내는 중…';
    setStatus('wait', '문의를 보내고 있습니다. 창을 닫지 말아 주세요.');
    readFiles(el.files).then(function (files) {
      data.files = files;
      return fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) throw (res && res.error) || 'server';
      track('quote_submit_success');
      try { sessionStorage.removeItem(KEY); } catch (e) {}
      form.reset();
      setStatus('ok', '<b>문의가 접수되었습니다.</b><br>접수번호 ' + (res.id || '') + ' · 확인 후 남겨주신 연락처로 연락드립니다. 급하시면 02-2088-0195로 전화 주세요.');
      btn.textContent = '접수 완료';
    }).catch(function (err) {
      track('quote_submit_fail');
      sending = false; btn.disabled = false; btn.textContent = '견적 문의 보내기';
      var msg = typeof err === 'string' && err.length < 80 && err !== 'server' ? err : '문의가 전송되지 않았습니다.';
      setStatus('fail', msg + '<br>입력하신 내용은 그대로 남아 있습니다. 다시 시도하시거나 <a href="tel:0220880195" style="text-decoration:underline">02-2088-0195</a>로 연락 주세요.');
    });
  });
})();

/* ---------- 오른쪽 아래 12겹 형상 → 회사 소개 ---------- */
(function () {
  var nav = document.querySelector('nav .logo');
  var about = null;
  if (nav) about = nav.getAttribute('href').replace(/index\.html$|\/$/, function (m) { return m === '/' ? '/about' : 'about.html'; });
  var a = document.createElement('a');
  a.className = 'badge'; a.href = about || 'about.html';
  a.setAttribute('aria-label', '회사 소개 보기');
  var g = '', w = '';
  for (var i = 0; i < 12; i++) {
    var pl = '<polygon class="pl' + (i >= 9 ? ' gr' : '') + '" style="--i:' + i + '" points="60,80 92,96 60,112 28,96"/>';
    if (i >= 9) g += pl; else w += pl;
  }
  /* 회색 선은 배경색을 뒤집어 보여(어두운 사진 위엔 밝게, 밝은 바탕엔 어둡게), 초록 선은 그대로 */
  var ln = document.createElement('div');
  ln.className = 'badge badge-ln'; ln.setAttribute('aria-hidden', 'true');
  ln.innerHTML = '<svg viewBox="0 0 120 120">' + w + '</svg>';
  a.innerHTML = '<span class="blab">ABOUT US</span><svg viewBox="0 0 120 120" aria-hidden="true">' + g + '</svg>';
  document.body.appendChild(ln);
  document.body.appendChild(a);
  a.addEventListener('mouseenter', function () { ln.classList.add('hov'); });
  a.addEventListener('mouseleave', function () { ln.classList.remove('hov'); });
  document.documentElement.classList.add('has-badge');
  var hp = document.getElementById('hplus');
  if (hp) new MutationObserver(function () {
    if (hp.classList.contains('go')) { a.classList.remove('pop'); void a.offsetWidth; a.classList.add('pop'); }
  }).observe(hp, { attributes: true, attributeFilter: ['class'] });
})();

/* ---------- 마우스 커서 대신 + (PC) / 누른 자리에 + (폰) ---------- */
(function () {
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  var c = document.createElement('div');
  c.className = 'pcur'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<i></i><b></b>';
  document.body.appendChild(c);
  if (!fine) {
    document.addEventListener('pointerdown', function (e) {
      c.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      c.classList.remove('tap'); void c.offsetWidth; c.classList.add('tap');
    }, { passive: true });
    return;
  }
  document.documentElement.classList.add('pcur-on');
  var x = -100, y = -100, cx = -100, cy = -100, raf;
  var loop = function () {
    cx += (x - cx) * .32; cy += (y - cy) * .32;
    c.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
    raf = (Math.abs(x - cx) + Math.abs(y - cy) > .3) ? requestAnimationFrame(loop) : null;
  };
  document.addEventListener('mousemove', function (e) {
    x = e.clientX; y = e.clientY; c.classList.add('vis');
    var t = e.target.closest ? e.target : e.target.parentElement;
    c.classList.toggle('link', !!(t && t.closest('a,button,[role=button],label,.pcard,[data-lb]')));
    c.classList.toggle('text', !!(t && t.closest('input,textarea,select,[contenteditable]')));
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  document.addEventListener('mouseleave', function () { c.classList.remove('vis'); });
  document.addEventListener('mousedown', function () { c.classList.remove('down'); void c.offsetWidth; c.classList.add('down'); });
})();
