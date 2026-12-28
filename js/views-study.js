'use strict';
/* 화면: 홈, 과목, 개념 학습, 문제풀이 */
const V = {}, A = {}, App = { st: {}, soft() { const s = $('#sv'); if (s) s.innerHTML = saveState() }, swap() { Bank.custom(); applyUI(); if (App.r) App.render() }, remote() { Bank.custom(); applyUI(); if (App.r && !$('#dlg').open && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) App.render(true) } };
const go = h => { if (location.hash === '#' + h) App.render(); else location.hash = h };
const head = (t, sub, back) => `<header class="top">${back ? `<a class="back" href="#${back[0]}" aria-label="${esc(back[1])}로 돌아가기">${icon('left')}<span>${esc(back[1])}</span></a>` : ''}<h1 tabindex="-1">${esc(t)}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</header>`;
const bar = (p, c) => `<span class="bar ${c || ''}" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></span>`;
const none = (t, sub, btn) => `<div class="none"><p><b>${esc(t)}</b></p><p>${sub || ''}</p>${btn || ''}</div>`;
const saveState = () => { if (S.trial) return '체험 모드: 저장하지 않음'; const w = { idb: '이 기기에 자동 저장', local: '이 기기에 자동 저장', memory: '저장할 수 없는 브라우저입니다. 창을 닫으면 기록이 사라집니다' }[S.mode]; return w + ({ ok: ' · 내 계정과 동기화됨', wait: ' · 계정 연결 중', err: ' · 동기화가 안 되어 이 기기에만 저장 중', off: '' }[Sync.state]) };
const link = (h, i, t, s, n) => `<a class="mi" href="#${h}">${icon(i)}<span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${n ? `<em>${n}</em>` : ''}</a>`;
const CSAT = { date: '2028-11-16', name: '2029학년도 수능' };

