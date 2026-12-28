'use strict';
/* 설치, 오프라인 저장, 새 버전 알림, 백업 알림 (학생용 웹사이트) */
const Pwa = {
  UA: navigator.userAgent, app: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, off: false, ev: null, reg: null, wait: null, go: false,
  get kakao() { return /KAKAOTALK/i.test(Pwa.UA) }, get inapp() { return Pwa.kakao || /NAVER\(|Instagram|FBAN|FBAV|Line\/|; wv\)/.test(Pwa.UA) },
  get and() { return /Android/i.test(Pwa.UA) }, get sam() { return /SamsungBrowser/.test(Pwa.UA) },
  mem(k, v) { try { if (v === undefined) return localStorage.getItem('sr_' + k); localStorage.setItem('sr_' + k, v) } catch (e) { return null } },
  bar: (t, b, tone) => `<div class="tip ${tone || ''}" role="status"><p>${t}</p>${b ? `<div>${b}</div>` : ''}</div>`,
  btn: (a, t) => `<button type="button" data-act="${a}">${t}</button>`,
  /* 화면 위 안내는 한 번에 하나만. 시험을 보거나 문제를 푸는 동안에는 띄우지 않는다 */
  top(v) {
    if (v === 'sit' || v === 'play' || v === 'install') return '';
    if (Pwa.inapp) return Pwa.bar(`<b>${Pwa.kakao ? '카카오톡' : '다른 앱'} 안에서 열려 있어요.</b> 여기서 푼 기록은 나중에 사라질 수 있습니다. ${IOS ? 'Safari' : '인터넷 앱'}로 열어 주세요.`, (Pwa.kakao ? Pwa.btn('pwaout', IOS ? 'Safari로 열기' : '인터넷 앱으로 열기') : '') + '<a href="#install">방법 보기</a>', 'out');
    if (v !== 'home') return '';
    if (Pwa.wait) return Pwa.bar('<b>새 버전이 준비됐어요.</b> 학습기록은 그대로 남습니다.', Pwa.btn('pwaup', '지금 바꾸기'));
    if (!Pwa.app && !Pwa.later('ins', 3)) return Pwa.bar(IOS ? '<b>먼저 홈 화면에 추가해 주세요.</b> 아이폰은 Safari에서 푼 기록이 홈 화면 앱으로 옮겨지지 않습니다.' : '<b>홈 화면에 추가하면 앱처럼 쓸 수 있어요.</b> 인터넷이 없어도 열립니다.', (Pwa.ev ? Pwa.btn('pwains', '설치하기') : '<a href="#install">방법 보기</a>') + Pwa.btn('pwalater', '나중에'));
    const n = S.keys('q:').length, last = cfg().bk, first = S.keys('d:')[0], base = last || (first ? first.slice(2, 12) : ''); if (n >= 30 && D.ok(base) && D.diff(base, D.today()) >= 30 && !Pwa.later('bk', 7)) return Pwa.bar(`<b>${last ? '백업한 지 한 달이 지났어요.' : '아직 백업한 적이 없어요.'}</b> 휴대전화를 바꾸거나 잃어버려도 기록을 되찾을 수 있게 파일로 저장해 두세요.`, '<a href="#backup">백업하기</a>' + Pwa.btn('pwabk', '나중에'));
    return ''
  },
  later: (k, d) => { const t = +Pwa.mem('no_' + k) || 0; return Date.now() - t < d * 864e5 },
  extra: () => `<h2>앱 정보</h2><p>버전 ${esc(Bank.meta.ver.app)} · 문제은행 ${esc(Bank.meta.ver.bank)} · ${Bank.base.length.toLocaleString('ko-KR')}문제</p><p class="sub">새 버전은 인터넷에 연결되면 자동으로 받아 둡니다. 앱을 완전히 닫았다가 열면 바뀌고, 학습기록은 그대로 남습니다.</p><div class="row"><button class="btn ghost" data-act="pwachk">새 버전 확인</button>${Pwa.app ? '' : '<a class="btn ghost" href="#install">앱으로 설치하기</a>'}</div>`,
  async start() {
    const v = Bank.meta.ver.app + '/' + Bank.meta.ver.bank, old = Pwa.mem('ver'); Pwa.mem('ver', v); if (old && old !== v) setTimeout(() => toast(`새 버전으로 바뀌었어요. 이제 ${Bank.base.length.toLocaleString('ko-KR')}문제입니다. 기록은 그대로예요.`), 900);
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (Pwa.go) location.reload() });
    try {
      const r = Pwa.reg = await navigator.serviceWorker.register('sw.js'); const seen = w => { if (!w) return; const f = () => { if (w.state === 'installed' && r.active && r.active !== w) { Pwa.wait = w; if (App.r && App.r[0] === 'home') App.render(true) } }; w.addEventListener('statechange', f); f() };
      seen(r.waiting); r.addEventListener('updatefound', () => seen(r.installing)); await navigator.serviceWorker.ready; Pwa.off = true; if (App.r && App.r[0] === 'check') App.render(true)
    } catch (e) { }
  },
  check() { return Pwa.reg ? Pwa.reg.update().catch(() => { }) : Promise.resolve() }
};
addEventListener('beforeinstallprompt', e => { e.preventDefault(); Pwa.ev = e; if (App.r && /^(home|install)$/.test(App.r[0])) App.render(true) });
addEventListener('appinstalled', () => { Pwa.ev = null; Pwa.mem('no_ins', Date.now() + 864e7); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); if (App.r) App.render(true) });
let pwaT = 0; document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - pwaT > 36e5) { pwaT = Date.now(); Pwa.check() } });

