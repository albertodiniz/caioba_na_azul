// Simulados: lista, configuração, execução com cronômetro e correção comentada.
import { $, $$, esc, icon, fmtDateTime, fmtDur, pct, plural, shuffle, empty, callout, barChart, confirmDialog, toast, LVL } from './ui.js';
import { DB, assName, discName } from './data.js';
import { S, save, log, recordAnswer, setLast } from './progress.js';
import { go, href, refresh } from './router.js';
import { renderQuestion, feedback } from './quiz.js';
import { matCard } from './materials.js';
import { mountDiagrams } from './diagrams.js';

function pickMix(n, pool) {
  const mix = DB.sims.mix_formato_estimado, tot = Object.values(mix).reduce((a, b) => a + b, 0), by = {};
  pool.forEach((q) => (by[q.disciplina] ||= []).push(q));
  let out = [];
  for (const [d, k] of Object.entries(mix)) out = out.concat(shuffle(by[d] || []).slice(0, Math.round((k * n) / tot)));
  const used = new Set(out.map((q) => q.id));
  if (out.length < n) out = out.concat(shuffle(pool.filter((q) => !used.has(q.id))).slice(0, n - out.length));
  return shuffle(out).slice(0, n);
}
function start(titulo, qs, limitMin, defId = null, estimado = false) {
  if (!qs.length) { toast('Nenhuma questão corresponde aos filtros escolhidos.'); return; }
  S.simRun = { id: 's' + Date.now(), defId, titulo, qids: qs.map((q) => q.id), sel: {}, mark: {}, i: 0, start: Date.now(), limitSec: Math.round(limitMin * 60), estimado };
  log('simulado', `Simulado iniciado: ${titulo}`); save(); go('simulado');
}

export function index() {
  const run = S.simRun, hist = [...S.sims].reverse();
  const chip = (name, val, label, on = false, type = 'checkbox') => `<label class="chip"><input type="${type}" name="${name}" value="${val}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
  const html = `<div class="page-head"><h1>Simulados</h1><p>O gabarito e a correção comentada só aparecem ao final. Questões em validação pendente nunca entram em simulados.</p></div>
  ${run ? callout('warn', `<p>Há um simulado em andamento: <strong>${esc(run.titulo)}</strong>. <a href="${href('simulado')}">Retomar</a></p>`, 'timer') + '<div class="mt"></div>' : ''}
  <h2>Simulado Azul — Formato estimado</h2>
  ${callout('warn', `<p>${esc(DB.sims.aviso_formato)}</p>`, 'alert')}
  <div class="grid mt">${DB.sims.predefinidos.map((s) => { const done = hist.filter((h) => h.defId === s.id); return `<div class="card"><h3>${esc(s.titulo)}</h3><p class="small muted">${s.questoes.length} questões · ${s.tempo_min} minutos${done.length ? ` · melhor resultado: ${Math.max(...done.map((d) => pct(d.score, d.total)))}%` : ''}</p><button class="btn primary sm" data-pre="${s.id}">${icon('play')}${done.length ? 'Refazer' : 'Iniciar'}</button></div>`; }).join('')}
    <div class="card"><h3>Novo simulado aleatório</h3><p class="small muted">40 questões em 60 minutos, sorteadas com a mesma proporção entre disciplinas.</p><button class="btn sm" data-rand="40">${icon('refresh')}Gerar e iniciar</button></div></div>
  <h2 class="mt-lg">Simulados rápidos</h2><p class="muted">Questões de todas as disciplinas, com 1 minuto e meio por questão.</p>
  <div class="row">${DB.sims.tamanhos.map((n) => `<button class="btn" data-quick="${n}" ${n > DB.questions.length ? 'disabled' : ''}>${n} questões</button>`).join('')}</div>
  <h2 class="mt-lg">Simulado personalizado</h2>
  <form class="card" id="custom">
    <fieldset class="field"><legend>Disciplinas (em branco para todas)</legend><div class="chips">${DB.disciplinas.map((d) => chip('disc', d.id, esc(d.nome))).join('')}</div></fieldset>
    <div class="form-grid"><fieldset class="field"><legend>Dificuldade</legend><div class="chips">${[1, 2, 3].map((n) => chip('niv', n, LVL[n])).join('')}</div></fieldset>
      <fieldset class="field"><legend>Origem das questões</legend><div class="chips">${chip('orig', 'todas', 'Todas', true, 'radio')}${chip('orig', 'relatadas', 'Relatadas e reconstruídas', false, 'radio')}${chip('orig', 'ineditas', 'Inéditas', false, 'radio')}</div></fieldset>
      <label class="field"><span>Quantidade de questões</span><input type="number" name="n" min="5" max="${DB.questions.length}" value="20"></label>
      <label class="field"><span>Tempo limite em minutos (0 para sem limite)</span><input type="number" name="t" min="0" max="300" value="30"></label></div>
    <button class="btn primary" type="submit">${icon('play')}Iniciar simulado personalizado</button></form>
  <h2 class="mt-lg">Histórico de simulados</h2>
  ${hist.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Data</th><th>Simulado</th><th class="num">Nota</th><th class="num">Acertos</th><th class="num">Tempo</th><th></th></tr></thead><tbody>${hist.map((h) => `<tr><td>${fmtDateTime(h.end)}</td><td>${esc(h.titulo)}</td><td class="num">${(h.score / h.total * 10).toFixed(1)}</td><td class="num">${h.score}/${h.total} (${pct(h.score, h.total)}%)</td><td class="num">${fmtDur(h.durSec)}</td><td><a href="${href('resultado/' + h.id)}">Correção</a></td></tr>`).join('')}</tbody></table></div>` : empty('timer', 'Nenhum simulado realizado', 'Os resultados aparecerão aqui, com nota, tempo e desempenho por disciplina.')}`;
  return { title: 'Simulados', html, mount(root) {
    const guard = async () => !S.simRun || confirmDialog('Substituir o simulado em andamento?', 'O simulado atual será descartado sem registrar respostas.', 'Substituir', true);
    root.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-pre],[data-rand],[data-quick]'); if (!b || !(await guard())) return;
      if (b.dataset.pre) { const d = DB.sims.predefinidos.find((x) => x.id === b.dataset.pre); start(d.titulo, d.questoes.map((id) => DB.q[id]).filter(Boolean), d.tempo_min, d.id, true); }
      else if (b.dataset.rand) start('Simulado Azul — Formato estimado (aleatório)', pickMix(40, DB.questions), 60, null, true);
      else { const n = +b.dataset.quick; start(`Simulado rápido de ${n} questões`, pickMix(n, DB.questions), n * 1.5); }
    });
    $('#custom', root).addEventListener('submit', async (e) => {
      e.preventDefault(); if (!(await guard())) return;
      const fd = new FormData(e.target), disc = fd.getAll('disc'), niv = fd.getAll('niv').map(Number), orig = fd.get('orig'), n = Math.max(1, +fd.get('n') || 20);
      const pool = DB.questions.filter((q) => (!disc.length || disc.includes(q.disciplina)) && (!niv.length || niv.includes(q.nivel)) && (orig === 'todas' || (orig === 'relatadas' ? q.origem !== 'inedita' : q.origem === 'inedita')));
      start('Simulado personalizado', disc.length ? shuffle(pool).slice(0, n) : pickMix(Math.min(n, pool.length), pool), +fd.get('t') || 0);
    });
  } };
}

