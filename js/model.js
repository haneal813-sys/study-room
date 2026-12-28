'use strict';
/* 문제은행, 복습 간격, 통계 */
const AREA = { kor: '국어', eng: '영어', math: '수학', sci: '과학', soc: '사회·역사' };
const TERM = { '1': '1학기 과목', '1·2': '1학기 또는 2학기에 고르는 과목', '2': '2학기 과목', '-': '수능 대비 과목(1학년에 배운 내용)' };
const TRACK = { N: '교육과정 공통', S: '우리 학교 내신', C: '모의고사·수능' };
const DIFF = ['', '기초', '기본', '응용', '고난도'];
const VERI = { calc: '프로그램 검산', read: '내용 검토(1차)', teacher: '교사 확인', wait: '검증 전' };
const CAUSE = ['개념을 몰랐음', '문제를 잘못 읽음', '계산 실수', '공식·암기 부족', '시간 부족', '찍어서 틀림'];

const Bank = {
  base: [], q: new Map(), list: [], subs: [], units: [], U: {}, SB: {}, th: {}, pas: {}, figs: {}, fm: [], memo: [], words: [], meta: {},
  async load() {
    const get = async n => { const r = await fetch('data/' + n + '.json'); if (!r.ok) throw Error(n + ' ' + r.status); return r.json() };
    const [meta, qs, th, pas, figs, fm, memo, words, info, sets, stds] = await Promise.all(['meta', 'questions', 'theory', 'passages', 'figs', 'formulas', 'memo', 'words', 'sources', 'sets', 'stds'].map(get));
    Object.assign(Bank, { meta, base: qs, th, pas, figs, fm, memo, words0: words, subsAll: meta.subs, unitsAll: meta.units, info, sets, stds });
    meta.subs.forEach(s => Bank.SB[s.id] = s); meta.units.forEach((u, i) => { u.i = i; Bank.U[u.id] = u }); Bank.custom()
  },
  /* 관리자가 추가한 문제·단어를 합친다. 기본 문제는 건드리지 않는다 */
  custom() {
    Bank.q.clear(); for (const q of Bank.base) Bank.q.set(q.id, q);
    for (const k of S.keys('cq:')) { const q = S.get(k); if (q && Bank.U[q.u]) Bank.q.set(q.id, q) }
    /* 고른 과목만 화면과 추천에 쓴다. 끈 과목의 기록은 지우지 않는다 */
    const on = cfg().subs || {}; for (const s of Bank.subsAll || []) s.on = s.id in on ? !!on[s.id] : s.kind === 'base'; Bank.subs = (Bank.subsAll || []).filter(s => s.on); Bank.units = (Bank.unitsAll || []).filter(u => Bank.SB[u.sub].on);
    Bank.list = [...Bank.q.values()].filter(q => Bank.SB[Bank.sub(q)].on); Bank.words = (Bank.words0 || []).concat(S.keys('cw:').map(k => S.get(k)))
  },
  sub: q => q.u.split('-')[0], units_(s) { return Bank.unitsAll.filter(u => u.sub === s) },
  /* 조건에 맞는 문제 고르기. f: {sub, area, u, units, tr, d, t, k, ex, bs(만든 근거)} */
  pool(f = {}) {
    let r = Bank.list;
    if (f.ex) r = r.filter(q => Scope.has(f.ex, q)); if (f.sub) r = r.filter(q => Bank.sub(q) === f.sub); if (f.area) r = r.filter(q => Bank.SB[Bank.sub(q)].area === f.area); if (f.u) r = r.filter(q => q.u === f.u); if (f.units) r = r.filter(q => f.units.includes(q.u));
    if (f.std) r = r.filter(q => q.std === f.std); if (f.bs) r = r.filter(q => q.bs && f.bs.includes(q.bs)); if (f.tr) r = r.filter(q => q.tr.includes(f.tr)); if (f.d) r = r.filter(q => q.d === f.d); if (f.t) r = r.filter(q => q.t === f.t); if (f.auto) r = r.filter(q => q.k !== 'es'); return r
  },
  /* 안 푼 것 > 틀린 것 > 오래된 것 순으로 고른다 */
  pick(pool, n) { const w = q => { const r = Rec.of(q.id); return !r.n ? 0 : r.s >= 0 ? 1 : Rec.level(q.id) < 3 ? 2 : 3 }; return shuffle(pool).map(q => [w(q), q]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]).sort((a, b) => Bank.U[a.u].i - Bank.U[b.u].i || a.d - b.d) },
  similar(q) { return shuffle(Bank.list.filter(x => x.id !== q.id && x.u === q.u && x.k !== 'es')).sort((a, b) => (Math.abs(a.d - q.d) + (a.t !== q.t ? .5 : 0) + (Rec.of(a.id).n ? 1 : 0)) - (Math.abs(b.d - q.d) + (b.t !== q.t ? .5 : 0) + (Rec.of(b.id).n ? 1 : 0)))[0] }
};

