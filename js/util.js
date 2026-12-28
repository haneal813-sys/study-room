'use strict';
/* 공통 도구: 글자 처리, 날짜, 아이콘, 알림창, 수식 표시, 파일 저장 */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const CIRC = ['①', '②', '③', '④', '⑤'];
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const shuffle = (a, rnd) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor((rnd || Math.random)() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };

/* 날짜는 기기의 현지 날짜(YYYY-MM-DD)만 쓴다 */
const D = {
  iso: d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'),
  today: () => D.iso(new Date()),
  p: s => { const [a, b, c] = String(s).split('-').map(Number); return new Date(a, b - 1, c) },
  ok: s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && D.iso(D.p(s)) === s,
  add: (s, n) => { const d = D.p(s); d.setDate(d.getDate() + n); return D.iso(d) },
  diff: (a, b) => Math.round((D.p(b) - D.p(a)) / 864e5),
  ko: s => { if (!D.ok(s)) return '날짜 미정'; const d = D.p(s); return `${d.getMonth() + 1}월 ${d.getDate()}일(${'일월화수목금토'[d.getDay()]})` },
  full: s => D.ok(s) ? `${D.p(s).getFullYear()}년 ${D.ko(s)}` : '날짜 미정',
  dday: s => { const n = D.diff(D.today(), s); return n === 0 ? 'D-DAY' : n > 0 ? `D-${n}` : `D+${-n}` }
};
const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0') };
const hm = s => { const m = Math.round(s / 60); return m < 60 ? m + '분' : Math.floor(m / 60) + '시간 ' + (m % 60 ? m % 60 + '분' : '') };

const IC = {
  home: '<path d="M4 11l8-7 8 7v9h-6v-6h-4v6H4z"/>', book: '<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>', pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', loop: '<path d="M20 11a8 8 0 0 0-14.5-4L3 9.5M3 4v5.5h5.5M4 13a8 8 0 0 0 14.5 4l2.5-2.5M21 20v-5.5h-5.5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', star: '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', flag: '<path d="M6 21V4h11l-2 4 2 4H6"/>',
  cal: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', chart: '<path d="M4 20h16M7 20v-7M12 20V6M17 20v-10"/>', fx: '<path d="M18 5H7l6 7-6 7h11"/>', abc: '<path d="M4 18l5-12 5 12M6 14h6M17 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM20 9v9"/>', memo: '<path d="M5 4h14v16H5zM9 9h6M9 13h6M9 17h3"/>', gear: '<path d="M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>', box: '<path d="M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9"/>', find: '<path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5L21 21"/>', copy: '<path d="M8 8h12v12H8zM4 16V4h12"/>', clock: '<path d="M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM12 8v4.5l3 2"/>', cup: '<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3 5M17 6h3c0 3-1 5-3 5M12 15v5M8 20h8"/>', hand: '<path d="M4 7h16M4 12h10M4 17h7M15 19l2 2 4-5"/>', say: '<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6"/>'
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

/* 수식: $...$ 는 줄 안, $$...$$ 는 따로 한 줄. KaTeX 가 없으면 원문을 보여 준다 */
const TEXC = new Map();
function tex(s, block) {
  const k = (block ? '#' : '') + s; if (TEXC.has(k)) return TEXC.get(k);
  let h; try { h = katex.renderToString(s, { displayMode: !!block, throwOnError: false, strict: 'ignore', trust: false, maxExpand: 200 }) } catch (e) { h = `<code>${esc(s)}</code>` }
  if (TEXC.size > 3000) TEXC.clear(); TEXC.set(k, h); return h
}
function inl(s) {
  return String(s == null ? '' : s).split(/(\$\$[^$]+\$\$|\$[^$]+\$)/).map(p => p.startsWith('$$') && p.length > 4 ? tex(p.slice(2, -2), true) : p[0] === '$' && p.length > 2 ? tex(p.slice(1, -1)) : esc(p).replace(/_{5,}/g, '\u0001').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/__(.+?)__/g, '<u>$1</u>').replace(/\u0001/g, '<span class="blank" role="img" aria-label="빈칸"></span>')).join('')
}
/* 간단한 글 꾸밈: 표(|), 보기 상자(> ), 목록(- ), 문단 */
function md(s) {
  const L = String(s || '').split('\n'), out = []; let i = 0;
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue }
    if (l[0] === '|') { const rows = []; while (i < L.length && L[i][0] === '|') rows.push(L[i++].replace(/^\||\|\s*$/g, '').split('|').map(c => c.trim())); out.push(`<div class="scroll"><table class="tb">${rows.map((r, n) => `<tr>${r.map(c => n ? `<td>${inl(c)}</td>` : `<th>${inl(c)}</th>`).join('')}</tr>`).join('')}</table></div>`); continue }
    if (l.startsWith('> ')) { const b = []; while (i < L.length && L[i].startsWith('>')) b.push(L[i++].replace(/^> ?/, '')); out.push(`<div class="bogi">${md(b.join('\n'))}</div>`); continue }
    if (l.startsWith('- ')) { const b = []; while (i < L.length && L[i].startsWith('- ')) b.push(L[i++].slice(2)); out.push(`<ul>${b.map(x => `<li>${inl(x)}</li>`).join('')}</ul>`); continue }
    out.push(`<p>${inl(l)}</p>`); i++
  }
  return out.join('')
}
/* 목록에 쓰는 한 줄 글: 수식 명령을 읽을 수 있는 글자로 바꾼다 */
const TEXW = { times: '×', cdot: '·', le: '≤', ge: '≥', ne: '≠', pi: 'π', theta: 'θ', alpha: 'α', beta: 'β', sigma: 'σ', lambda: 'λ', infty: '∞', to: '→', pm: '±', cdots: '…', dots: '…', angle: '∠', triangle: '△', circ: '°', rightleftarrows: '⇄', cap: '∩', cup: '∪', varnothing: '∅', sum: '∑', int: '∫' };
const untex = t => t.replace(/\\begin\{cases\}[\s\S]*?\\end\{cases\}/g, '(구간별 식)').replace(/\\(?:(?:left|right|displaystyle|quad)(?![a-z])|[,;! ])/g, '').replace(/\\d?frac\s*(\{[^{}]*\}|\\?\w)\s*(\{[^{}]*\}|\\?\w)/g, '$1/$2').replace(/\\sqrt/g, '√').replace(/\\(?:mathrm|text|overline|overrightarrow|vec)\s*/g, '').replace(/\\%/g, '%').replace(/\\([a-zA-Z]+)\s?/g, (m, w) => own(TEXW, w) ? TEXW[w] : w).replace(/\^°/g, '°').replace(/[{}]/g, '').replace(/\\/g, '');
const plain = s => String(s || '').replace(/_{5,}/g, '( )').replace(/\$\$?([^$]*)\$\$?/g, (m, t) => untex(t)).replace(/\*\*|__/g, '');