/* ---------- 홈 ---------- */
V.home = () => {
  const due = Rec.due(), ex = Scope.next()[0], td = Day.get(D.today()), g = cfg().goal, ln = Learn.next(), w = Words.due().length;
  const tgt = ex ? [ex.date, ex.name + ' ' + Bank.SB[ex.sub].name] : [CSAT.date, CSAT.name], cur = S.get('cur'), ss = S.get('ss');
  const row = (h, ok, t, s) => `<li><a href="#${h}" class="${ok ? 'did' : ''}"><span class="ck">${ok ? icon('ok') : ''}</span><span><b>${t}</b><small>${s}</small></span>${icon('right')}</a></li>`;
  const tile = a => { const o = Stat.of(Bank.pool({ area: a })), rd = Stat.read(Bank.units.filter(u => Bank.SB[u.sub].area === a).map(u => u.id)); return `<a class="tile ${a}" href="#area-${a}"><b>${AREA[a]}</b><span>${Bank.subs.filter(s => s.area === a).map(s => s.name).join(' · ')}</span><small>개념 ${rd[0]}/${rd[1]} · 문제 ${o.tried}/${o.all}</small>${bar(pct(o.tried + rd[0], o.all + rd[1]))}</a>` };
  return `<section class="hero"><div class="in"><div class="hh"><h1 tabindex="-1">${HOST.name}</h1><a class="tear" href="#dday" aria-label="${esc(tgt[1])} ${D.dday(tgt[0])}"><i></i><small>${esc(tgt[1])}</small><b>${D.dday(tgt[0])}</b><small>${D.ko(tgt[0])}</small></a></div>
  <h2 id="t">오늘의 학습 <small>${D.ko(D.today())}</small></h2><ul class="plan">
  ${cur ? row('sit', false, '풀던 시험 이어서 보기', esc(cur.title)) : ''}${ss && ss.i < ss.ids.length && ss.ids.length > 1 && Object.keys(ss.a || {}).length ? row('play', false, '풀던 문제 이어서 풀기', `${esc(ss.title)} · ${ss.i + 1}/${ss.ids.length}`) : ''}
  ${row('today-review', !due.length, due.length ? `복습 ${due.length}문제` : '오늘 복습할 문제가 없어요', due.length ? '틀렸던 문제가 다시 돌아온 날이에요' : '틀린 문제는 다음 날부터 다시 나와요')}
  ${ln ? row('learn-' + ln, false, `개념 읽기: ${esc(Bank.U[ln].name)}`, `${Bank.SB[Bank.U[ln].sub].name} · 약 ${Math.max(3, Learn.total(ln) * 3)}분`) : ''}
  ${row('today-new', td.n >= g, `문제 풀기 ${Math.min(td.n, g)}/${g}`, ex ? `${esc(ex.name)} 시험범위에서 골라 드려요` : '아직 안 푼 문제부터 골라 드려요')}
  ${row('words-card', !w, w ? `영단어 ${Math.min(w, 10)}개` : '오늘 외울 단어를 마쳤어요', '뜻을 가리고 떠올려 보기')}</ul></div></section>
  <div class="in"><h2>과목</h2><div class="tiles">${Object.keys(AREA).filter(a => Bank.subs.some(s => s.area === a)).map(tile).join('')}</div>
  <h2>시험 준비</h2><div class="mis">${link('mid', 'pen', '중간고사 대비', '설정한 시험범위만 출제')}${link('fin', 'pen', '기말고사 대비', '설정한 시험범위만 출제')}${link('mock', 'clock', '전국 모의고사', '학력평가 형식 연습')}${link('csat', 'cup', '수능 대비', '2029학년도 범위')}${link('perf', 'hand', '수행평가 대비', '보고서·발표·논술')}${link('dday', 'cal', '시험일까지', '시험 일정 한눈에')}</div>
  <h2>복습과 암기</h2><div class="mis">${link('wrong', 'loop', '오답노트', '원인별·단원별 다시 풀기', due.length || '')}${link('fav', 'star', '즐겨찾기', '따로 모은 문제')}${link('words', 'abc', '영어 단어장', Bank.words.length + '개')}${link('formulas', 'fx', '수학·과학 공식집', Bank.fm.length + '개')}${link('memo', 'memo', '핵심 암기노트', Bank.memo.length + '개')}${link('stats', 'chart', '진도와 성적', '정답률·취약단원')}</div>
  <h2>관리</h2><div class="mis">${own(V, 'manage') ? link('manage', 'box', '자료 및 문제 관리', '시험범위·문제 추가·백업') : link('scopes', 'cal', '시험범위 설정', '학교 시험에 맞춰 문제 고르기')}${link('settings', 'gear', '설정', '글자 크기·화면·복습 주기')}</div>
  <p class="foot"><span id="sv">${saveState()}</span><br>앱 ${esc(Bank.meta.ver.app)} · 문제은행 ${esc(Bank.meta.ver.bank)} · <a href="#help">이용방법</a> · <a href="#sources">문제 출처와 검증</a></p></div>`
};
V.today = a => { const ids = a === 'review' ? shuffle(Rec.due()) : Bank.pick(newPool(), cfg().goal).map(q => q.id); if (!ids.length) return head('오늘의 학습', '', ['home', '홈']) + none(a === 'review' ? '오늘 복습할 문제가 없어요' : '풀 문제가 없어요', '다른 과목이나 단원을 골라 보세요.', '<a class="btn" href="#home">홈으로</a>'); Play.start(ids, a === 'review' ? '오늘의 복습' : '오늘의 문제', 'home', true); return null };
const newPool = () => { const ex = Scope.next()[0]; if (ex && D.diff(D.today(), ex.date) < 35) { const p = Bank.pool({ ex }); if (p.length >= 5) return p } const seen = new Set(Bank.units.filter(u => Learn.read(u.id).length).map(u => u.id)), p = Bank.list.filter(q => q.k !== 'es' && (seen.has(q.u) || q.d <= 2) && !Rec.of(q.id).n); return p.length >= 5 ? p : Bank.list.filter(q => q.k !== 'es') };