/* 시험범위. 관리자가 정한 단원·자료만 출제한다 */
const Scope = {
  all: () => S.keys('ex:').map(k => S.get(k)).sort((a, b) => (a.date || '9').localeCompare(b.date || '9')),
  units(x) { const a = Bank.U[x.from], b = Bank.U[x.to]; return a && b ? Bank.unitsAll.filter(u => u.sub === x.sub && u.i >= a.i && u.i <= b.i).map(u => u.id) : [] },
  has(x, q) { if (Bank.sub(q) !== x.sub || !Scope.units(x).includes(q.u)) return false; if (q.mat) return (x.mats || []).includes(q.mat); return !x.only },
  next: () => Scope.all().filter(x => D.ok(x.date) && x.date >= D.today())
};

/* 문제별 기록 {n:푼횟수, c:맞은횟수, w:틀린횟수, s:복습단계(-1 없음), due:복습일, h:최근결과, t:마지막날, cd:맞힌날수, cl:마지막맞힌날, md:숙달일, f:즐겨찾기, why:원인, memo} */
const Rec = {
  of: id => S.get('q:' + id, { n: 0, c: 0, w: 0, s: -1 }),
  level(id) { const r = Rec.of(id); return !r.n ? 0 : r.md || (r.s < 0 && (r.cd || 0) >= 2) ? 3 : r.h && r.h[r.h.length - 1] === 1 ? 2 : 1 },
  answer(q, ok, sec) {
    const day = D.today(), iv = cfg().iv;
    if (!q.gen) {
      const r = Object.assign({}, Rec.of(q.id)); r.n = (r.n || 0) + 1; r.h = (r.h || []).concat(ok ? 1 : 0).slice(-8); r.t = day;
      if (ok) {
        r.c = (r.c || 0) + 1; if (r.cl !== day) { r.cd = (r.cd || 0) + 1; r.cl = day }
        if (r.s >= 0 && day >= r.due) { r.s++; if (r.s >= iv.length) { r.s = -1; r.md = day; delete r.due } else r.due = D.add(day, iv[r.s]) }
      } else { r.w = (r.w || 0) + 1; r.s = 0; r.cd = 0; r.due = D.add(day, iv[0]); r.wt = day; delete r.md }
      S.set('q:' + q.id, r)
    }
    Day.add({ n: 1, c: ok ? 1 : 0, s: sec || 0, sub: Bank.sub(q) })
  },
  patch(id, o) { S.set('q:' + id, Object.assign({}, Rec.of(id), o)) },
  due: () => S.keys('q:').filter(k => { const r = S.get(k); const q = Bank.q.get(k.slice(2)); return r.s >= 0 && r.due <= D.today() && q && Bank.SB[Bank.sub(q)].on }).map(k => k.slice(2)),
  wrong: () => S.keys('q:').filter(k => S.get(k).w > 0 && Bank.q.has(k.slice(2))).map(k => k.slice(2)),
  fav: () => S.keys('q:').filter(k => S.get(k).f && Bank.q.has(k.slice(2))).map(k => k.slice(2))
};
/* 하루 기록은 기기마다 따로 적어 여러 기기의 기록이 서로 덮어쓰지 않게 한다 */
const Day = {
  dev: (() => { let d; try { d = localStorage.getItem('sr_dev'); if (!d) localStorage.setItem('sr_dev', d = Math.random().toString(36).slice(2, 7)) } catch (e) { } return d || Math.random().toString(36).slice(2, 7) })(),
  add(o) { const k = 'd:' + D.today() + '_' + Day.dev, r = JSON.parse(JSON.stringify(S.get(k, { s: 0, n: 0, c: 0, b: {} }))); r.s += o.s || 0; r.n += o.n || 0; r.c += o.c || 0; if (o.sub && o.n) { const b = r.b[o.sub] = r.b[o.sub] || [0, 0]; b[0] += o.n; b[1] += o.c } S.set(k, r) },
  get(day) { const r = { s: 0, n: 0, c: 0 }; for (const k of S.keys('d:' + day)) { const x = S.get(k); r.s += x.s; r.n += x.n; r.c += x.c } return r },
  streak() { let n = 0, d = D.today(); if (!Day.get(d).n) d = D.add(d, -1); while (Day.get(d).n) { n++; d = D.add(d, -1) } return n }
};
const Learn = {
  read: u => (S.get('l:' + u) || {}).r || [], total: u => (Bank.th[u] || []).length,
  mark(u, i) { const v = S.get('l:' + u) || {}, r = v.r || []; if (!r.includes(i) || v.i !== i) S.set('l:' + u, { r: r.includes(i) ? r : r.concat(i), i, d: D.today() }) },
  next() { const ex = Scope.next()[0], us = ex && D.diff(D.today(), ex.date) < 35 ? Scope.units(ex) : [], order = us.concat(rotate(Bank.units.filter(u => ['math', 'sci'].includes(Bank.SB[u.sub].area))), Bank.units.map(u => u.id)); return order.find(u => Learn.read(u).length < Learn.total(u)) }
};
function rotate(us) { const by = {}; us.forEach(u => (by[u.sub] = by[u.sub] || []).push(u.id)); const ks = Object.keys(by), o = []; for (let i = 0; i < 12; i++) ks.forEach(k => by[k][i] && o.push(by[k][i])); return o }

