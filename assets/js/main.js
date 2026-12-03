'use strict';
/* AURA SEOUL · site behaviour (ko / en / ja)
   - Strings for each language live in TEXT below. Edit them there.
   - Booking form: sent with Netlify Forms when the site is hosted on Netlify.
     On any other host the request fails and the guest is asked to call instead —
     the page never claims a booking was received unless the server accepted it. */

const root = document.querySelector('.aura-content');
const LANG = (root && root.getAttribute('lang')) || 'ko';
const PHONE = '+82 10-4037-5989';

const TEXT = {
  ko: {
    dateOne: '희망 날짜', dateStart: '시작일 (DAY 1)', pickStart: '시작일 선택',
    week: ['일','월','화','수','목','금','토'],
    fmt: (d, w) => `${d.getMonth() + 1}/${d.getDate()}(${w})`,
    needAgree: '개인정보 수집·이용에 동의해 주세요.',
    needFields: '이름, 연락처, 희망 날짜를 확인해 주세요.',
    sending: '보내는 중…',
    done3: s => `3DAY · ${s} 일정으로 접수되었습니다. 담당자가 곧 확인 연락을 드릴게요.`,
    failed: `지금은 온라인 접수를 보낼 수 없습니다. 전화(${PHONE})로 예약해 주세요.`,
    pause: '슬라이드 자동 전환 멈추기', play: '슬라이드 자동 전환 시작'
  },
  en: {
    dateOne: 'Preferred date', dateStart: 'Start date (Day 1)', pickStart: 'Choose a start date',
    week: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
    fmt: (d, w) => `${w}, ${d.toLocaleString('en-US', { month: 'short' })} ${d.getDate()}`,
    needAgree: 'Please agree to the collection and use of your details.',
    needFields: 'Please check your name, phone number and preferred date.',
    sending: 'Sending…',
    done3: s => `Your three-day request (${s}) has been received. Our team will call soon to confirm.`,
    failed: `We couldn’t send your request online right now. Please call us at ${PHONE} to book.`,
    pause: 'Pause slideshow', play: 'Play slideshow'
  },
  ja: {
    dateOne: 'ご希望日', dateStart: '開始日（DAY 1）', pickStart: '開始日を選択',
    week: ['日','月','火','水','木','金','土'],
    fmt: (d, w) => `${d.getMonth() + 1}/${d.getDate()}(${w})`,
    needAgree: '個人情報の収集・利用に同意してください。',
    needFields: 'お名前・電話番号・ご希望日をご確認ください。',
    sending: '送信中…',
    done3: s => `3日間コース（${s}）のご予約リクエストを受け付けました。スタッフから確認のご連絡を差し上げます。`,
    failed: `ただいまオンラインで送信できません。お電話（${PHONE}）でご予約ください。`,
    pause: 'スライドショーを一時停止', play: 'スライドショーを再生'
  }
};
const T = TEXT[LANG] || TEXT.ko;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Header state + floating buttons ---------- */
const header = $('#header'), floatPc = $('#floatPc'), floatM = $('.float-cta');
function onScroll() {
  const y = window.scrollY;
  header && header.classList.toggle('scrolled', y > 40);
  floatPc && floatPc.classList.toggle('show', y > window.innerHeight * 0.6);
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Hide floating buttons while the booking form is on screen so they never cover it.
const reserve = $('#reserve');
if (reserve && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => {
    const v = e.isIntersecting ? 'hidden' : '';
    if (floatPc) floatPc.style.visibility = v;
    if (floatM) floatM.style.visibility = v;
  }, { threshold: 0.15 }).observe(reserve);
}

/* ---------- Reveal on scroll ---------- */
if (reduceMotion || !('IntersectionObserver' in window)) $$('.reveal').forEach(el => el.classList.add('in'));
else {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));
}

