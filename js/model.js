'use strict';
/* 문제은행, 복습 간격, 통계 */
const AREA = { kor: '국어', eng: '영어', math: '수학', sci: '과학', soc: '사회·역사' };
const TRACK = { S: '우리 학교 내신' };
const DIFF = ['', '기초', '기본', '응용', '고난도'];
/* 수능 학습 단계. 수능 범위(co 의 csat)와 수능형 여부(tr 의 C)는 다른 값이다 */
const STAGE = ['', '기초 개념', '기본', '응용', '실전', '고난도'], STAGE_D = ['', '용어와 공식을 바로 쓰는 문제', '개념 하나를 상황에 맞게 쓰는 문제', '개념을 둘 넘게 엮어 푸는 문제', '실제 시험 문항을 분석해 만든 수능형 문제', '실제 시험의 변별 문항과 견주어 정한 문제'];
const VERI = { calc: '프로그램 검산', read: '내용 검토(1차)', teacher: '교사 확인', wait: '검증 전' };
const CAUSE = ['개념을 몰랐음', '문제를 잘못 읽음', '계산 실수', '공식·암기 부족', '시간 부족', '찍어서 틀림'];

/* 학습과정. 문제마다 적힌 co(쓸 수 있는 과정)에 지금 과정이 있어야만 나온다. 모든 화면은 여기서 거른 Bank.list 만 쓴다 */
const COURSE = {
  g1: { n: '고1 기초 및 취약단원 복습', s: '고1 복습', g: 1, d: '1학년 때 배운 과목' },
  g2: { n: '고2 내신 대비', s: '고2 내신', g: 2, d: '2027년 중간·기말고사' },
  g3: { n: '고3 내신 대비', s: '고3 내신', g: 3, d: '2028년 중간·기말고사' },
  csat: { n: '2029학년도 수능 대비', s: '수능', g: 0, d: '2028년 11월 16일 시험' }
};
const USE = { n: '일반 내신', s: '우리 학교 맞춤', c: '수능 대비', b: '내신·수능 공통', k: '기초·복습' }, KIND = { mc: '객관식', sa: '단답형', es: '서술형' }, BY = { ref: '기출유형 기반', self: 'AI 자체 제작' }, HALF = { m: '중간고사', f: '기말고사' };
const Course = {
  get id() { const c = cfg().co; return own(COURSE, c) ? c : 'g2' },
  /* 세부 범위. 빈 목록은 '전체'라는 뜻이다. 과정마다 따로 기억한다 */
  f(c = Course.id) { return Object.assign({ sem: [], half: [], ex: [], subs: [], units: [], d: [], k: [], by: [], us: [], sg: [], cf: [] }, (cfg().fl || {})[c], c === 'csat' ? { d: [] } : { sg: [], cf: [] }) },
  set(o, c = Course.id) { setCfg({ fl: Object.assign({}, cfg().fl, { [c]: Object.assign(Course.f(c), o) }) }); Bank.custom() },
  go(c, f) { setCfg(Object.assign({ co: own(COURSE, c) ? c : 'g2' }, f ? { fl: Object.assign({}, cfg().fl, { [c]: f }) } : {})); Bank.custom() },
  /* 학기를 고르지 않았으면 날짜로 정한다. 고2는 2027년 7월까지, 고3은 2028년 7월까지 1학기 */
  sems(c = Course.id) { if (c === 'csat') return [1, 2]; const s = Course.f(c).sem; return s.length ? s : c === 'g1' ? [1, 2] : [D.today() < (c === 'g2' ? '2027-08-01' : '2028-08-01') ? 1 : 2] },
  /* 단원을 배우는 학기. 1·2학기 가운데 고르는 과목은 학생이 정한 학기를 쓰고, 정하지 않았으면 예상 학기를 쓴다 */
  semOf(u) { const s = Bank.SB[u.sub]; return u.sem || (cfg().tm || {})[s.id] || s.ex },
  /* 과정에 속한 과목. 수능 과정은 수강 여부와 관계없이 출제범위 과목을 모두 둔다 */
  sub(s, c = Course.id) { return c === 'csat' ? s.csat : 'g' + s.g === c && s.on },
  /* 문제가 갈 수 있는 과정. 직접 추가한 문제와 새로 만든 유사문제는 과목으로 정한다 */
  of(q) { if (q.co) return q.co; const s = Bank.SB[Bank.sub(q)]; return s ? ['g' + s.g].concat(s.csat ? ['csat'] : []) : [] },
  /* 수능 학습 단계. 만든 유사문제와 직접 넣은 문제는 난이도로 정한다 */
  stage: q => q.sg || [0, 1, 2, 3, 5][q.d], isC: q => (q.tr || []).includes('C'),
  may(q, c = Course.id) { const s = q && Bank.SB[Bank.sub(q)]; return !!s && Course.of(q).includes(c) && Course.sub(s, c) },
  /* 등록한 시험범위가 있으면 예상 범위 대신 그 단원을 쓴다 */
  half(u, h) { const x = Scope.all().filter(x => x.sub === u.sub && (h === 'm' ? /중간/ : /기말/).test(x.name)); return x.length ? x.some(y => Scope.units(y).includes(u.id)) : u.hf === '-' || u.hf === h },
  unit(u, c = Course.id, f = Course.f(c)) {
    const s = Bank.SB[u.sub]; if (!Course.sub(s, c)) return false; if (c !== 'csat' && !Course.sems(c).includes(Course.semOf(u))) return false;
    if (f.subs.length && !f.subs.includes(u.sub)) return false; const us = f.units.filter(x => x.startsWith(u.sub + '-')); if (us.length && !us.includes(u.id)) return false;
    if (c !== 'csat' && f.half.length === 1 && !Course.half(u, f.half[0])) return false; const ex = c === 'csat' ? [] : Scope.all().filter(x => f.ex.includes(x.id)); return !ex.length || ex.some(x => Scope.units(x).includes(u.id))
  },
  by: q => q.src === 'self' || q.gen ? 'self' : 'ref',
  /* 문제 분류. 직접 넣은 문제와 새로 만든 유사문제는 난이도와 과정으로 정한다 */
  us: q => q.us || (q.d === 1 ? 'k' : 'n'),
  /* 지금 범위에서 낼 수 있는 문제인가. 만든 유사문제도 똑같이 거른다 */
  has(q, f = Course.f()) { return Course.may(q) && Bank.US.has(q.u) && (!f.d.length || f.d.includes(q.d)) && (!f.sg.length || f.sg.includes(Course.stage(q))) && (f.cf.length !== 1 || Course.isC(q) === (f.cf[0] === 'y')) && (!f.k.length || f.k.includes(q.k)) && (!f.by.length || f.by.includes(Course.by(q))) && (!f.us.length || f.us.includes(Course.us(q))) && (!(f.ex.length && q.mat) || Scope.all().some(x => f.ex.includes(x.id) && Scope.has(x, q))) },
  any: (c = Course.id) => { const f = Course.f(c); return ['half', 'ex', 'subs', 'units', 'd', 'k', 'by', 'sg', 'cf'].some(k => f[k].length) },
  /* 화면에 쓰는 범위 이름 */
  label(c = Course.id) {
    const f = Course.f(c), l = c === 'csat' ? [] : [Course.sems(c).slice().sort().map(x => x + '학기').join('·')]; if (f.half.length === 1) l.push(HALF[f.half[0]]); const ex = Scope.all().filter(x => f.ex.includes(x.id)); if (ex.length) l.push(ex.length > 1 ? `등록한 시험 ${ex.length}개` : ex[0].name);
    l.push(f.subs.length ? f.subs.length > 2 ? `${Bank.SB[f.subs[0]].name} 외 ${f.subs.length - 1}과목` : f.subs.map(s => Bank.SB[s].name).join('·') : '전체 과목'); if (f.units.length) l.push(`단원 ${f.units.length}개`); if (f.d.length) l.push(f.d.slice().sort().map(d => DIFF[d]).join('·')); if (f.sg.length) l.push(f.sg.slice().sort().map(x => STAGE[x]).join('·') + ' 단계'); if (f.cf.length === 1) l.push(f.cf[0] === 'y' ? '수능형만' : '수능형 아닌 것만'); if (f.k.length) l.push(f.k.map(k => KIND[k]).join('·')); if (f.us.length) l.push(f.us.map(k => USE[k]).join('·')); if (f.by.length === 1) l.push(BY[f.by[0]]); return l.join(' · ')
  }
};
/* 문제가 모자랄 때의 안내. 다른 학년이나 범위 밖 문제로 채우지 않는다 */
const lack = (want, have) => want && have < want ? `요청한 ${want}문제 가운데 이 범위에는 ${have}문제가 있어요(${want - have}문제 부족). 다른 학년이나 범위 밖 문제는 섞지 않았어요.` : '';