/* ---------- 과목 ---------- */
const byTerm = (l, f) => Object.keys(TERM).map(t => { const x = l.filter(s => (s.term || '1') === t); return x.length ? `<h2>${TERM[t]}</h2>${x.map(f).join('')}` : '' }).join('');
V.area = a => own(AREA, a) ? head(AREA[a], '', ['home', '홈']) + byTerm(Bank.subs.filter(s => s.area === a), s => { const o = Stat.of(Bank.pool({ sub: s.id })); return `<a class="subrow ${a}" href="#sub-${s.id}"><b>${s.name}</b><span>${esc(s.st)} · ${esc(s.note)}</span><small>문제 ${o.tried}/${o.all} · 정답률 ${o.n ? pct(o.c, o.n) + '%' : '기록 없음'} · 숙달 ${o.master}</small>${bar(pct(o.tried, o.all))}</a>` }) + `<div class="row"><a class="btn ghost" href="#courses">내 수강과목 고르기</a></div>` + (a === 'sci' ? '<p class="note">2학년 2학기 선택과목인 역학과 에너지, 물질과 에너지, 세포와 물질대사는 실제로 신청한 과목을 「내 수강과목 고르기」에서 켜면 단원이 나타납니다. 문제는 수강이 확인된 뒤 추가합니다. 전자기와 양자, 화학 반응의 세계, 생물의 유전은 3학년 과목입니다.</p>' : a === 'kor' || a === 'eng' ? '<p class="note">학교 교과서가 확인되기 전이라 공통 개념과 유형으로 구성했습니다. 교과서 작품·본문은 「자료 및 문제 관리」에서 추가할 수 있습니다.</p>' : '') : V.home();
V.sub = id => {
  const s = Bank.SB[id]; if (!s) return V.home(); let big = '';
  return `<div class="${s.area}">` + head(s.name, `${esc(s.st)} · ${esc(s.note)}`, ['area-' + s.area, AREA[s.area]]) + `<div class="row"><button class="btn" data-act="mix" data-sub="${id}">섞어서 10문제</button><a class="btn ghost" href="#build-${id}">시험 만들기</a></div>${s.kind === 'base' ? `<div class="mis one">${link('sets-' + id, 'clock', '실전 모의고사', `${Bank.sets.filter(x => x.sub === id).length}회 · 회마다 다른 문제`)}${Bank.units_(id).some(u => Bank.stdOf(u.id).length) ? link('std-' + id, 'find', '성취기준별로 풀기', '배우는 목표마다 몇 문제를 맞혔는지 확인') : ''}</div>` : `<p class="note">${s.kind === 'opt' ? '수강이 확인되면 문제를 추가하는 과목입니다. 지금은 단원과 성취기준만 볼 수 있고, 학교 학습지 문제는 직접 추가할 수 있습니다.' : '1학년에 배운 공통과목으로 2029학년도 수능 범위입니다. 지금은 단원만 준비되어 있습니다.'}</p>`}
  <ol class="units">${Bank.units_(id).map(u => { const o = Stat.of(Bank.pool({ u: u.id })), r = Learn.read(u.id).length, n = Learn.total(u.id), h = u.big !== big ? `<li class="big"><h2>${esc(big = u.big)}</h2></li>` : ''; return h + `<li><a href="#unit-${u.id}"><b>${esc(u.name)}</b><small>개념 ${r}/${n} · 문제 ${o.tried}/${o.all}${o.n ? ' · 정답률 ' + pct(o.c, o.n) + '%' : ''}${o.master ? ' · 숙달 ' + o.master : ''}</small>${bar(pct(r + o.tried, n + o.all))}</a></li>` }).join('')}</ol></div>`
};
V.unit = id => {
  const u = Bank.U[id]; if (!u) return V.home(); const s = Bank.SB[u.sub], qs = Bank.pool({ u: id }), ty = Bank.meta.types, gs = [...new Set(qs.map(q => q.g).filter(Boolean))], fm = Bank.fm.filter(f => f.u === id), mm = Bank.memo.filter(m => m.u === id);
  return `<div class="${s.area}">` + head(u.name, `${s.name} · ${esc(u.big)}`, ['sub-' + u.sub, s.name]) + `<div class="mis one">${(Bank.th[id] || []).length ? link('learn-' + id, 'book', '핵심 개념 읽기', `${Learn.read(id).length}/${Learn.total(id)} 읽음`) : ''}${fm.length ? link('formulas-' + u.sub, 'fx', '이 과목 공식', fm.length + '개가 이 단원 공식') : ''}${mm.length ? link('memo-' + u.sub, 'memo', '암기 카드', mm.length + '개가 이 단원 카드') : ''}</div>
  <h2>문제 풀기</h2>${qs.length ? `<div class="row"><button class="btn" data-act="unitq" data-u="${id}">전체 ${qs.length}문제</button>${gs.length ? `<button class="btn ghost" data-act="genq" data-g="${gs.join()}" data-u="${id}">유사문제 5개 새로 만들기</button>` : ''}</div><ul class="chips">${Object.keys(ty).filter(t => qs.some(q => q.t === t)).map(t => `<li><button data-act="unitq" data-u="${id}" data-t="${t}">${ty[t]} <b>${qs.filter(q => q.t === t).length}</b></button></li>`).join('')}</ul>
  <ol class="ql">${qs.map(q => qline(q, qs)).join('')}</ol>` : none('아직 등록된 문제가 없어요', '다음 업데이트에서 추가됩니다.')}</div>`
};
const LV = ['안 풂', '틀림', '맞힘', '숙달'];
const qline = (q, set, ex) => { const l = Rec.level(q.id), r = Rec.of(q.id); return `<li><button data-act="open" data-id="${esc(q.id)}" data-set="${(set || [q]).map(x => esc(x.id)).join()}"><span class="lv l${l}">${LV[l]}</span><span class="qt">${inl(String(q.q).split('\n')[0])}</span><small>${DIFF[q.d]} · ${Bank.meta.types[q.t]}${ex ? ' · ' + ex(q, r) : ''}</small></button></li>` };
A.open = b => Play.start(b.dataset.set.split(','), App.title || '문제', App.hash(), false, b.dataset.set.split(',').indexOf(b.dataset.id));
A.unitq = b => { const p = Bank.pool({ u: b.dataset.u, t: b.dataset.t }); Play.start(p.map(q => q.id), Bank.U[b.dataset.u].name, 'unit-' + b.dataset.u) };
A.mix = b => Play.start(Bank.pick(Bank.pool({ sub: b.dataset.sub, auto: 1 }), 10).map(q => q.id), Bank.SB[b.dataset.sub].name + ' 섞어 풀기', 'sub-' + b.dataset.sub);
A.genq = b => { const g = b.dataset.g.split(','), l = []; for (let i = 0; i < 5; i++) l.push(Gen.make(g[i % g.length])); Play.start(l, '유사문제 연습', b.dataset.u ? 'unit-' + b.dataset.u : 'home') };