function finish(auto = false) {
  const r = S.simRun; if (!r) return;
  const end = Date.now(), dur = Math.round((end - r.start) / 1000), byDisc = {};
  let score = 0;
  const per = Object.keys(r.sel).length ? (dur * 1000) / Object.keys(r.sel).length : 0;
  r.qids.forEach((id) => { const q = DB.q[id], o = (byDisc[q.disciplina] ||= { n: 0, ok: 0 }); o.n++; const sel = r.sel[id]; if (sel) { if (recordAnswer(id, sel, 'simulado', per)) { score++; o.ok++; } } });
  const res = { id: r.id, defId: r.defId, titulo: r.titulo, start: r.start, end, durSec: dur, limitSec: r.limitSec, qids: r.qids, sel: r.sel, score, total: r.qids.length, byDisc, estimado: r.estimado, auto };
  S.sims.push(res); if (S.sims.length > 60) S.sims.shift();
  S.simRun = null; log('simulado', `Simulado concluído: ${r.titulo} — ${score}/${res.total} (${pct(score, res.total)}%)`, 'resultado/' + r.id); save();
  go('resultado/' + r.id);
}

export function run() {
  const r = S.simRun;
  if (!r) return { title: 'Simulado', html: empty('timer', 'Nenhum simulado em andamento', 'Escolha um simulado para começar.', `<a class="btn primary" href="${href('simulados')}">Ver simulados</a>`) };
  const q = DB.q[r.qids[r.i]], total = r.qids.length, answered = Object.keys(r.sel).length;
  setLast('simulado', `Simulado em andamento: ${r.titulo}`);
  const html = `<div class="sim-bar"><div class="grow" style="flex:1;min-width:160px"><strong>${esc(r.titulo)}</strong><div class="small muted">${answered} de ${total} respondidas${r.estimado ? ' · formato estimado, não oficial' : ''}</div></div>
    ${r.limitSec ? `<span class="timer" id="timer" role="timer" aria-label="Tempo restante">--:--</span>` : `<span class="timer" id="timer" role="timer" aria-label="Tempo decorrido">--:--</span>`}<button class="btn primary sm" id="fin">Finalizar</button></div>
  <form class="q" id="qf"><div class="small muted" style="margin-bottom:8px">Questão ${r.i + 1} de ${total}</div>${renderQuestion(q, { sel: r.sel[q.id] || null, done: false })}
    <div class="q-actions"><button class="btn" type="button" id="prev" ${r.i ? '' : 'disabled'}>${icon('left')}Anterior</button><button class="btn" type="button" id="next" ${r.i + 1 < total ? '' : 'disabled'}>Próxima${icon('right')}</button>
      <button class="btn ${r.mark[q.id] ? 'on' : ''}" type="button" id="mark" aria-pressed="${!!r.mark[q.id]}">${icon('flag')}${r.mark[q.id] ? 'Marcada para revisão' : 'Marcar para revisão'}</button>
      ${r.sel[q.id] ? `<button class="btn ghost" type="button" id="clear">Limpar resposta</button>` : ''}</div></form>
  <div class="card mt"><div class="card-head"><h3>Navegação</h3><span class="right small muted">azul: respondida · ponto amarelo: marcada para revisão</span></div><div class="sim-nav">${r.qids.map((id, i) => `<button class="sim-n ${r.sel[id] ? 'ans' : ''} ${r.mark[id] ? 'mark' : ''} ${i === r.i ? 'cur' : ''}" data-go="${i}" aria-label="Questão ${i + 1}${r.sel[id] ? ', respondida' : ''}${r.mark[id] ? ', marcada para revisão' : ''}">${i + 1}</button>`).join('')}</div></div>`;
  return { title: 'Simulado', html, mount(root) {
    const tick = () => {
      const el = $('#timer'); if (!el || !S.simRun) return;
      const elapsed = (Date.now() - r.start) / 1000;
      if (r.limitSec) { const left = r.limitSec - elapsed; el.textContent = fmtDur(left); el.classList.toggle('low', left < 300); if (left <= 0) { clearInterval(iv); toast('Tempo esgotado. O simulado foi finalizado.'); finish(true); } }
      else el.textContent = fmtDur(elapsed);
    };
    const iv = setInterval(tick, 1000); tick();
    const move = (i) => { r.i = Math.max(0, Math.min(total - 1, i)); save(); refresh(); };
    $('#qf', root).addEventListener('change', (e) => { if (e.target.name === 'alt') { r.sel[q.id] = e.target.value; save(); refresh(); } });
    $('#prev', root).addEventListener('click', () => move(r.i - 1)); $('#next', root).addEventListener('click', () => move(r.i + 1));
    $('#mark', root).addEventListener('click', () => { if (r.mark[q.id]) delete r.mark[q.id]; else r.mark[q.id] = 1; save(); refresh(); });
    $('#clear', root)?.addEventListener('click', () => { delete r.sel[q.id]; save(); refresh(); });
    root.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) move(+b.dataset.go); });
    $('#fin', root).addEventListener('click', async () => {
      const open = total - Object.keys(r.sel).length, marked = Object.keys(r.mark).length;
      if (await confirmDialog('Finalizar o simulado?', `${open ? plural(open, 'questão ficou', 'questões ficaram') + ' sem resposta. ' : 'Todas as questões foram respondidas. '}${marked ? plural(marked, 'questão está marcada', 'questões estão marcadas') + ' para revisão. ' : ''}Depois de finalizar, as respostas não podem ser alteradas.`, 'Finalizar')) { clearInterval(iv); finish(); }
    });
    return () => clearInterval(iv);
  } };
}

