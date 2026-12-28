'use strict';
/* 학습 기록 저장소 (건축설비기사 합격노트의 저장 방식을 고쳐 씀)
   모든 값은 {v:값, t:수정시각}. 같은 항목은 나중에 고친 쪽이 이긴다. 지운 항목은 v:null 로 남긴다.
   q:문제기록  l:개념읽음  d:하루기록(기기별)  e:시험결과  cur:풀던시험  ss:풀던문제  w:단어  set:설정  pf:수행평가
   ex:시험범위  cq:추가문제  cw:추가단어  cm:자료목록  -> 관리자가 쓰면 모두에게 보이는 공용 자료 */
const S = {
  m: new Map(), db: null, mode: 'memory', KEY: /^(q|l|d|e|cur|ss|w|set|pf|ex|cq|cw|cm)(:[\w가-힣.-]{1,60})?$/, SHARED: /^(ex|cq|cw|cm):/,
  /* 기록은 계정마다 다른 저장소에 둔다. 같은 기기에서 계정을 바꾸거나 로그인하지 않고 열어도 서로 섞이지 않는다.
     기본 저장소의 '@acct' 에 {own:기본 저장소의 주인, last:마지막에 연 사람} 을 적는다. 주인이 legacy 이면 v1.0 기록으로, 처음 로그인한 계정이 물려받는다. */
  ns: '', acct: null, fresh: false, trial: false,
  pre: () => S.ns ? 'sr@' + S.ns + ':' : 'sr:', hot: k => 'sr_hot_' + (S.ns ? S.ns + '_' : '') + k,
  hash(id) { let h = 5381; for (const c of String(id)) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return 'a' + h.toString(36) + String(id).length.toString(36) },
  conn: ns => new Promise((ok, no) => { const r = indexedDB.open('study-room' + (ns ? '-' + ns : ''), 1); r.onupgradeneeded = () => r.result.createObjectStore('kv', { keyPath: 'k' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(Error('blocked')); setTimeout(() => no(Error('timeout')), 6000) }),
  async load(ns) {
    S.ns = ns; S.m = new Map(); let acct = null;
    try {
      if (S.mode === 'local') throw 0; const db = ns === '' && S.main ? S.main : await S.conn(ns); if (ns === '') S.main = db;
      const all = await new Promise((ok, no) => { const r = db.transaction('kv').objectStore('kv').getAll(); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) });
      for (const e of all) if (e.k === '@acct') acct = e.v; else if (e.k[0] !== '@') S.m.set(e.k, { v: e.v, t: e.t }); if (S.db && S.db !== S.main && S.db !== db) S.db.close(); S.db = db; S.mode = 'idb'; db.onversionchange = () => db.close();
      if (navigator.storage && navigator.storage.persist && !HOST.acct()) navigator.storage.persist().catch(() => { })
    } catch (e) {
      S.db = null; const p = S.pre();
      try { localStorage.setItem('sr_t', '1'); localStorage.removeItem('sr_t'); S.mode = 'local'; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(p) && k[p.length] !== '@') try { S.m.set(k.slice(p.length), JSON.parse(localStorage.getItem(k))) } catch (x) { } } if (ns === '') acct = JSON.parse(localStorage.getItem('sr_acct') || 'null') } catch (x) { S.mode = 'memory' }
    }
    for (const k of ['cur', 'ss']) try { const h = JSON.parse(localStorage.getItem(S.hot(k))); if (h && (!S.m.has(k) || S.m.get(k).t < h.t)) S.m.set(k, h) } catch (e) { }
    try { if (S.bc) S.bc.close(); S.bc = new BroadcastChannel('study-room' + ns); S.bc.onmessage = ev => { const { k, v, t } = ev.data || {}; if (!S.trial && S.KEY.test(k) && (!S.m.has(k) || S.m.get(k).t < t)) { S.m.set(k, { v, t }); if (S.SHARED.test(k)) Bank.custom() } } } catch (e) { }
    return acct
  },
  async open() {
    const a = await S.load(''); if (!HOST.acct()) return;
    S.fresh = !a && !S.m.size; S.acct = a || { own: S.m.size ? 'legacy' : 'guest', last: '' };
    if (S.acct.last && S.acct.last !== S.acct.own) await S.load(S.acct.last)
  },
  /* 누가 열었는지 알게 되면(계정 이름표 또는 guest) 그 사람의 저장소로 바꾼다. 바뀌었으면 true */
  async use(who) {
    const a = S.acct; if (!a) return false;
    if (who !== 'guest' && (a.own === 'legacy' || (S.fresh && a.own === 'guest'))) a.own = who; S.fresh = false; a.last = who;
    try { if (S.main) S.main.transaction('kv', 'readwrite').objectStore('kv').put({ k: '@acct', v: a, t: Date.now() }); else if (S.mode === 'local') localStorage.setItem('sr_acct', JSON.stringify(a)) } catch (e) { }
    const ns = who === a.own ? '' : who; if (ns === S.ns) return false; await S.load(ns); return true
  },
  /* 점검용 표시를 남기고, 전에 남긴 표시가 있으면 돌려준다. 앱을 닫았다 열어도 기록이 남는 기기인지 확인하는 데 쓴다 */
  async mark() {
    const t = Date.now(); if (S.mode === 'memory') throw Error('memory');
    if (S.mode === 'local') { const k = S.pre() + '@chk', prev = +localStorage.getItem(k) || 0; localStorage.setItem(k, t); if (+localStorage.getItem(k) !== t) throw Error('read'); return { prev } }
    const rq = f => new Promise((ok, no) => { const r = f(S.db.transaction('kv', 'readwrite').objectStore('kv')); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) }), old = await rq(s => s.get('@chk')); await rq(s => s.put({ k: '@chk', v: t, t })); const now = await rq(s => s.get('@chk')); if (!now || now.v !== t) throw Error('read'); return { prev: old ? old.v : 0 }
  },
  /* 체험 모드: 화면에서만 움직이고 아무것도 저장하거나 보내지 않는다. 보호자가 학생 기기에서 살펴볼 때 쓴다 */
  tryOn() { if (S.trial) return; S.keep = S.m; S.m = new Map([...S.m].filter(([k]) => S.SHARED.test(k) || k === 'set')); S.trial = true; Bank.custom() },
  tryOff() { if (!S.trial) return; S.m = S.keep; S.keep = null; S.trial = false; Bank.custom() },
  get(k, d) { const e = S.m.get(k); return e && e.v != null ? e.v : d },
  keys(p) { const o = []; for (const [k, e] of S.m) if (e.v != null && k.startsWith(p)) o.push(k); return o.sort() },
  put(k, v, t) {
    S.m.set(k, { v, t }); if (S.trial) return;
    /* 풀던 시험·문제는 바로 저장되는 곳에도 적어, 답을 고른 직후 창을 닫아도 남게 한다 */
    if (k === 'cur' || k === 'ss') try { localStorage.setItem(S.hot(k), JSON.stringify({ v, t })) } catch (e) { }
    if (S.mode === 'idb') { try { const tx = S.db.transaction('kv', 'readwrite'); tx.objectStore('kv').put({ k, v, t }); tx.onabort = tx.onerror = () => S.fail(); if (tx.commit) tx.commit() } catch (e) { S.fail() } }
    else if (S.mode === 'local') { try { localStorage.setItem(S.pre() + k, JSON.stringify({ v, t })) } catch (e) { S.fail() } }
  },
  set(k, v) { const p = S.m.get(k), t = Math.max(Date.now(), p ? p.t + 1 : 0); S.put(k, v, t); if (S.trial) { if (S.SHARED.test(k)) Bank.custom(); return } if (S.bc) try { S.bc.postMessage({ k, v, t }) } catch (e) { } Sync.touch(k); if (S.SHARED.test(k)) Bank.custom() },
  del(k) { if (S.m.has(k)) S.set(k, null) },
  fail() { if (!S.warned) { S.warned = 1; toast('기록을 저장하지 못했습니다. 저장 공간을 확인하고 백업해 주세요.') } },
  merge(list) { if (S.trial) return 0; let n = 0, c = false; for (const e of list) { const o = S.m.get(e.k); if (!o || o.t < e.t) { S.put(e.k, e.v, e.t); n++; if (S.SHARED.test(e.k)) c = true } } if (c) Bank.custom(); return n },
  dump() { return [...S.m].filter(([, e]) => e.v != null).map(([k, e]) => ({ k, v: e.v, t: e.t })) }
};

const cfg = () => Object.assign({ theme: 'auto', font: 1, iv: [1, 3, 7, 14, 30], goal: 10, share: false, school: '', subs: {}, co: 'g2', fl: {}, tm: {} }, S.get('set', {}));
const setCfg = o => S.set('set', Object.assign({}, S.get('set', {}), o));