/* ---------- 개념 ---------- */
const figure = f => Bank.figs[f] ? `<figure class="fig"><button data-act="zoom" data-f="${esc(f)}" aria-label="그림 크게 보기">${Bank.figs[f]}</button></figure>` : '';
const imgOk = s => /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s || '');
A.zoom = b => dlg(`<form method="dialog" class="zoom">${b.dataset.f ? Bank.figs[b.dataset.f] : b.innerHTML}<div class="row end"><button class="btn">닫기</button></div></form>`, true);
V.learn = id => {
  const u = Bank.U[id], th = Bank.th[id]; if (!u || !th) return V.home(); const s = Bank.SB[u.sub], rd = Learn.read(id); App.learn = id;
  return `<article class="learn ${s.area}">` + head(u.name, `${s.name} · ${esc(u.big)}`, ['unit-' + id, u.name]) + th.map((c, i) => `<section class="con" data-i="${i}"><h2>${esc(c.t)} ${rd.includes(i) ? '<small class="okm">읽음</small>' : ''}</h2>${md(c.b)}${c.f ? figure(c.f) : ''}${(c.M || []).map(m => `<p class="mem"><b>외우기</b> ${inl(m)}</p>`).join('')}${(c.W || []).map(m => `<p class="warn"><b>실수 주의</b> ${inl(m)}</p>`).join('')}</section>`).join('') + `<div class="row"><button class="btn" data-act="learnq" data-u="${id}">다 읽었어요, 문제 풀기</button><a class="btn ghost" href="#unit-${id}">단원으로</a></div></article>`
};
A.learnq = b => { const u = b.dataset.u; Bank.th[u].forEach((_, i) => Learn.mark(u, i)); const p = Bank.pool({ u }); p.length ? Play.start(p.map(q => q.id), Bank.U[u].name, 'unit-' + u) : go('unit-' + u) };