const Bank = {
  base: [], q: new Map(), list: [], S: new Set(), US: new Set(), subs: [], units: [], U: {}, SB: {}, th: {}, pas: {}, figs: {}, fm: [], memo: [], words: [], meta: {},
  async load() {
    const get = async n => { const r = await fetch('data/' + n + '.json'); if (!r.ok) throw Error(n + ' ' + r.status); return r.json() };
    const [meta, qs, th, pas, figs, fm, memo, words, info, sets, stds, cov] = await Promise.all(['meta', 'questions', 'theory', 'passages', 'figs', 'formulas', 'memo', 'words', 'sources', 'sets', 'stds', 'coverage'].map(get));
    Object.assign(Bank, { meta, base: qs, th, pas, figs, fm, memo, words0: words, subsAll: meta.subs, unitsAll: meta.units, info, sets, stds, cov });
    meta.subs.forEach(s => Bank.SB[s.id] = s); meta.units.forEach((u, i) => { u.i = i; Bank.U[u.id] = u }); Bank.custom()
  },
  /* 관리자가 추가한 문제·단어를 합친다. 기본 문제는 건드리지 않는다 */
  custom() {
    Bank.q.clear(); for (const q of Bank.base) Bank.q.set(q.id, q);
    for (const k of S.keys('cq:')) { const q = S.get(k); if (q && Bank.U[q.u]) Bank.q.set(q.id, q) }
    /* 끈 과목은 화면과 추천에서 빠진다. 기록은 지우지 않는다 */
    const c = Course.id, on = cfg().subs || {}, own_ = new Set(S.keys('cq:').map(k => S.get(k)).filter(Boolean).map(q => String(q.u).split('-')[0]));
    /* 신청했는지 확인하지 못한 과목은 꺼 둔 채로 따로 보여 주고, 학생이 켜야 추천과 시험에 들어간다. 수능 범위 과목은 수능 과정에서 언제나 나온다 */
    for (const s of Bank.subsAll || []) { s.un = /수강 미확정/.test(s.st) && !(s.id in on); s.on = s.id in on ? !!on[s.id] : !s.un; s.has = !!s.q || own_.has(s.id) }
    Bank.US = new Set((Bank.unitsAll || []).filter(u => Course.unit(u, c)).map(u => u.id)); Bank.units = (Bank.unitsAll || []).filter(u => Bank.SB[u.sub].has && Bank.US.has(u.id)); const f = Course.f(c), us = new Set(Bank.units.map(u => u.sub)); Bank.subs = (Bank.subsAll || []).filter(s => us.has(s.id));
    Bank.plan = (Bank.subsAll || []).filter(s => (Course.sub(s, c) || s.un && 'g' + s.g === c) && !s.has); Bank.wait = c === 'csat' ? [] : (Bank.subsAll || []).filter(s => s.has && s.un && 'g' + s.g === c && Course.sems(c).includes(s.ex));
    Bank.list = [...Bank.q.values()].filter(q => Course.has(q, f)); Bank.S = new Set(Bank.list.map(q => q.id));
    Bank.words = Bank.subs.some(s => s.area === 'eng') ? (Bank.words0 || []).concat(S.keys('cw:').map(k => S.get(k))) : []
  },
  /* 마지막 문: 문제풀이와 시험을 시작하는 모든 길이 여기를 지난다 */
  ok: q => !!q && (q.gen ? Course.has(q) : Bank.S.has(q.id)),
  /* 과정별 전체 문제(세부 범위와 관계없이). 진도 비교에 쓴다 */
  all: c => [...Bank.q.values()].filter(q => Course.may(q, c)),
  sub: q => q.u.split('-')[0], units_(s) { return Bank.unitsAll.filter(u => u.sub === s) },
  /* 조건에 맞는 문제 고르기. f: {sub, area, u, units, tr, d, t, k, ex, bs(만든 근거)} */
  pool(f = {}) {
    let r = Bank.list;
    if (f.ex) r = r.filter(q => Scope.has(f.ex, q)); if (f.sub) r = r.filter(q => Bank.sub(q) === f.sub); if (f.area) r = r.filter(q => Bank.SB[Bank.sub(q)].area === f.area); if (f.u) r = r.filter(q => q.u === f.u); if (f.units) r = r.filter(q => f.units.includes(q.u));
    if (f.std) r = r.filter(q => q.std === f.std); if (f.bs) r = r.filter(q => q.bs && f.bs.includes(q.bs)); if (f.tr) r = r.filter(q => q.tr.includes(f.tr)); if (f.d) r = r.filter(q => q.d === f.d); if (f.sg) r = r.filter(q => Course.stage(q) === f.sg); if (f.t) r = r.filter(q => q.t === f.t); if (f.auto) r = r.filter(q => q.k !== 'es'); return r
  },
  /* 안 푼 것 > 틀린 것 > 오래된 것 순으로 고른다 */
  pick(pool, n) { const w = q => { const r = Rec.of(q.id); return !r.n ? 0 : r.s >= 0 ? 1 : Rec.level(q.id) < 3 ? 2 : 3 }; return shuffle(pool).map(q => [w(q), q]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]).sort((a, b) => Bank.U[a.u].i - Bank.U[b.u].i || a.d - b.d) },
  similar(q) { return shuffle(Bank.list.filter(x => x.id !== q.id && x.u === q.u && x.k !== 'es')).sort((a, b) => (Math.abs(a.d - q.d) + (a.t !== q.t ? .5 : 0) + (Rec.of(a.id).n ? 1 : 0)) - (Math.abs(b.d - q.d) + (b.t !== q.t ? .5 : 0) + (Rec.of(b.id).n ? 1 : 0)))[0] }
};