/* ---------- Intro banner: portrait slide ↔ first-visit slide ---------- */
const banner = $('.intro-banner');
if (banner) {
  const slides = [$('#portrait', banner), $('#experience', banner)];
  const dots = $$('.banner-controls button[aria-controls]', banner);
  const toggle = $('.rotation-toggle', banner);
  let index = 0, timer = null, paused = reduceMotion;
  function show(i) {
    index = i;
    banner.classList.toggle('show-experience', i === 1);
    banner.classList.toggle('copy-visible', i === 0);
    slides.forEach((s, n) => { if (!s) return; if (n === i) s.removeAttribute('inert'); else s.setAttribute('inert', ''); });
    dots.forEach((d, n) => d.setAttribute('aria-pressed', String(n === i)));
  }
  function start() { stop(); if (!paused) timer = setInterval(() => show(index ? 0 : 1), 6000); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  function setPaused(p) {
    paused = p;
    if (toggle) { toggle.classList.toggle('is-paused', p); toggle.setAttribute('aria-label', p ? T.play : T.pause); }
    p ? stop() : start();
  }
  dots.forEach((d, n) => d.addEventListener('click', () => { show(n); start(); }));
  toggle && toggle.addEventListener('click', () => setPaused(!paused));
  // Pause while keyboard focus is inside the banner so content doesn't move under the user.
  banner.addEventListener('focusin', stop);
  banner.addEventListener('focusout', () => { if (!banner.contains(document.activeElement)) start(); });
  show(0); setPaused(paused);
}

/* ---------- Class buttons pre-select the class in the form ---------- */
$$('[data-program]').forEach(b => b.addEventListener('click', () => {
  const r = $(`input[name=program][value="${b.dataset.program}"]`);
  if (r) { r.checked = true; updateDates(); }
}));

/* ---------- Dates (3-day class = start date + next two days) ---------- */
const dateInput = $('#date'), datesBox = $('#dates'), dateLabel = $('#dateLabel');
const seoulToday = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
if (dateInput) dateInput.min = seoulToday;
const is3 = () => { const p = $('#p2'); return !!(p && p.checked); };
const fmt = d => T.fmt(d, T.week[d.getDay()]);
function threeDays() {
  if (!dateInput || !dateInput.value) return null;
  const [y, m, d] = dateInput.value.split('-').map(Number);
  return [0, 1, 2].map(i => new Date(y, m - 1, d + i));
}
function updateDates() {
  if (!dateInput) return;
  if (dateLabel) dateLabel.textContent = is3() ? T.dateStart : T.dateOne;
  datesBox && datesBox.classList.toggle('show', is3());
  const ds = threeDays();
  ['d1', 'd2', 'd3'].forEach((id, i) => { const el = document.getElementById(id); if (el) el.textContent = ds ? fmt(ds[i]) : T.pickStart; });
}
$$('input[name=program]').forEach(r => r.addEventListener('change', updateDates));
dateInput && dateInput.addEventListener('change', updateDates);
updateDates();

/* ---------- Phone: auto-hyphen for Korean mobile numbers only ---------- */
const phone = $('#phone');
phone && phone.addEventListener('input', () => {
  if (!/^0/.test(phone.value)) return;
  const v = phone.value.replace(/\D/g, '').slice(0, 11);
  phone.value = v.length < 4 ? v : v.length < 8 ? v.replace(/(\d{3})(\d+)/, '$1-$2') : v.replace(/(\d{3})(\d{3,4})(\d{4})/, '$1-$2-$3');
});

/* ---------- Booking form ---------- */
const form = $('#reserveForm');
if (form) {
  const status = document.createElement('p');
  status.className = 'form-status'; status.setAttribute('role', 'alert');
  status.style.cssText = 'margin-top:12px;font-size:14px;color:#c0563b';
  form.appendChild(status);

  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.textContent = '';
    const f = form.elements;
    let ok = true;
    [f.namedItem('name'), f.namedItem('phone'), f.namedItem('date')].forEach(i => { const bad = !i.value.trim(); i.style.borderColor = bad ? '#c0563b' : ''; if (bad) ok = false; });
    if (f.namedItem('phone').value.replace(/\D/g, '').length < 9) { f.namedItem('phone').style.borderColor = '#c0563b'; ok = false; }
    if (!f.namedItem('agree').checked) { status.textContent = T.needAgree; return; }
    if (!ok) { status.textContent = T.needFields; return; }

    const ds = threeDays();
    const schedule = is3() && ds ? ds.map(fmt).join(' · ') : (ds ? fmt(ds[0]) : '');
    const sf = $('#scheduleField'); if (sf) sf.value = schedule;

    const btn = form.querySelector('[type=submit]'); const label = btn.textContent;
    btn.disabled = true; btn.textContent = T.sending;
    try {
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() });
      if (!res.ok) throw new Error(res.status);
      if (is3() && ds) $('#doneText').textContent = T.done3(schedule);
      form.style.display = 'none';
      $('#formDone').style.display = 'block';
    } catch (err) {
      status.textContent = T.failed;
    } finally {
      btn.disabled = false; btn.textContent = label;
    }
  });
}