/* ---------- 문제풀이(학습 모드) ---------- */
const badge = q => `<p class="tags"><span>${esc(Bank.SB[Bank.sub(q)].name)}</span><span>${esc(Bank.U[q.u].name)}</span><span>${DIFF[q.d]}</span>${q.tr.map(t => `<span class="tr${t}">${TRACK[t]}</span>`).join('')}</p>`;
const body = q => { const p = q.pg && Bank.pas[q.pg]; return (p ? `<div class="pas">${p.t ? `<p class="pt">${inl(p.t)}</p>` : ''}${md(p.b)}</div>` : '') + `<div class="qb">${md(q.q)}</div>` + (q.f ? figure(q.f) : '') + (imgOk(q.img) ? `<figure class="fig"><button data-act="zoom" aria-label="그림 크게 보기"><img src="${q.img}" alt="문제 그림"></button></figure>` : '') };
const choices = (q, sel, show, act) => `<ol class="ch">${q.c.map((c, i) => { const n = i + 1, k = show ? (n === q.a ? 'right' : n === +sel ? 'wrong' : '') : n === +sel ? 'sel' : ''; return `<li><button data-act="${act}" data-n="${n}" class="${k}" ${show ? 'disabled' : ''} aria-pressed="${n === +sel}"><i>${CIRC[i]}</i><span>${inl(c)}</span>${k === 'right' ? '<em>정답</em>' : k === 'wrong' ? '<em>내 답</em>' : ''}</button></li>` }).join('')}</ol>`;
const srcline = q => { const v = VERI[q.vf] || VERI.wait, S_ = Bank.meta.src; return `<details class="src"><summary>출처와 검증: ${q.gen ? '유사문제 생성기' : esc(S_[q.src] || '')} · ${v}</summary><dl><dt>문제 번호</dt><dd>${esc(q.id)}</dd><dt>교육과정</dt><dd>${esc(q.cy || '2022')} 개정${q.std ? ` [${esc(q.std)}] ${inl(Bank.stds[q.std] || '')}` : ''}</dd><dt>실제 기출 여부</dt><dd>${q.src === 'real' ? '실제 기출' : '기출 아님(직접 만든 문제)'}</dd>${q.org ? `<dt>시행기관·연도</dt><dd>${esc(q.org)} ${esc(q.yr || '')}</dd>` : ''}${q.ref ? `<dt>참고한 유형</dt><dd>${esc(q.ref)}</dd>` : ''}${/^https:\/\//.test(q.link || '') ? `<dt>원본 링크</dt><dd><a href="${esc(q.link)}" target="_blank" rel="noopener">${esc(q.link)}</a></dd>` : ''}<dt>검증상태</dt><dd>${v}${q.vf === 'calc' ? ' · 정답을 별도 식으로 다시 계산해 일치함' : q.vf === 'read' ? ' · 제작 과정의 1차 검토, 교사 검토 전' : ''}</dd></dl></details>` };
/* 해설 */
const solution = (q, sel, o = {}) => `<div class="sol">${o.head || ''}<h3>${q.k === 'es' ? '모범 답안' : '정답'} <span>${q.k === 'mc' ? CIRC[q.a - 1] + ' ' + inl(q.c[q.a - 1]) : ''}</span></h3>${q.k === 'mc' ? `<p>${inl(q.x[q.a - 1])}</p>` : `<div class="ans">${md(q.k === 'sa' ? '$' + String(q.a).split('|')[0].replace(/\$/g, '') + '$' : q.a)}</div>`}
  ${q.r ? `<h3>채점 기준</h3><ul class="rub">${q.r.map(x => `<li>${inl(x)}</li>`).join('')}</ul>` : ''}<h3>풀이</h3><ol class="steps">${(q.s || []).map(x => `<li>${md(x)}</li>`).join('')}</ol>
  ${q.k === 'mc' ? `<h3>다른 보기가 답이 아닌 이유</h3><dl class="why">${q.c.map((c, i) => i + 1 === q.a ? '' : `<dt class="${i + 1 === +sel ? 'mine' : ''}">${CIRC[i]} ${inl(c)}${i + 1 === +sel ? ' <em>내 답</em>' : ''}</dt><dd>${inl(q.x[i])}</dd>`).join('')}</dl>` : ''}
  <div class="key"><p><b>핵심 이론</b> ${inl(q.K)}</p>${(q.M || []).map(m => `<p class="mem"><b>외우기</b> ${inl(m)}</p>`).join('')}${(q.W || []).map(m => `<p class="warn"><b>실수 주의</b> ${inl(m)}</p>`).join('')}</div>
  ${q.o ? `<details><summary>다른 풀이방법 보기</summary>${md(q.o)}</details>` : ''}${q.e ? `<details><summary>더 쉽게 설명하기</summary>${md(q.e)}</details>` : ''}
  <div class="tools"><button data-act="similar" data-id="${esc(q.id)}">${icon('loop')}유사문제 풀기</button><a href="#learn-${q.u}">${icon('book')}개념 다시 보기</a><button data-act="askai" data-id="${esc(q.id)}">${icon('copy')}AI에게 질문하기</button></div>${srcline(q)}</div>`;