export function result({ params }) {
  const h = S.sims.find((x) => x.id === params.id);
  if (!h) return { title: 'Resultado', html: empty('alert', 'Resultado não encontrado', 'Este simulado não está no histórico deste navegador.', `<a class="btn primary" href="${href('simulados')}">Ver simulados</a>`) };
  const qs = h.qids.map((id) => DB.q[id]).filter(Boolean), wrong = qs.filter((q) => h.sel[q.id] !== q.correta), blank = qs.filter((q) => !h.sel[q.id]).length;
  const wa = {}; wrong.forEach((q) => { wa[q.assunto] = (wa[q.assunto] || 0) + 1; });
  const rec = Object.entries(wa).sort((a, b) => b[1] - a[1]).slice(0, 4).flatMap(([a]) => DB.ass[a].materiais.slice(0, 2)).filter((v, i, arr) => arr.indexOf(v) === i).slice(0, 6);
  const bars = Object.entries(h.byDisc).map(([d, o]) => ({ label: discName(d), value: pct(o.ok, o.n), text: `${o.ok}/${o.n} (${pct(o.ok, o.n)}%)` }));
  const html = `<div class="page-head"><h1>Resultado do simulado</h1><p>${esc(h.titulo)} · ${fmtDateTime(h.end)}${h.auto ? ' · finalizado por tempo esgotado' : ''}${h.estimado ? ' · formato estimado, não oficial' : ''}</p></div>
  <div class="grid-4"><div class="stat"><div class="k">Nota</div><div class="v">${(h.score / h.total * 10).toFixed(1)}</div><div class="s">escala de 0 a 10</div></div><div class="stat"><div class="k">Acertos</div><div class="v">${h.score}/${h.total}</div><div class="s">${pct(h.score, h.total)}% de aproveitamento</div></div>
    <div class="stat"><div class="k">Tempo usado</div><div class="v">${fmtDur(h.durSec)}</div><div class="s">${h.limitSec ? 'limite de ' + fmtDur(h.limitSec) : 'sem limite'} · ${fmtDur(h.durSec / h.total)} por questão</div></div><div class="stat"><div class="k">Erros e em branco</div><div class="v">${wrong.length - blank} + ${blank}</div><div class="s">erradas + sem resposta</div></div></div>
  <div class="card mt"><h3>Desempenho por disciplina</h3>${barChart(bars, { title: 'Aproveitamento por disciplina no simulado', cols: ['Disciplina', 'Acertos'], ref: 70 })}<p class="tiny muted mb0">A linha tracejada marca 70%, referência usada no portal para indicar reforço.</p></div>
  ${rec.length ? `<h2 class="mt-lg">Materiais recomendados</h2><p class="muted">Escolhidos pelos assuntos com mais erros neste simulado: ${Object.keys(wa).slice(0, 4).map((a) => esc(assName(a))).join('; ')}.</p><div class="grid">${rec.map((id) => matCard(DB.mat[id])).join('')}</div>` : ''}
  <h2 class="mt-lg">Correção comentada</h2>
  <div class="card flat"><div class="sim-nav">${qs.map((q, i) => `<a class="sim-n ${h.sel[q.id] === q.correta ? 'ok' : 'no'}" href="#q-${i}" style="display:grid;place-items:center;text-decoration:none" data-jump="${i}" aria-label="Questão ${i + 1}: ${h.sel[q.id] === q.correta ? 'correta' : h.sel[q.id] ? 'errada' : 'sem resposta'}">${i + 1}</a>`).join('')}</div></div>
  <div class="mt" id="review">${qs.map((q, i) => { const sel = h.sel[q.id], ok = sel === q.correta; return `<details class="acc" id="q-${i}" data-q="${q.id}"><summary><span class="tag ${ok ? 'good' : 'bad'}">${icon(ok ? 'check' : 'x')}${ok ? 'Correta' : sel ? 'Errada' : 'Sem resposta'}</span><span class="grow" style="flex:1;min-width:0"><strong>${i + 1}.</strong> ${esc(q.enunciado.slice(0, 120))}${q.enunciado.length > 120 ? '…' : ''}</span></summary><div class="acc-body"></div></details>`; }).join('')}</div>
  <div class="row mt-lg">${wrong.length ? `<a class="btn primary" href="${href('sessao?ids=' + wrong.map((q) => q.id).join(',') + '&t=' + encodeURIComponent('Refazer erros do simulado'))}">Refazer as questões erradas</a>` : ''}<a class="btn" href="${href('simulados')}">Outros simulados</a><a class="btn" href="${href('desempenho')}">Meu desempenho</a></div>`;
  return { title: 'Resultado do simulado', html, mount(root) {
    const fill = (d) => { const b = $('.acc-body', d); if (b.dataset.ok) return; const q = DB.q[d.dataset.q], sel = h.sel[q.id] || null; b.innerHTML = `<div class="mt">${renderQuestion(q, { sel, done: true })}${feedback(q, sel)}</div>`; b.dataset.ok = 1; mountDiagrams(b); };
    $$('#review details', root).forEach((d) => d.addEventListener('toggle', () => { if (d.open) fill(d); }));
    root.addEventListener('click', (e) => { const a = e.target.closest('[data-jump]'); if (!a) return; e.preventDefault(); const d = $('#q-' + a.dataset.jump, root); d.open = true; fill(d); d.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  } };
}
