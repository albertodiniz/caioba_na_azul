// Central de estudos: índice de módulos, página de módulo, fórmulas e glossário.
import { $, $$, esc, icon, pct, plural, empty, callout, progress, lvlDots } from './ui.js';
import { DB, assName, discName } from './data.js';
import { S, markSeen, setLast, byGroup, levelFor } from './progress.js';
import { href } from './router.js';
import { matCard } from './materials.js';
import { diagram, mountDiagrams } from './diagrams.js';

export function index() {
  const g = byGroup((q) => q.assunto), seen = DB.modules.filter((m) => S.seen[m.id]).length;
  const html = `<div class="page-head"><h1>Central de estudos</h1><p>${DB.modules.length} módulos teóricos, um por assunto. Cada módulo traz definições, explicação, fórmulas, exemplos, diagramas, erros frequentes, pegadinhas, resumo, materiais e as questões do assunto.</p></div>
  <div class="card flat row"><label class="search"><span class="sr-only">Buscar módulo</span>${icon('search')}<input type="search" id="mq" placeholder="Buscar módulo ou tópico"></label><span class="small muted">${seen} de ${DB.modules.length} módulos abertos</span></div>
  ${DB.disciplinas.map((d) => `<section data-sec><h2 class="mt-lg"><span class="dot" style="background:${d.cor}"></span> ${esc(d.nome)}</h2><div class="grid">${d.assuntos.map((a) => { const m = DB.mod[a.modulo]; if (!m) return ''; const o = g[a.id];
    return `<a class="card link" href="${href('estudos/' + m.id)}" data-mod data-s="${esc((m.titulo + ' ' + m.subtopicos.join(' ')).toLowerCase())}"><div class="row between small muted"><span>${plural(a.total_questoes, 'questão', 'questões')}</span>${S.seen[m.id] ? `<span class="tag good">${icon('check')}Aberto</span>` : '<span class="tag">Novo</span>'}</div><h3 style="margin:8px 0 6px">${esc(m.titulo)}</h3><p class="small muted">${esc(m.subtopicos.slice(0, 3).join(' · '))}</p>${o ? `<div class="small muted" style="margin-bottom:4px">${pct(o.acertos, o.tentativas)}% de acerto em ${plural(o.tentativas, 'tentativa', 'tentativas')}</div>${progress(pct(o.acertos, o.tentativas), true)}` : '<div class="small muted">Ainda sem respostas neste assunto</div>'}</a>`; }).join('')}</div></section>`).join('')}`;
  return { title: 'Central de estudos', html, mount(root) {
    $('#mq', root).addEventListener('input', (e) => { const q = e.target.value.trim().toLowerCase(); $$('[data-mod]', root).forEach((c) => (c.hidden = q && !c.dataset.s.includes(q))); $$('[data-sec]', root).forEach((s) => (s.hidden = !$$('[data-mod]', s).some((c) => !c.hidden))); });
  } };
}

