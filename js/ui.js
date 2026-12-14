// Utilidades de interface: escape, ícones, datas, gráficos SVG, diálogos.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const P = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  play: 'M7 4l13 8-13 8z',
  book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19V5M9 7h6',
  video: 'M3 6h13v12H3zM16 10l5-3v10l-5-3',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  library: 'M4 4v16M8 4v16M12 6l4 14M18 4l2 16',
  sigma: 'M17 5H7l6 7-6 7h10',
  az: 'M4 18l4-12 4 12M5.5 14h5M14 7h6l-6 10h6',
  help: 'M9 9a3 3 0 115 2c-1 .8-2 1.5-2 3M12 18h.01M12 3a9 9 0 100 18 9 9 0 000-18z',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 4a4 4 0 010 7M18 14a6 6 0 014 7',
  timer: 'M12 8v5l3 2M9 2h6M12 5a8 8 0 100 16 8 8 0 000-16z',
  cards: 'M7 4h13v12H7zM4 8v12h13',
  chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8',
  alert: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  clock: 'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18z',
  info: 'M12 11v6M12 7h.01M12 3a9 9 0 100 18 9 9 0 000-18z',
  refresh: 'M20 11a8 8 0 00-14.9-3M4 4v4h4M4 13a8 8 0 0014.9 3M20 20v-4h-4',
  link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  plane: 'M2.5 13.5l19-8-5 14-4-5.5zM12.5 14l9-8.5',
  menu: 'M4 6h16M4 12h16M4 18h16',
  sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14A8 8 0 019.9 4a7 7 0 1010.1 10z',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12M18 6L6 18',
  right: 'M5 12h14M13 6l6 6-6 6',
  left: 'M19 12H5M11 6l-6 6 6 6',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
  external: 'M14 4h6v6M20 4l-9 9M18 13v6H5V6h6',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  download: 'M12 4v11M7 11l5 5 5-5M4 20h16',
  upload: 'M12 16V5M7 9l5-5 5 5M4 20h16',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  target: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8zM12 12h.01',
  bulb: 'M9 18h6M10 21h4M8 14a6 6 0 118 0c-.8.8-1 1.5-1 2.5H9c0-1-.2-1.7-1-2.5z',
  table: 'M4 5h16v14H4zM4 10h16M4 15h16M10 5v14',
  shield: 'M12 3l7 3v6c0 4.4-2.9 7.6-7 9-4.1-1.4-7-4.6-7-9V6zM9 12l2.2 2.2L15.5 10',
};
export const icon = (n) => `<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n] || P.info}"/></svg>`;

export const DAY = 86400000;
export const today = () => new Date().toISOString().slice(0, 10);
export const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const fmtDate = (t) => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
export const fmtDateTime = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
export const fmtDur = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ':' : '') + String(m).padStart(h ? 2 : 1, '0') + ':' + String(x).padStart(2, '0'); };
export const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
export const shuffle = (a, rnd = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const lvlDots = (n) => `<span class="lvl" title="Dificuldade ${['básica', 'intermediária', 'avançada'][n - 1]}"><i class="on"></i><i class="${n > 1 ? 'on' : ''}"></i><i class="${n > 2 ? 'on' : ''}"></i><span class="sr-only">Dificuldade ${n} de 3</span></span>`;
export const LVL = { 1: 'Básica', 2: 'Intermediária', 3: 'Avançada' };
export const ORIGEM = { inedita: 'Inédita (elaborada por IA)', relatada: 'Relatada por candidato', reconstruida: 'Reconstruída de relato incompleto', adaptada: 'Adaptada de fonte pública' };
export const STATUS = {
  fonte: ['Conferida em fonte oficial', 'good'], manual: ['Conferida em manual de referência', 'good'],
  anterior: ['Conferida em edição anterior da norma', 'warn'], calculo: ['Cálculo refeito', 'good'],
  tecnica: ['Revisão técnica, sem fonte aberta', 'info'], pendente: ['Validação pendente', 'warn'],
};
export const RSTATUS = { validada: 'good', incorreta: 'bad', parcial: 'warn', contexto: 'warn', insuficiente: '', pendente: 'warn' };

export function toast(msg) {
  let w = $('.toast-wrap'); if (!w) { w = document.createElement('div'); w.className = 'toast-wrap'; w.setAttribute('role', 'status'); document.body.appendChild(w); }
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; w.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}
export function confirmDialog(title, text, ok = 'Confirmar', danger = false) {
  return new Promise((res) => {
    const d = document.createElement('dialog'); d.className = 'modal';
    d.innerHTML = `<h3>${esc(title)}</h3><p class="muted">${esc(text)}</p><div class="row" style="justify-content:flex-end"><button class="btn" value="no">Cancelar</button><button class="btn ${danger ? 'danger' : 'primary'}" value="yes">${esc(ok)}</button></div>`;
    document.body.appendChild(d);
    d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { d.close(); d.remove(); res(b.value === 'yes'); } });
    d.addEventListener('cancel', () => { d.remove(); res(false); });
    d.showModal();
  });
}
export const empty = (ico, title, text, action = '') => `<div class="empty">${icon(ico)}<h3>${esc(title)}</h3><p>${esc(text)}</p>${action}</div>`;
export const callout = (kind, html, ico = 'info') => `<div class="callout ${kind}">${icon(ico)}<div>${html}</div></div>`;
export const progress = (v, sm = false, label = '') => `<div class="progress ${sm ? 'sm' : ''}" role="progressbar" aria-valuenow="${Math.round(v)}" aria-valuemin="0" aria-valuemax="100" ${label ? `aria-label="${esc(label)}"` : ''}><span style="width:${Math.max(0, Math.min(100, v))}%"></span></div>`;