/* ---------- Before & After sliders: drag, swipe, click ---------- */
$$('.ba-slider').forEach(sl => {
  const range = $('.ba-range', sl), tl = $('.ba-tag.l', sl), tr = $('.ba-tag.r', sl);
  const set = v => {
    sl.classList.add('touched'); v = Math.max(0, Math.min(100, v));
    sl.style.setProperty('--pos', v + '%'); range.value = v;
    if (tl) tl.style.opacity = v < 24 ? 0 : 1; if (tr) tr.style.opacity = v > 76 ? 0 : 1;
  };
  const fromX = x => { const r = sl.getBoundingClientRect(); set((x - r.left) / r.width * 100); };
  let drag = false, sx = 0, sy = 0, decided = false, horiz = false;
  sl.addEventListener('pointerdown', e => { drag = true; decided = e.pointerType === 'mouse'; horiz = decided; sx = e.clientX; sy = e.clientY; if (horiz) { sl.setPointerCapture(e.pointerId); fromX(e.clientX); } });
  sl.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!decided) { const dx = Math.abs(e.clientX - sx), dy = Math.abs(e.clientY - sy); if (dx < 6 && dy < 6) return; decided = true; horiz = dx > dy; if (horiz) sl.setPointerCapture(e.pointerId); else { drag = false; return; } }
    if (horiz) { e.preventDefault(); fromX(e.clientX); }
  });
  const end = () => { drag = false; };
  sl.addEventListener('pointerup', end); sl.addEventListener('pointercancel', end);
  sl.addEventListener('click', e => { if (!decided || !horiz) fromX(e.clientX); });
  range.addEventListener('input', () => set(+range.value)); // keyboard ← →
});

/* ---------- Route video (YouTube embed): tap a step to jump; highlight the current step ---------- */
const rv = $('#routeVideo'), rsteps = $$('#routeSteps li');
if (rv && rsteps.length) {
  let player = null;
  const highlight = () => {
    if (!player || !player.getCurrentTime) return;
    const t = player.getCurrentTime();
    let cur = 0; rsteps.forEach((li, i) => { if (t >= parseFloat(li.dataset.t)) cur = i; });
    rsteps.forEach((li, i) => li.classList.toggle('on', i === cur));
  };
  window.onYouTubeIframeAPIReady = () => {
    player = new YT.Player(rv, { events: { onReady: () => setInterval(highlight, 500) } });
  };
  const api = document.createElement('script');
  api.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(api);
  rsteps.forEach(li => {
    li.tabIndex = 0; li.setAttribute('role', 'button');
    const go = () => {
      if (!player || !player.seekTo) return;
      player.seekTo(parseFloat(li.dataset.t), true); player.playVideo();
    };
    li.addEventListener('click', go);
    li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
}