A.pwaout = () => { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href.split('#')[0]) };
A.pwalater = () => { Pwa.mem('no_ins', Date.now()); App.render(true) };
A.pwabk = () => { Pwa.mem('no_bk', Date.now()); App.render(true) };
A.pwaup = () => { if (Pwa.wait) { Pwa.go = true; Pwa.wait.postMessage('go') } };
A.pwains = async () => { const e = Pwa.ev; if (!e) return go('install'); Pwa.ev = null; e.prompt(); const r = await e.userChoice.catch(() => ({})); if (r.outcome !== 'accepted') Pwa.mem('no_ins', Date.now()); App.render(true) };
A.pwachk = async b => { b.disabled = true; if (!navigator.onLine) toast('인터넷에 연결한 뒤 다시 눌러 주세요'); else { await Pwa.check(); await new Promise(r => setTimeout(r, 1500)); if (Pwa.wait) { if (await ask('새 버전이 있어요', '지금 바꿀까요? 학습기록은 그대로 남습니다.', '지금 바꾸기')) return A.pwaup() } else toast(Pwa.reg && Pwa.reg.installing ? '새 버전을 받고 있어요. 잠시 뒤 다시 눌러 주세요' : '지금이 가장 새 버전이에요') } b.disabled = false };

V.install = () => {
  const ip = `<section class="ins"><h2>아이폰</h2><ol class="steps"><li><b>Safari</b>로 이 주소를 엽니다. 카카오톡 안에서 열렸다면 화면 아래나 오른쪽의 단추에서 「Safari로 열기」를 고릅니다.</li><li>화면 아래의 <b>공유 단추</b>(네모에서 위로 나가는 화살표)를 누릅니다. 보이지 않으면 <b>⋯</b> 단추를 먼저 누릅니다.</li><li>목록을 올려 <b>「홈 화면에 추가」</b>를 누릅니다. 「웹 앱으로 열기」가 보이면 켜 둡니다.</li><li>오른쪽 위의 <b>「추가」</b>를 누릅니다.</li><li>이제부터는 <b>홈 화면의 아이콘으로만</b> 엽니다. Safari와 홈 화면 앱은 기록이 서로 따로입니다.</li></ol></section>`;
  const ga = `<section class="ins"><h2>갤럭시</h2>${Pwa.ev ? '<div class="row"><button class="btn" data-act="pwains">지금 설치하기</button></div>' : ''}<ol class="steps"><li><b>Chrome</b>이나 <b>삼성 인터넷</b>으로 이 주소를 엽니다. 카카오톡 안에서 열렸다면 오른쪽 위 <b>⋮</b>에서 「다른 브라우저로 열기」를 고릅니다.</li><li>Chrome: 오른쪽 위 <b>⋮</b> → <b>「홈 화면에 추가」</b> → 「설치」</li><li>삼성 인터넷: 아래쪽 <b>≡</b> 또는 <b>⋮</b> → <b>「현재 페이지 추가」</b> → 「홈 화면」. 주소창의 설치 단추(아래 화살표)를 눌러도 됩니다.</li><li>홈 화면에 생긴 아이콘으로 엽니다.</li></ol></section>`;
  return head('앱으로 설치하기', Pwa.app ? '지금 설치한 앱으로 열려 있습니다. 더 할 일이 없어요.' : '앱 스토어 없이 무료로 홈 화면에 추가합니다.', ['all', '전체 메뉴']) + (Pwa.kakao ? `<div class="row"><button class="btn" data-act="pwaout">${IOS ? 'Safari로 열기' : '인터넷 앱으로 열기'}</button></div>` : '') + (IOS || !Pwa.and ? ip + ga : ga + ip) + '<h2>설치한 다음</h2><ol class="steps"><li>인터넷에 연결된 상태로 한 번 엽니다. 문제와 그림이 휴대전화에 저장되어, 그다음부터는 인터넷이 없어도 열립니다.</li><li><a href="#check">접속과 저장 점검</a>을 눌러 「오프라인 학습: 준비됨」인지 봅니다.</li><li>한 달에 한 번 <a href="#backup">백업</a>해 둡니다. 앱을 지우거나 브라우저의 사이트 데이터를 지우면 기록도 함께 지워집니다.</li></ol>'
};