/* 단원의 성취기준 코드 */
Bank.stdOf = u => { const m = /^(\d\d\D+\d?-|\d\d\D+?)(\d\d)-(\d\d)(?:~(\d\d))?$/.exec((Bank.U[u] || {}).std || ''); if (!m) return []; const o = []; for (let i = +m[3]; i <= +(m[4] || m[3]); i++) o.push(`${m[1]}${m[2]}-${String(i).padStart(2, '0')}`); return o };
V.std = id => { const s = Bank.SB[id]; if (!s) return V.home(); const seen = new Set(); let big = ''; return `<div class="${s.area}">` + head(s.name + ' 성취기준', '2022 개정 교육과정의 학습 목표입니다. 막대는 숙달한 문제의 비율입니다.', ['sub-' + id, s.name]) + `<ol class="units std">${Bank.units_(id).flatMap(u => Bank.stdOf(u.id).filter(c => !seen.has(c) && seen.add(c)).map(c => { const o = Stat.of(Bank.pool({ sub: id, std: c })), h = u.big !== big ? `<li class="big"><h2>${esc(big = u.big)}</h2></li>` : ''; return h + `<li><button data-act="stdq" data-sub="${id}" data-c="${esc(c)}" ${o.all ? '' : 'disabled'}><b>${inl(Bank.stds[c] || c)}</b><small>[${esc(c)}] ${o.all ? `문제 ${o.tried}/${o.all}${o.n ? ' · 정답률 ' + pct(o.c, o.n) + '%' : ''} · 숙달 ${o.master}` : '문제 준비 중'}</small>${bar(pct(o.master, o.all))}</button></li>` })).join('')}</ol></div>` };
A.stdq = b => { const p = Bank.pool({ sub: b.dataset.sub, std: b.dataset.c }); Play.start(p.map(q => q.id), '성취기준 ' + b.dataset.c, 'std-' + b.dataset.sub) };

