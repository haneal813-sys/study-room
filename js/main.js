'use strict';
/* 주소(#이름-값)에 맞는 화면을 그리고 누르기·입력을 연결한다 */
const NAV = [['home', '홈', 'home'], ['all', '전체 메뉴', 'menu'], ['exam', '시험 대비', 'pen'], ['wrong', '오답노트', 'loop'], ['stats', '성적', 'chart']];
V.exam = () => V[Course.id === 'csat' ? 'csat' : 'mid']();
const TAB = { exam: 'exam', home: 'home', today: 'home', play: 'home', mid: 'exam', fin: 'exam', mock: 'exam', csat: 'exam', full: 'exam', range: 'home', dday: 'exam', perf: 'exam', sit: 'exam', result: 'exam', wrong: 'wrong', fav: 'wrong', stats: 'stats' };
App.hash = () => { try { return decodeURIComponent(location.hash.slice(1)) || 'home' } catch (e) { return 'home' } };
App.parse = () => { const h = App.hash(), i = h.indexOf('-'), n = i < 0 ? h : h.slice(0, i); return own(V, n) ? [n, i < 0 ? undefined : h.slice(i + 1)] : ['home'] };
App.render = stay => {
  const r = App.r = App.parse(), m = $('#main'), y = scrollY; let h;
  try { h = V[r[0]](r[1]) } catch (e) { console.error(e); h = head('화면을 열지 못했습니다', '기록은 그대로 있습니다. 홈에서 다시 열어 주세요.', ['home', '홈']) }
  if (h === null) return; if (Listen.now) Listen.stop(); m.innerHTML = HOST.top(r[0]) + (S.trial ? '<p class="trial" role="status"><b>체험 모드</b> 문제를 풀어도 기록이 남지 않습니다. <button data-act="tryoff">끝내기</button></p>' : '') + h; m.className = 'v-' + r[0]; const wide = r[0] === 'home';
  document.body.classList.toggle('sitting', r[0] === 'sit'); document.body.classList.toggle('playing', r[0] === 'play'); m.classList.toggle('pad', !wide);
  $$('#nav a').forEach(a => a.dataset.t === (TAB[r[0]] || 'all') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const t = $('h1', m); App.title = t && r[0] !== 'home' ? t.textContent : ''; if (!HOST.acct()) document.title = (App.title ? App.title + ' · ' : '') + HOST.name;
  if (stay) scrollTo(0, y); else { scrollTo(0, 0); if (t && !App.first) t.focus({ preventScroll: true }) } App.first = false; watchLearn(); fit()
};
/* 넘치는 수식은 옆으로 밀어 볼 수 있게 표시한다 */
const fit = (r = $('#main')) => { if (!r) return; r.querySelectorAll('.katex-display,.scroll').forEach(e => { if (e.scrollWidth > e.clientWidth + 2) e.setAttribute('tabindex', '0') }); r.querySelectorAll('.katex').forEach(k => { const b = k.closest('p,li,dd,dt,td,summary,span:not([class])'); if (b && !k.parentElement.classList.contains('katex-display') && b.clientWidth && k.offsetWidth > b.clientWidth) { b.classList.add('ox'); b.setAttribute('tabindex', '0') } }) };
/* 개념을 끝까지 내려 보면 읽음으로 표시 */
let obs; function watchLearn() { if (obs) obs.disconnect(); if (App.r[0] !== 'learn' || !('IntersectionObserver' in window)) return; const t = {}; obs = new IntersectionObserver(es => es.forEach(e => { const i = +e.target.closest('.con').dataset.i; clearTimeout(t[i]); if (e.isIntersecting) t[i] = setTimeout(() => { if (App.r[0] === 'learn') { Learn.mark(App.r[1], i); const h = $(`.con[data-i="${i}"] h2`); if (h && !$('.okm', h)) h.insertAdjacentHTML('beforeend', ' <small class="okm">읽음</small>') } }, 2500) }), { rootMargin: '0px 0px -15% 0px' }); $$('.con').forEach(c => obs.observe(c.lastElementChild)) }
function applyUI() { const c = cfg(), r = document.documentElement; if (c.theme === 'auto') { if (App.th) { r.removeAttribute('data-theme'); App.th = 0 } } else { r.dataset.theme = c.theme; App.th = 1 } r.style.setProperty('--fs', c.font) }

document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const f = A[b.dataset.act]; if (!f) return; e.preventDefault(); f(b) });
document.addEventListener('submit', e => { if (e.target.method !== 'dialog') e.preventDefault() });
const patch = sel => { const t = document.createElement('template'); t.innerHTML = V[App.r[0]](App.r[1]); const n = $(sel, t.content), o = $(sel); if (n && o) o.replaceWith(n) };
const IN = {
  sa: v => { const s = S.get('ss'), a = Object.assign({}, s.a); a[s.ids[s.i]] = v; Play.up({ a }) }, esa: v => { const c = S.get('cur'), a = Object.assign({}, c.a); a[c.ids[c.i]] = v; Exam.up({ a }) },
  wq: v => { App.st.wq = v; patch('#wl') }, fq: v => { App.st.fq = v; patch('#fr') }
};
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.in; if (k && IN[k]) IN[k](e.target.value) });
document.addEventListener('keydown', e => { if (e.isComposing) return; if (e.key === 'Enter' && e.target.id === 'sa' && e.target.tagName === 'INPUT') { e.preventDefault(); if (App.r[0] === 'play') A.check(); else e.target.blur() } if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || $('#dlg').open) return; if (['play', 'sit'].includes(App.r[0]) && /^[1-5]$/.test(e.key)) { const b = $(`.ch [data-n="${e.key}"]`); if (b && !b.disabled) b.click() } if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.act === 'peek') { e.preventDefault(); A.peek(e.target) } });
const CH = {
  theme: v => { setCfg({ theme: v }); applyUI() }, font: v => { setCfg({ font: +v }); applyUI() }, goal: v => setCfg({ goal: Math.max(1, Math.min(200, +v || 10)) }),
  iv: (v, e) => { const l = v.split(/[,\s]+/).map(Number).filter(x => x >= 1 && x <= 365).map(Math.round); if (!l.length || l.some((x, i) => i && x <= l[i - 1])) { toast('작은 수부터 차례로 적어 주세요. 예: 1, 3, 7, 14, 30'); e.value = cfg().iv.join(', '); return } setCfg({ iv: l.slice(0, 10) }); toast('복습 간격을 바꿨습니다') },
  crs: (v, e) => { setCfg({ subs: Object.assign({}, cfg().subs, { [e.dataset.id]: e.checked ? 1 : 0 }) }); Bank.custom(); toast(`${Bank.SB[e.dataset.id].name} ${e.checked ? '켰습니다' : '껐습니다'}`) },
  tm: (v, e) => { const t = Object.assign({}, cfg().tm); if (v) t[e.dataset.id] = +v; else delete t[e.dataset.id]; setCfg({ tm: t }); Bank.custom(); toast(`${Bank.SB[e.dataset.id].name}: ${v ? v + '학기에 듣는 과목으로 정했습니다' : '예상 학기로 되돌렸습니다'}`); App.render(true) },
  share: (v, e) => { setCfg({ share: e.checked }); Sync.share(); toast(e.checked ? '공유를 시작합니다' : '공유를 멈추고 지웠습니다') },
  xsub: v => { const us = Bank.units_(v); for (const i of ['xa', 'xb']) $('#' + i).innerHTML = opt(us.map(u => [u.id, u.big + ' › ' + u.name]), i === 'xa' ? us[0].id : us[us.length - 1].id) },
  qk: v => { $('#qmc').hidden = v !== 'mc'; $('#qsa').hidden = v === 'mc' },
  ptodo: (v, e) => { const p = JSON.parse(JSON.stringify(S.get('pf:' + e.dataset.id))); p.todo[+e.dataset.i][1] = e.checked ? 1 : 0; S.set('pf:' + p.id, p) }
};
document.addEventListener('change', async e => { const k = e.target.dataset && e.target.dataset.ch; if (k && CH[k]) return CH[k](e.target.value, e.target); if (e.target.id === 'qi' && e.target.files[0]) { try { App.st.qimg = await loadImg(e.target.files[0]); $('#qip').innerHTML = `<img src="${App.st.qimg}" alt="고른 그림"><button type="button" class="btn ghost" data-act="qnoimg">그림 빼기</button>` } catch (x) { toast('그림을 읽지 못했습니다') } } });
/* 시험 결과에서 해설은 펼칠 때 그린다 */
document.addEventListener('toggle', e => { const d = e.target; if (d.classList && d.classList.contains('rv') && d.open && !d.dataset.done) { d.dataset.done = 1; const q = Bank.q.get(d.dataset.q), x = S.get('e:' + d.dataset.k); d.lastElementChild.innerHTML = body(q) + (q.k === 'mc' ? choices(q, x.a[q.id], true, 'x') : `<p>내 답: ${esc(x.a[q.id] || '없음')}</p>`) + solution(q, x.a[q.id]); fit() } }, true);
document.addEventListener('toggle', () => fit(), true);
addEventListener('hashchange', () => { const d = $('#dlg'); if (d.open) d.close('n'); App.render() });
document.addEventListener('visibilitychange', () => { if (!Sync.on) return; if (S.trial) return; if (document.hidden) Sync.flush(); else Sync.pull().catch(() => { }) });