/* 시험범위. 관리자가 정한 단원·자료만 출제한다 */
const Scope = {
  /* all: 지금 과정의 시험만, raw: 등록한 시험 모두 */
  all: () => Course.id === 'csat' ? [] : Scope.raw().filter(x => Bank.SB[x.sub] && 'g' + Bank.SB[x.sub].g === Course.id),
  raw: () => S.keys('ex:').map(k => S.get(k)).sort((a, b) => (a.date || '9').localeCompare(b.date || '9')),
  units(x) { const a = Bank.U[x.from], b = Bank.U[x.to]; return a && b ? Bank.unitsAll.filter(u => u.sub === x.sub && u.i >= a.i && u.i <= b.i).map(u => u.id) : [] },
  has(x, q) { if (Bank.sub(q) !== x.sub || !Scope.units(x).includes(q.u)) return false; if (q.mat) return (x.mats || []).includes(q.mat); return !x.only },
  next: () => Scope.all().filter(x => D.ok(x.date) && x.date >= D.today()),
  near: () => Scope.next().filter(x => D.diff(D.today(), x.date) < 35)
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
  /* 복습·오답·즐겨찾기도 지금 범위의 문제만 낸다. 나머지는 지우지 않고 out 으로 어디에 있는지 알려 준다 */
  ids: f => S.keys('q:').filter(k => Bank.q.has(k.slice(2)) && f(S.get(k))).map(k => k.slice(2)), isDue: r => r.s >= 0 && r.due <= D.today(), isWrong: r => r.w > 0, isFav: r => !!r.f,
  due: () => Rec.ids(Rec.isDue).filter(i => Bank.S.has(i)), wrong: () => Rec.ids(Rec.isWrong).filter(i => Bank.S.has(i)), fav: () => Rec.ids(Rec.isFav).filter(i => Bank.S.has(i)),
  out(f) { const l = Rec.ids(f).filter(i => !Bank.S.has(i)).map(i => Bank.q.get(i)), o = {}; let same = 0, off = 0, held = 0; for (const q of l) if (Course.may(q)) same++; else { const c = Object.keys(COURSE).find(c => Course.may(q, c)); if (c) o[c] = (o[c] || 0) + 1; else if (Course.of(q).length) off++; else held++ } return { same, o, off, held } }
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
  next() { const ok = new Set(Bank.units.map(u => u.id)), us = Scope.near().flatMap(x => Scope.units(x)).filter(u => ok.has(u)), order = us.concat(rotate(Bank.units.filter(u => ['math', 'sci'].includes(Bank.SB[u.sub].area))), Bank.units.map(u => u.id)); return order.find(u => Learn.read(u).length < Learn.total(u)) }
};
function rotate(us) { const by = {}; us.forEach(u => (by[u.sub] = by[u.sub] || []).push(u.id)); const ks = Object.keys(by), o = []; for (let i = 0; i < 12; i++) ks.forEach(k => by[k][i] && o.push(by[k][i])); return o }

