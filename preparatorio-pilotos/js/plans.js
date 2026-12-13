// Planos de estudo de 7, 15 e 30 dias, com checklist, revisões espaçadas e recomendações.
import { $, esc, icon, pct, plural, fmtDate, callout, progress, today, DAY } from './ui.js';
import { DB, assName } from './data.js';
import { S, save, planState, togglePlanItem, weakSubjects, dueReviews, byGroup, log } from './progress.js';
import { go, href, refresh } from './router.js';

function items(p, d) {
  const k = (s) => `d${d.dia}:${s}`, ass = d.assuntos.join(','), out = [];
  d.modulos.forEach((id) => DB.mod[id] && out.push({ key: k('mod:' + id), grupo: 'Módulos teóricos', html: `Estudar o módulo <a href="${href('estudos/' + id)}">${esc(DB.mod[id].titulo)}</a>` }));
  d.videos.forEach((id) => DB.mat[id] && out.push({ key: k('vid:' + id), grupo: 'Videoaulas', html: `Assistir a <a href="${esc(DB.mat[id].url)}" target="_blank" rel="noopener noreferrer">${esc(DB.mat[id].titulo)}</a>` }));
  d.documentos.forEach((id) => DB.mat[id] && out.push({ key: k('doc:' + id), grupo: 'Leituras', html: `Consultar <a href="${href('material/' + id)}">${esc(DB.mat[id].titulo)}</a>` }));
  if (d.questoes) out.push({ key: k('q'), grupo: 'Questões', html: `Resolver ${d.questoes} questões dos assuntos do dia · <a href="${href('sessao?ass=' + ass + '&n=' + d.questoes + '&t=' + encodeURIComponent(p.titulo + ' — dia ' + d.dia))}">iniciar</a>` });
  if (d.revisoes.length) out.push({ key: k('rev'), grupo: 'Revisões programadas', html: `Revisão espaçada (dias anteriores: D−1, D−3, D−7 e D−14): ${d.revisoes.slice(0, 6).map((a) => esc(assName(a))).join('; ')} · <a href="${href('sessao?ass=' + d.revisoes.join(',') + '&n=12&t=' + encodeURIComponent('Revisão espaçada — dia ' + d.dia))}">revisar com 12 questões</a>` });
  if (d.flashcards) out.push({ key: k('fc'), grupo: 'Flashcards', html: `Revisar ${d.flashcards} flashcards · <a href="${href('flashcards?ass=' + ass + '&n=' + d.flashcards)}">abrir</a>` });
  if (d.simulado) { const s = DB.sims.predefinidos.find((x) => x.id === d.simulado); out.push({ key: k('sim'), grupo: 'Simulado', html: `Fazer o ${esc(s ? s.titulo : 'simulado')} (40 questões, 60 minutos) · <a href="${href('simulados')}">abrir simulados</a>` }); }
  return out;
}