/* 학습시간: 화면이 보이고 최근 2분 안에 만졌을 때만 센다 */
let last = Date.now(), lt = Date.now(); for (const v of ['pointerdown', 'keydown', 'scroll']) addEventListener(v, () => { last = Date.now() }, { passive: true, capture: true });
setInterval(() => { const n = Date.now(), d = Math.min(20, (n - lt) / 1000); lt = n; if (!document.hidden && n - last < 120000 && App.r && ['learn', 'play', 'sit', 'words', 'formulas', 'memo', 'result'].includes(App.r[0])) Day.add({ s: Math.round(d) }) }, 15000);
let day = D.today(); setInterval(() => { if (D.today() !== day) { day = D.today(); if (App.r && App.r[0] === 'home') App.render(true) } }, 30000);

$('#nav').innerHTML = NAV.map(([h, n, i]) => `<a href="#${h}" data-t="${h}">${icon(i)}<span>${n}</span></a>`).join('');
let booted = false; async function boot(d) {
  if (booted) return; booted = true; App.first = true; if (d && d.st) App.st = d.st;
  try { await Promise.all([S.open(), Bank.load()]) } catch (e) { console.error(e); $('#main').innerHTML = none('학습자료를 불러오지 못했습니다', '인터넷 연결을 확인한 뒤 다시 열어 주세요.'); return }
  Bank.custom(); applyUI(); App.render(); document.documentElement.classList.add('ready'); HOST.begin(); Sync.start()
}
HOST.start(boot);