const Play = {
  /* ids: 문제 번호 또는 만든 문제 객체 */
  start(ids, title, back, review, i) { const gen = {}, l = ids.map(x => { if (typeof x === 'object') { gen[x.id] = strip(x); return x.id } return x }); S.set('ss', { ids: l, gen, title, back, i: i || 0, a: {}, sh: {} }); App.t0 = Date.now(); go('play') },
  q(id) { const s = S.get('ss'); return (s && s.gen && s.gen[id]) || Bank.q.get(id) },
  up(o) { S.set('ss', Object.assign({}, S.get('ss'), o)) }
};
const strip = q => { const o = {}; for (const k in q) if (k[0] !== '_') o[k] = q[k]; return o };
V.play = () => {
  const s = S.get('ss'); if (!s || !s.ids.length) return head('문제풀이', '', ['home', '홈']) + none('풀고 있는 문제가 없어요', '과목에서 단원을 고르면 시작할 수 있어요.', '<a class="btn" href="#home">홈으로</a>');
  if (s.i >= s.ids.length) return playEnd(s);
  const q = Play.q(s.ids[s.i]); if (!q) { Play.up({ i: s.i + 1 }); return V.play() } const sh = s.sh[q.id], sel = s.a[q.id], r = Rec.of(q.id), ok = sh === 1, area = Bank.SB[Bank.sub(q)].area;
  const res = !sh ? '' : sh === 3 ? '<p class="res look">해설을 먼저 봤어요. 이 문제는 기록에 넣지 않았어요.</p>' : `<p class="res ${ok ? 'good' : 'bad'}">${icon(ok ? 'ok' : 'x')}<b>${ok ? '맞았어요' : '다시 볼 문제예요'}</b><span>${ok ? (r.s >= 0 ? `다음 복습 ${D.ko(r.due)}` : r.md ? '숙달한 문제예요' : '다른 날 한 번 더 맞히면 숙달로 바뀌어요') : q.gen ? '유사문제는 오답노트에 넣지 않아요' : `오답노트에 넣었어요. ${D.ko(r.due)}에 다시 나와요`}</span></p>`;
  return `<div class="play ${area}"><header class="ph"><a class="back" href="#${esc(s.back || 'home')}" aria-label="그만 풀기">${icon('x')}</a><span>${esc(s.title)}</span><b>${s.i + 1} / ${s.ids.length}</b>${q.gen ? '' : `<button class="star ${r.f ? 'on' : ''}" data-act="fav" data-id="${esc(q.id)}" aria-pressed="${!!r.f}" aria-label="즐겨찾기">${icon('star')}</button>`}</header>${bar(pct(s.i + (sh ? 1 : 0), s.ids.length))}
  <h1 class="vh" tabindex="-1">${s.i + 1}번 문제</h1>${badge(q)}${body(q)}
  ${q.k === 'mc' ? choices(q, sel, !!sh, 'pick') : q.k === 'sa' ? `<div class="inp"><label for="sa">답 입력${/[/]|frac/.test(q.a) ? ' (분수는 3/4처럼)' : ''}</label><input id="sa" data-in="sa" inputmode="${/^[-\d./]+$/.test(q.a) ? 'text' : 'text'}" autocomplete="off" value="${esc(sel || '')}" ${sh ? 'disabled' : ''}></div>` : `<div class="inp"><label for="es">내 답안 쓰기(선택)</label><textarea id="es" data-in="sa" rows="6" ${sh ? 'disabled' : ''}>${esc(sel || '')}</textarea></div>`}
  ${sh ? res + solution(q, sel) + (q.k === 'es' && sh === 3 ? `<div class="row self"><p>채점 기준과 비교해 스스로 매겨 보세요.</p><button class="btn" data-act="self" data-v="1">다 맞았어요</button><button class="btn ghost" data-act="self" data-v="0">틀리거나 빠졌어요</button></div>` : '') + (!ok && sh === 2 && !q.gen ? why(q, r) : '') : ''}
  <nav class="pn"><button class="btn ghost" data-act="prev" ${s.i ? '' : 'disabled'}>이전</button>${sh ? `<button class="btn" data-act="next">${s.i + 1 < s.ids.length ? '다음 문제' : '결과 보기'}</button>` : `<button class="btn" data-act="check">${q.k === 'es' ? '모범 답안 보기' : '정답·해설 확인'}</button><button class="btn ghost" data-act="next">건너뛰기</button>`}</nav></div>`
};
const why = (q, r) => `<div class="cause"><p>왜 틀렸나요? 고르면 오답노트에 기록돼요.</p><ul class="chips">${CAUSE.map(c => `<li><button data-act="cause" data-id="${esc(q.id)}" data-c="${c}" aria-pressed="${r.why === c}">${c}</button></li>`).join('')}</ul></div>`;
function playEnd(s) { const v = Object.values(s.sh), ok = v.filter(x => x === 1).length, bad = v.filter(x => x === 2).length, ws = s.ids.filter(i => s.sh[i] === 2 && Bank.q.has(i)); return head('풀이 결과', esc(s.title), [s.back || 'home', '돌아가기']) + `<p class="bignum"><b>${ok}</b> / ${ok + bad}<small>맞은 문제 / 채점한 문제${s.ids.length - ok - bad ? ` · 건너뛰거나 해설만 본 문제 ${s.ids.length - ok - bad}` : ''}</small></p>${ws.length ? `<h2>다시 볼 문제</h2><ol class="ql">${ws.map(i => qline(Bank.q.get(i), ws.map(x => Bank.q.get(x)))).join('')}</ol>` : v.length ? '<p>채점한 문제를 모두 맞혔어요.</p>' : ''}<div class="row">${ws.length ? `<button class="btn" data-act="again" data-ids="${ws.join()}">틀린 문제만 다시</button>` : ''}<a class="btn ghost" href="#${esc(s.back || 'home')}">마치기</a></div>` }
A.again = b => Play.start(b.dataset.ids.split(','), '틀린 문제 다시 풀기', S.get('ss') ? S.get('ss').back : 'home');
const curq = () => { const s = S.get('ss'); return [s, Play.q(s.ids[s.i])] };
A.pick = b => { const [s, q] = curq(), a = Object.assign({}, s.a); a[q.id] = a[q.id] === +b.dataset.n ? undefined : +b.dataset.n; Play.up({ a }); $$('.ch button').forEach(x => { const on = +x.dataset.n === a[q.id]; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', on) }) };
A.check = () => {
  const [s, q] = curq(), v = s.a[q.id], sh = Object.assign({}, s.sh), sec = Math.min(600, (Date.now() - (App.t0 || Date.now())) / 1000);
  if (q.k === 'es' || v == null || v === '') sh[q.id] = 3; else { const ok = Mark.ok(q, v); sh[q.id] = ok ? 1 : 2; Rec.answer(q, ok) }
  Play.up({ sh }); App.render(true); const e = $('.res') || $('.sol'); if (e) e.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' })
};
A.self = b => { const [s, q] = curq(), ok = b.dataset.v === '1', sh = Object.assign({}, s.sh); sh[q.id] = ok ? 1 : 2; Rec.answer(q, ok); Play.up({ sh }); App.render(true) };
A.next = () => { const s = S.get('ss'); Play.up({ i: s.i + 1 }); App.t0 = Date.now(); App.render() };
A.prev = () => { const s = S.get('ss'); Play.up({ i: Math.max(0, s.i - 1) }); App.render() };
A.fav = b => { const id = b.dataset.id, f = Rec.of(id).f ? 0 : 1; Rec.patch(id, { f }); b.classList.toggle('on', !!f); b.setAttribute('aria-pressed', !!f); toast(f ? '즐겨찾기에 넣었어요' : '즐겨찾기에서 뺐어요') };
A.cause = b => { const r = Rec.of(b.dataset.id), v = r.why === b.dataset.c ? '' : b.dataset.c; Rec.patch(b.dataset.id, { why: v }); $$('.cause button').forEach(x => x.setAttribute('aria-pressed', x.dataset.c === v)) };
/* 유사문제: 생성기가 있으면 수치만 바꾼 새 문제, 없으면 같은 단원의 비슷한 문제 */
A.similar = b => { const q = Play.q(b.dataset.id) || Bank.q.get(b.dataset.id); if (!q) return; const n = q.g && Gen.has(q.g) ? Gen.make(q.g) : Bank.similar(q); if (!n) { toast('같은 단원의 다른 문제가 아직 없어요'); return } const s = S.get('ss'), here = App.r[0] === 'play' && s; if (!here) return Play.start([n.gen ? n : n.id], '유사문제', App.hash()); const ids = [...s.ids], gen = Object.assign({}, s.gen), sh = Object.assign({}, s.sh), a = Object.assign({}, s.a); if (n.gen) gen[n.id] = strip(n); const at = ids.indexOf(n.id); if (at >= 0) { delete sh[n.id]; delete a[n.id]; Play.up({ i: at, sh, a }) } else { ids.splice(s.i + 1, 0, n.id); Play.up({ ids, gen, i: s.i + 1 }) } App.t0 = Date.now(); App.render(); toast(n.gen ? '수치를 바꾼 새 문제예요' : '같은 단원의 비슷한 문제예요') };

/* AI 추가질문: 자동 전송하지 않고, 학생이 직접 복사해 붙여 넣는다 */
const ASKS = [['더 쉽게 설명해 주세요', '이 문제를 처음 배우는 학생에게 말하듯 더 쉽게, 단계를 잘게 나누어 설명해 주세요.'], ['다른 풀이방법을 알려 주세요', '위 해설과 다른 풀이방법을 한 가지 이상 보여 주고, 어떤 상황에서 더 편한지 비교해 주세요.'], ['비슷한 문제를 만들어 주세요', '같은 개념을 쓰는 비슷한 문제를 난이도별로 3개 만들고, 제가 답을 말하면 채점해 주세요.'], ['제가 왜 틀렸는지 봐 주세요', '제가 고른 답이 왜 틀렸는지, 어떤 생각 때문에 그 답을 골랐을지 짚어 주세요.']];
function askTextOf(q, i, extra) { const s = S.get('ss'), sel = s && s.a && s.a[q.id], p = q.pg && Bank.pas[q.pg]; return `고등학교 2학년 ${Bank.SB[Bank.sub(q)].name} 「${Bank.U[q.u].name}」 문제입니다. 2022 개정 교육과정 범위 안에서 설명해 주세요.\n\n${p ? '[지문]\n' + p.b + '\n\n' : ''}[문제]\n${q.q}\n${(q.c || []).map((c, n) => CIRC[n] + ' ' + c).join('\n')}\n\n[정답] ${q.k === 'mc' ? CIRC[q.a - 1] : q.a}${sel && q.k === 'mc' ? `\n[내가 고른 답] ${CIRC[sel - 1]}` : ''}\n\n[해설]\n${(q.s || []).join('\n')}\n\n[질문]\n${i >= 0 ? ASKS[i][1] : ''}${extra ? '\n' + extra : ''}` }
A.askai = b => { App.aq = Play.q(b.dataset.id) || Bank.q.get(b.dataset.id); App.ai = 0; dlg(`<form method="dialog"><h2>AI 선생님에게 질문하기</h2><p class="sub">${HOST.ask}</p><ul class="chips">${ASKS.map((x, i) => `<li><button type="button" data-act="aipick" data-i="${i}" aria-pressed="${!i}">${x[0]}</button></li>`).join('')}</ul><label for="aix">궁금한 점을 더 적기(선택)</label><textarea id="aix" rows="3" placeholder="예: 두 번째 단계에서 왜 부호가 바뀌나요?"></textarea><div class="row end"><button class="btn ghost" value="n">닫기</button><button type="button" class="btn" data-act="aicopy">질문 복사</button></div>${HOST.askTo}</form>`) };
A.aipick = b => { App.ai = +b.dataset.i; $$('#dlg .chips button').forEach(x => x.setAttribute('aria-pressed', x === b)) };
A.aicopy = () => copyText(askTextOf(App.aq, App.ai, $('#aix').value.trim()));