const Stat = {
  /* 진도(푼 문제·읽은 개념), 정답률, 숙달을 따로 센다 */
  of(qs) { let t = 0, n = 0, c = 0, m = 0; for (const q of qs) { const r = Rec.of(q.id); if (r.n) { t++; n += r.n; c += r.c || 0 } if (Rec.level(q.id) === 3) m++ } return { all: qs.length, tried: t, n, c, master: m } },
  read(us) { let a = 0, b = 0; for (const u of us) { a += Learn.read(u).length; b += Learn.total(u) } return [a, b] },
  weak(min = 3) { return Bank.units.map(u => ({ u, s: Stat.of(Bank.pool({ u: u.id })) })).filter(x => x.s.n >= min).map(x => ({ ...x, r: x.s.c / x.s.n })).sort((a, b) => a.r - b.r) },
  summary() { const o = Stat.of(Bank.list), days = []; for (let i = 13; i >= 0; i--) { const d = D.add(D.today(), -i), x = Day.get(d); days.push([d, x.n, x.c, Math.round(x.s)]) } return { all: o, days, weak: Stat.weak().slice(0, 5).map(x => [x.u.sub, x.u.name, Math.round(x.r * 100)]), subs: Bank.subs.map(s => { const x = Stat.of(Bank.pool({ sub: s.id })); return [s.name, x.tried, x.all, x.n, x.c, x.master] }), exams: S.keys('e:').slice(-8).map(k => { const e = S.get(k); return [e.day, e.title, e.c, e.n] }) } }
};

/* 채점 */
const Mark = {
  norm: s => String(s == null ? '' : s).normalize('NFKC').replace(/[\s,$]/g, '').replace(/−/g, '-').toLowerCase(),
  num(s) { s = Mark.norm(s).replace(/\\[dt]?frac\{(-?[\d.]+)\}\{([\d.]+)\}/, '$1/$2'); const m = /^(-?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/.exec(s); return m ? m[1] / (m[2] || 1) : NaN },
  ok(q, a) { if (a == null || a === '') return false; if (q.k === 'mc') return +a === q.a; if (q.k === 'es') return a === 'ok'; const x = Mark.num(a), y = Mark.num(q.a); if (!isNaN(x) && !isNaN(y)) return Math.abs(x - y) < 1e-9 * Math.max(1, Math.abs(y)); return String(q.a).split('|').some(t => Mark.norm(t) === Mark.norm(a)) }
};