export function modulePage({ params }) {
  const m = DB.mod[params.id];
  if (!m) return { title: 'Módulo', html: empty('alert', 'Módulo não encontrado', 'O identificador não corresponde a nenhum módulo.', `<a class="btn primary" href="${href('estudos')}">Central de estudos</a>`) };
  markSeen(m.id); setLast('estudos/' + m.id, 'Módulo: ' + m.titulo);
  const qs = DB.qByAss[m.assunto] || [], mats = m.materiais.map((id) => DB.mat[id]).filter(Boolean), vids = mats.filter((x) => x.tipo === 'video'), docs = mats.filter((x) => x.tipo !== 'video');
  const o = byGroup((q) => q.assunto)[m.assunto], fcs = (DB.fcByAss[m.assunto] || []).length;
  const refs = {}; qs.forEach((q) => { const r = (refs[q.referencia.material] ||= new Set()); if (q.referencia.secao) r.add(q.referencia.secao); });
  const li = (arr) => `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`, ps = (arr) => arr.map((x) => `<p>${esc(x)}</p>`).join('');
  const secs = [
    ['Introdução', ps(m.introducao)],
    ['Definições fundamentais', m.definicoes.length ? `<dl class="defs">${m.definicoes.map((d) => `<div><dt>${esc(d.termo)}</dt><dd>${esc(d.texto)}</dd></div>`).join('')}</dl>` : '<p class="muted">Sem definições específicas.</p>'],
    ['Explicação detalhada', ps(m.explicacao)],
    ['Conceitos relacionados', m.relacionados.length ? `<div class="chips">${m.relacionados.map((r) => DB.mod[r]).filter(Boolean).map((r) => `<a class="btn sm" href="${href('estudos/' + r.id)}">${esc(r.titulo)}</a>`).join('')}</div>` : '<p class="muted">Sem módulos relacionados.</p>'],
    ['Fórmulas e unidades', m.formulas.length ? m.formulas.map((f) => `<div class="formula">${f.termo ? `<b>${esc(f.termo)}</b>` : ''}${esc(f.texto)}</div>`).join('') : '<p class="muted">Este assunto é conceitual e não depende de fórmulas.</p>'],
    ['Exemplos práticos', m.exemplos.length ? li(m.exemplos) : '<p class="muted">Veja os exemplos resolvidos nas questões do assunto.</p>'],
    ['Diagramas e ilustrações', m.diagramas.length ? m.diagramas.map(diagram).join('') : '<p class="muted">Este módulo não tem diagrama próprio.</p>'],
    ['Aplicações na aviação', ps(m.aplicacoes) || '<p class="muted">—</p>'],
    ['Erros conceituais frequentes', m.erros_frequentes.length ? li(m.erros_frequentes) : '<p class="muted">—</p>'],
    ['Pegadinhas de prova', m.pegadinhas.length ? callout('warn', li(m.pegadinhas), 'alert') : '<p class="muted">—</p>'],
    ['Resumo para revisão', callout('good', li(m.resumo), 'bulb')],
    ['Videoaulas recomendadas', vids.length ? `<p class="small muted">Vídeos localizados por busca. Só o título foi conferido; o conteúdo não foi assistido.</p><div class="grid">${vids.map(matCard).join('')}</div>` : '<p class="muted">Nenhuma videoaula específica foi localizada para este assunto na pesquisa. Use os documentos abaixo.</p>'],
    ['Documentos e PDFs relacionados', docs.length ? `<div class="grid">${docs.map(matCard).join('')}</div>` : '<p class="muted">Nenhum documento cadastrado.</p>'],
    ['Referências técnicas', Object.keys(refs).length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Documento</th><th>Seções citadas nas questões</th></tr></thead><tbody>${Object.entries(refs).map(([id, s]) => `<tr><td><a href="${href('material/' + id)}">${esc(DB.mat[id].titulo)}</a></td><td>${[...s].map(esc).join('; ') || '—'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">—</p>'],
    ['Questões disponíveis', `<div class="grid-4"><div class="stat"><div class="k">Questões do assunto</div><div class="v">${qs.length}</div></div><div class="stat"><div class="k">Respondidas</div><div class="v">${o?.questoes || 0}</div></div><div class="stat"><div class="k">Acerto</div><div class="v">${o ? pct(o.acertos, o.tentativas) + '%' : '—'}</div></div><div class="stat"><div class="k">Seu nível atual</div><div class="v" style="font-size:1rem;padding-top:8px">${lvlDots(levelFor(m.assunto))}</div></div></div>
      <div class="row mt"><a class="btn primary" href="${href('sessao?ass=' + m.assunto + '&n=10')}">${icon('play')}Praticar 10 questões</a><a class="btn" href="${href('sessao?ass=' + m.assunto + '&n=' + qs.length)}">Praticar todas as ${qs.length}</a>${fcs ? `<a class="btn" href="${href('flashcards?ass=' + m.assunto)}">${icon('cards')}${plural(fcs, 'flashcard', 'flashcards')}</a>` : ''}</div>`],
  ];
  const html = `<div class="row small muted"><a href="${href('estudos')}">Central de estudos</a><span>›</span><span>${esc(discName(m.disciplina))}</span></div>
  <div class="page-head mt"><h1>${esc(m.titulo)}</h1><div class="chips">${m.subtopicos.map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</div></div>
  <nav class="toc" aria-label="Seções do módulo">${secs.map((s, i) => `<button class="btn sm" data-scroll="s${i + 1}">${i + 1}. ${s[0]}</button>`).join('')}</nav>
  <article class="card mod">${secs.map((s, i) => `<section id="s${i + 1}"><h2><span class="n">${i + 1}</span>${s[0]}</h2>${s[1]}</section>`).join('')}</article>`;
  return { title: m.titulo, html, mount(root) {
    mountDiagrams(root);
    root.addEventListener('click', (e) => { const b = e.target.closest('[data-scroll]'); if (b) { const el = $('#' + b.dataset.scroll, root); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  } };
}

export function formulas() {
  const html = `<div class="page-head"><h1>Fórmulas e conceitos</h1><p>${DB.formulas.length} fórmulas e relações usadas nas questões, com os conceitos-chave de cada assunto. Abra o módulo para ver a dedução e os exemplos.</p></div>
  ${DB.disciplinas.map((d) => { const mods = d.assuntos.map((a) => DB.mod[a.modulo]).filter(Boolean); return `<h2 class="mt-lg"><span class="dot" style="background:${d.cor}"></span> ${esc(d.nome)}</h2><div class="grid-2">${mods.map((m) => `<div class="card"><div class="card-head"><h3>${esc(m.titulo)}</h3><a class="right small" href="${href('estudos/' + m.id)}">Módulo</a></div>${m.formulas.map((f) => `<div class="formula">${f.termo ? `<b>${esc(f.termo)}</b>` : ''}${esc(f.texto)}</div>`).join('')}<ul class="small">${m.resumo.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></div>`).join('')}</div>`; }).join('')}`;
  return { title: 'Fórmulas e conceitos', html };
}

export function glossary() {
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase(), letters = [...new Set(DB.glossary.map((g) => norm(g.termo)[0]).filter((c) => /[A-Z0-9]/.test(c)))].sort();
  const html = `<div class="page-head"><h1>Glossário aeronáutico</h1><p>${DB.glossary.length} termos e siglas usados no portal. Cada termo leva ao módulo em que é explicado.</p></div>
  <div class="card flat"><label class="search" style="display:block"><span class="sr-only">Buscar termo</span>${icon('search')}<input type="search" id="gq" placeholder="Buscar termo ou definição"></label><div class="az" id="az">${letters.map((l) => `<a href="#" data-l="${l}">${l}</a>`).join('')}</div></div>
  <p class="small muted mt" id="gcount" aria-live="polite"></p>
  <dl class="defs" id="gl">${DB.glossary.map((g) => `<div data-g data-l="${norm(g.termo)[0]}" data-s="${esc((g.termo + ' ' + g.definicao).toLowerCase())}"><dt>${esc(g.termo)}</dt><dd>${esc(g.definicao)} <a class="small nowrap" href="${href('estudos/' + g.modulo)}">${esc(assName(g.assunto))} ›</a></dd></div>`).join('')}</dl>`;
  return { title: 'Glossário aeronáutico', html, mount(root) {
    const apply = () => { const q = $('#gq', root).value.trim().toLowerCase(); let n = 0; $$('[data-g]', root).forEach((el) => { el.hidden = q && !el.dataset.s.includes(q); if (!el.hidden) n++; }); $('#gcount', root).textContent = `${plural(n, 'termo', 'termos')}.`; };
    $('#gq', root).addEventListener('input', apply); apply();
    $('#az', root).addEventListener('click', (e) => { const a = e.target.closest('[data-l]'); if (!a) return; e.preventDefault(); $('#gq', root).value = ''; apply(); $(`[data-g][data-l="${a.dataset.l}"]`, root)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  } };
}