// ---- Gráficos (SVG, série única, com dica ao passar o mouse e tabela alternativa)
let chartSeq = 0;
function wrapChart(svg, rows, cols, title) {
  const id = 'ch' + ++chartSeq;
  const table = `<div class="table-wrap" hidden id="${id}-t"><table class="table"><thead><tr>${cols.map((c, i) => `<th class="${i ? 'num' : ''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td class="${i ? 'num' : ''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  return `<div class="chart" id="${id}" data-chart><div id="${id}-g" role="img" aria-label="${esc(title)}">${svg}<div class="tip"></div></div>${table}<div class="row" style="justify-content:flex-end;margin-top:6px"><button class="btn sm ghost" data-chart-toggle="${id}">${icon('table')}<span>Ver tabela</span></button></div></div>`;
}
// Barras horizontais em HTML: rótulos em tamanho real de fonte em qualquer largura.
// items = [{label, value (0-100), text, tip}]
export function barChart(items, { title = 'Gráfico de barras', cols = ['Item', 'Valor'], ref = null, unit = '%' } = {}) {
  const mark = ref != null ? `<b style="left:${ref}%"></b>` : '';
  const head = ref != null ? `<div class="hbar hax" aria-hidden="true"><span></span><span class="ht0"><em style="left:${ref}%">${ref}${unit}</em></span><span></span></div>` : '';
  const rows = items.map((it) => {
    const w = Math.max(0, Math.min(100, it.value));
    return `<div class="hbar hit" data-tip="${esc(it.tip || it.label + ': ' + it.text)}"><span class="hl" title="${esc(it.label)}">${esc(it.label)}</span><span class="ht">${w > 0 ? `<i style="width:${w}%"></i>` : ''}${mark}</span><span class="hv">${esc(it.text)}</span></div>`;
  }).join('');
  return wrapChart(`<div class="hbars">${head}${rows}</div>`, items.map((i) => [i.label, i.text]), cols, title);
}
// Linha: points = [{label, value (0-100), tip}]. O SVG é desenhado na largura real do contêiner
// (drawCharts), para que os textos mantenham o tamanho de fonte em qualquer tela.
export function lineChart(points, { title = 'Gráfico de linha', cols = ['Data', 'Valor'], ref = null, ymax = 100, unit = '%' } = {}) {
  const cfg = esc(JSON.stringify({ points, ref, ymax, unit }));
  return wrapChart(`<div class="lchart" data-line="${cfg}"></div>`, points.map((p) => [p.label, p.value + unit]), cols, title);
}
function drawLine(el) {
  const { points, ref, ymax, unit } = JSON.parse(el.dataset.line);
  const W = Math.max(260, Math.round(el.clientWidth)), H = W < 420 ? 190 : 220, l = 40, r = 14, t = 12, b = 28, pw = W - l - r, ph = H - t - b;
  const x = (i) => l + (points.length > 1 ? (pw * i) / (points.length - 1) : pw / 2), y = (v) => t + ph - (ph * v) / ymax;
  let g = '';
  [0, 0.25, 0.5, 0.75, 1].forEach((f) => { const v = Math.round(ymax * f), yy = y(v); g += `<line class="gridl" x1="${l}" x2="${W - r}" y1="${yy}" y2="${yy}"/><text class="lbl" x="${l - 6}" y="${yy + 4}" text-anchor="end">${v}${unit}</text>`; });
  if (ref != null) g += `<line class="ref" x1="${l}" x2="${W - r}" y1="${y(ref)}" y2="${y(ref)}"/>`;
  const step = Math.ceil(points.length / (W < 420 ? 5 : 8));
  points.forEach((p, i) => { if (i % step === 0 || (i === points.length - 1 && (points.length - 1) % step >= step / 2)) g += `<text class="lbl" x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(p.label)}</text>`; });
  if (points.length > 1) g += `<path class="line" d="${points.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.value).toFixed(1)).join(' ')}"/>`;
  g += `<line class="cross" y1="${t}" y2="${t + ph}"/>`;
  points.forEach((p, i) => { g += `<circle class="pt" cx="${x(i)}" cy="${y(p.value)}" r="${points.length > 30 ? 3 : 4.5}"/>`; });
  const bw = points.length > 1 ? pw / (points.length - 1) : pw;
  points.forEach((p, i) => { g += `<rect class="hit" x="${x(i) - bw / 2}" y="${t}" width="${bw}" height="${ph}" data-tip="${esc(p.tip || p.label + ': ' + p.value + unit)}" data-cx="${x(i)}" data-cy="${y(p.value)}"/>`; });
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${g}</svg>`;
}
// Desenha (ou redesenha) os gráficos de linha visíveis dentro de root
export function drawCharts(root = document) {
  $$('.lchart[data-line]', root).forEach((el) => { if (el.clientWidth > 0) drawLine(el); });
}
// Liga dicas e alternância de tabela (delegação global, chamada uma vez)
export function bindCharts() {
  document.addEventListener('mousemove', (e) => {
    const hit = e.target.closest?.('.chart .hit');
    $$('.chart .tip').forEach((t) => { if (!hit || !t.parentElement.contains(hit)) t.style.display = 'none'; });
    $$('.chart .cross').forEach((c) => { if (!hit || !c.closest('.chart').contains(hit)) c.style.display = 'none'; });
    if (!hit) return;
    const box = hit.closest('[role=img]'), tip = $('.tip', box), svg = $('svg', box), rb = box.getBoundingClientRect();
    tip.innerHTML = esc(hit.dataset.tip); tip.style.display = 'block';
    let cx = e.clientX - rb.left, cy = e.clientY - rb.top;
    if (svg && hit.dataset.cx) { const sb = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; cx = sb.left - rb.left + (+hit.dataset.cx / vb.width) * sb.width; cy = sb.top - rb.top + (+hit.dataset.cy / vb.height) * sb.height; }
    else if (!svg) cy = hit.getBoundingClientRect().top - rb.top + 2;
    tip.style.left = Math.max(70, Math.min(rb.width - 70, cx)) + 'px'; tip.style.top = cy + 'px';
    const cross = svg && $('.cross', svg); if (cross && hit.dataset.cx) { cross.setAttribute('x1', hit.dataset.cx); cross.setAttribute('x2', hit.dataset.cx); cross.style.display = 'block'; }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-chart-toggle]'); if (!b) return;
    const id = b.dataset.chartToggle, t = $('#' + id + '-t'), g = $('#' + id + '-g'), show = t.hidden;
    t.hidden = !show; g.hidden = show; $('span', b).textContent = show ? 'Ver gráfico' : 'Ver tabela';
    if (!show) drawCharts(g);
  });
  let rz = 0;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => drawCharts(), 150); });
}

// ---- Abas (delegação global, chamada uma vez). Marcação: [data-tabset] > [role=tablist] > [role=tab][aria-controls]
function selectTab(b) {
  $$('[role=tab]', b.parentElement).forEach((t) => {
    const on = t === b, p = document.getElementById(t.getAttribute('aria-controls'));
    t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (p) p.hidden = !on;
  });
}
export function bindTabs() {
  document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-tabset] [role=tab]'); if (b) selectTab(b); });
  document.addEventListener('keydown', (e) => {
    const b = e.target.closest?.('[data-tabset] [role=tab]'); if (!b) return;
    const tabs = $$('[role=tab]', b.parentElement), i = tabs.indexOf(b);
    const j = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
    if (j < 0) return; e.preventDefault(); selectTab(tabs[j]); tabs[j].focus();
  });
}