/* 알림과 대화상자 (브라우저 기본 창을 막는 곳이 있어 직접 만든다) */
let toastT; function toast(m, act, label) { const t = $('#toast'); t.innerHTML = `<span>${esc(m)}</span>` + (act ? `<button type="button" data-act="${act}">${esc(label)}</button>` : ''); t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, act ? 7000 : 2800) }
function dlg(html, wide) { const d = $('#dlg'); d.className = wide ? 'wide' : ''; d.innerHTML = html; d.returnValue = ''; if (!d.open) d.showModal(); d.scrollTop = 0; return d }
const closeDlg = v => { const d = $('#dlg'); if (d.open) d.close(v || '') };
function ask(title, body, yes, danger) { return new Promise(r => { const d = dlg(`<form method="dialog"><h2>${esc(title)}</h2>${md(body)}<div class="row end"><button value="n" class="btn ghost">취소</button><button value="y" class="btn ${danger ? 'bad' : ''}">${esc(yes || '확인')}</button></div></form>`); d.onclose = () => r(d.returnValue === 'y') }) }
function askText(title, val, hint) { return new Promise(r => { const d = dlg(`<form method="dialog"><h2>${esc(title)}</h2>${hint ? `<p class="sub">${esc(hint)}</p>` : ''}<label class="vh" for="dt">내용</label><textarea id="dt" rows="5">${esc(val || '')}</textarea><div class="row end"><button value="n" class="btn ghost">취소</button><button value="y" class="btn">저장</button></div></form>`); d.onclose = () => r(d.returnValue === 'y' ? $('#dt').value.trim() : null) }) }
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('복사했습니다. 원하는 곳에 붙여 넣으세요.'); return true }
  catch (e) { dlg(`<form method="dialog"><h2>직접 복사해 주세요</h2><p class="sub">이 브라우저가 자동 복사를 막았습니다. 아래 글을 길게 눌러 전체 선택한 뒤 복사하세요.</p><label class="vh" for="cpt">복사할 글</label><textarea id="cpt" rows="10" readonly>${esc(t)}</textarea><div class="row end"><button class="btn">닫기</button></div></form>`); $('#cpt').select(); return false }
}
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
async function saveFile(name, text, type) {
  if (HOST.save) return HOST.save(name, text, type);
  /* 아이폰은 공유 창으로 넘겨 「파일에 저장」이나 카카오톡을 고르게 한다. 홈 화면 앱에서 내려받기 화면에 갇히는 일을 막는다 */
  if (IOS && navigator.canShare) try { const f = new File([text], name, { type: type || 'application/json' }); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return true } } catch (e) { if (e.name === 'AbortError') return false }
  const u = URL.createObjectURL(new Blob([text], { type: type || 'application/json' })), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); return true
}
/* CSV: 엑셀에서 한글이 깨지지 않도록 BOM 을 붙인다 */
const CSV = {
  out: rows => '\ufeff' + rows.map(r => r.map(c => { c = String(c == null ? '' : c); if (/^[=+@\t]/.test(c)) c = "'" + c; return /[",\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c }).join(',')).join('\r\n'),
  parse(t) { t = t.replace(/^\ufeff/, ''); const rows = []; let r = [], c = '', q = false; for (let i = 0; i < t.length; i++) { const h = t[i]; if (q) { if (h === '"') { if (t[i + 1] === '"') { c += '"'; i++ } else q = false } else c += h } else if (h === '"') q = true; else if (h === ',') { r.push(c); c = '' } else if (h === '\n' || h === '\r') { if (h === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; if (r.some(x => x.trim())) rows.push(r); r = [] } else c += h } r.push(c); if (r.some(x => x.trim())) rows.push(r); return rows }
};