const Stat = {
  /* 진도(푼 문제·읽은 개념), 정답률, 숙달을 따로 센다 */
  of(qs) { let t = 0, n = 0, c = 0, m = 0; for (const q of qs) { const r = Rec.of(q.id); if (r.n) { t++; n += r.n; c += r.c || 0 } if (Rec.level(q.id) === 3) m++ } return { all: qs.length, tried: t, n, c, master: m } },
  read(us) { let a = 0, b = 0; for (const u of us) { a += Learn.read(u).length; b += Learn.total(u) } return [a, b] },
  weak(min = 3) { return Bank.units.map(u => ({ u, s: Stat.of(Bank.pool({ u: u.id })) })).filter(x => x.s.n >= min).map(x => ({ ...x, r: x.s.c / x.s.n })).sort((a, b) => a.r - b.r) },
  /* 과정마다 따로 센 진도. 한 문제가 두 과정에 쓰이면 풀이 기록을 함께 쓴다 */
  course(c) { const l = Bank.all(c), o = Stat.of(l), by = {}; for (const q of l) (by[q.u] = by[q.u] || []).push(q); const weak = Object.keys(by).map(u => ({ u: Bank.U[u], s: Stat.of(by[u]) })).filter(x => x.s.n >= 3 && x.s.c / x.s.n < .8).sort((a, b) => a.s.c / a.s.n - b.s.c / b.s.n); return { ...o, weak } },
  summary() { const live = [...Bank.q.values()].filter(q => !q.co || q.co.length), o = Stat.of(live), days = []; for (let i = 13; i >= 0; i--) { const d = D.add(D.today(), -i), x = Day.get(d); days.push([d, x.n, x.c, Math.round(x.s)]) } const cs = Object.keys(COURSE).map(c => [c, Stat.course(c)]), wk = [...new Map(cs.flatMap(([, x]) => x.weak).map(x => [x.u.id, x])).values()].sort((a, b) => a.s.c / a.s.n - b.s.c / b.s.n); return { all: o, days, course: Course.id, courses: cs.map(([c, x]) => [COURSE[c].s, x.tried, x.all, x.n, x.c, x.master]), weak: wk.slice(0, 5).map(x => [x.u.sub, x.u.name, Math.round(x.s.c / x.s.n * 100)]), subs: Bank.subsAll.filter(s => s.has && s.on).map(s => { const x = Stat.of(live.filter(q => Bank.sub(q) === s.id)); return [s.name, x.tried, x.all, x.n, x.c, x.master] }), exams: S.keys('e:').slice(-8).map(k => { const e = S.get(k); return [e.day, e.title, e.c, e.n] }) } }
};

/* 채점 */
const Mark = {
  norm: s => String(s == null ? '' : s).normalize('NFKC').replace(/[\s,$]/g, '').replace(/−/g, '-').toLowerCase(),
  num(s) { s = Mark.norm(s).replace(/\\[dt]?frac\{(-?[\d.]+)\}\{([\d.]+)\}/, '$1/$2'); const m = /^(-?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/.exec(s); return m ? m[1] / (m[2] || 1) : NaN },
  ok(q, a) { if (a == null || a === '') return false; if (q.k === 'mc') return +a === q.a; if (q.k === 'es') return a === 'ok'; const x = Mark.num(a), y = Mark.num(q.a); if (!isNaN(x) && !isNaN(y)) return Math.abs(x - y) < 1e-9 * Math.max(1, Math.abs(y)); return String(q.a).split('|').some(t => Mark.norm(t) === Mark.norm(a)) }
};