export function page({ params }) {
  const id = params.id || S.planSel || 'plano-7', p = DB.plans.find((x) => x.id === id) || DB.plans[0], st = planState(p.id);
  S.planSel = p.id; save();
  const all = p.dias.map((d) => items(p, d)), tot = all.flat().length, done = all.flat().filter((i) => st.feito[i.key]).length;
  const g = byGroup((q) => q.assunto), weak = weakSubjects(), due = dueReviews().length;
  const firstOpen = all.findIndex((its) => its.some((i) => !st.feito[i.key]));
  const dayDate = (n) => (st.inicio ? fmtDate(new Date(st.inicio + 'T12:00:00').getTime() + (n - 1) * DAY) : null);
  const html = `<div class="page-head"><h1>Plano de estudos</h1><p>Três roteiros prontos. Marque as atividades concluídas; o progresso fica salvo neste navegador. As revisões de cada dia retomam os assuntos estudados 1, 3, 7 e 14 dias antes.</p></div>
  <div class="tabs" role="tablist">${DB.plans.map((x) => `<a class="tab" role="tab" aria-selected="${x.id === p.id}" href="${href('plano/' + x.id)}">${esc(x.titulo)}</a>`).join('')}</div>
  <div class="card"><div class="row between"><div><h2 class="mb0">${esc(p.titulo)}</h2><p class="muted mb0">${esc(p.descricao)}</p></div>
    <label class="row small">Início <input type="date" id="inicio" value="${st.inicio || ''}" style="width:auto"></label></div>
    <div class="row mt"><div style="flex:1;min-width:200px">${progress(pct(done, tot), false, 'Progresso do plano')}</div><strong>${pct(done, tot)}%</strong><span class="small muted">${done} de ${tot} atividades</span>${st.inicio ? '' : `<button class="btn sm primary" id="start">Iniciar hoje</button>`}</div></div>
  ${weak.length || due ? `<div class="mt">${callout('warn', `<p><strong>Recomendações pelo seu desempenho.</strong> ${due ? `Há ${plural(due, 'revisão vencida', 'revisões vencidas')} no <a href="${href('erros')}">caderno de erros</a>. ` : ''}${weak.length ? `Assuntos abaixo de 70% de acerto: ${weak.slice(0, 4).map((w) => `<a href="${href('estudos/mod-' + w.ass)}">${esc(assName(w.ass))}</a> (${Math.round(w.taxa * 100)}%)`).join('; ')}. <a href="${href('sessao?modo=reforco&n=15')}">Iniciar sessão de reforço</a>.` : ''}</p>`, 'target')}</div>` : ''}
  <div class="mt-lg">${p.dias.map((d, i) => {
    const its = all[i], dn = its.filter((x) => st.feito[x.key]).length, complete = dn === its.length;
    let tent = 0, ac = 0; d.assuntos.forEach((a) => { tent += g[a]?.tentativas || 0; ac += g[a]?.acertos || 0; });
    const crit = tent >= 5 ? (ac / tent >= 0.7 ? `<span class="tag good">${icon('check')}${pct(ac, tent)}% de acerto nos assuntos do dia</span>` : `<span class="tag warn">${icon('alert')}${pct(ac, tent)}% de acerto: reforço recomendado</span>`) : '<span class="tag">Ainda sem respostas suficientes para avaliar</span>';
    const groups = [...new Set(its.map((x) => x.grupo))];
    return `<details class="acc" ${i === firstOpen ? 'open' : ''}><summary><span class="tag ${complete ? 'good' : ''}">${complete ? icon('check') : ''}Dia ${d.dia}</span><div style="flex:1;min-width:0"><strong>${esc(d.titulo)}</strong><div class="small muted">${dayDate(d.dia) ? dayDate(d.dia) + ' · ' : ''}${Math.floor(d.tempo_min / 60)} h ${d.tempo_min % 60 ? (d.tempo_min % 60) + ' min' : ''} estimados · ${dn}/${its.length} atividades</div></div></summary>
    <div class="acc-body"><div class="grid-2 mt"><div>${groups.map((gr) => `<h4 class="sec-title" style="margin-top:12px">${gr}</h4>${its.filter((x) => x.grupo === gr).map((x) => `<label class="check ${st.feito[x.key] ? 'done' : ''}"><input type="checkbox" data-key="${esc(x.key)}" ${st.feito[x.key] ? 'checked' : ''}><span>${x.html}</span></label>`).join('')}`).join('')}</div>
      <div><h4 class="sec-title" style="margin-top:12px">Assuntos prioritários</h4><div class="chips">${d.assuntos.map((a) => `<span class="tag">${esc(assName(a))}</span>`).join('')}</div>
        <h4 class="sec-title">Metas de aprendizagem</h4><ul>${d.metas.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
        <h4 class="sec-title">Critério de domínio</h4><p>${esc(d.criterio)}</p><p>${crit}</p></div></div></div></details>`;
  }).join('')}</div>
  <div class="row mt"><button class="btn danger sm" id="clear">Limpar as marcações deste plano</button></div>`;
  return { title: 'Plano de estudos', html, mount(root) {
    root.addEventListener('change', (e) => {
      if (e.target.dataset.key) { togglePlanItem(p.id, e.target.dataset.key, e.target.checked); e.target.closest('.check').classList.toggle('done', e.target.checked); if (!st.inicio) { st.inicio = today(); save(); } }
      if (e.target.id === 'inicio') { st.inicio = e.target.value || null; save(); refresh(); }
    });
    $('#start', root)?.addEventListener('click', () => { st.inicio = today(); log('plano', `Plano iniciado: ${p.titulo}`); save(); refresh(); });
    $('#clear', root).addEventListener('click', () => { st.feito = {}; st.inicio = null; save(); refresh(); });
  } };
}
// Próxima atividade pendente do plano em uso (para o dashboard).
export function nextPlanItem() {
  const id = S.planSel; if (!id || !S.plan[id]?.inicio) return null;
  const p = DB.plans.find((x) => x.id === id); if (!p) return null;
  for (const d of p.dias) { const it = items(p, d).find((i) => !S.plan[id].feito[i.key]); if (it) return { plano: p, dia: d, item: it }; }
  return null;
}
