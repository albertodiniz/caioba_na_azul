// Explicação do gabarito: por que cada resposta é a correta, por que as outras não são,
// em que fonte isso foi conferido e o que foi corrigido na checagem.
import { $, $$, esc, icon, fmtDate, plural, empty, callout, STATUS, lvlDots } from './ui.js';
import { DB, assName, discName, anyQ } from './data.js';
import { go, href } from './router.js';

const PER = 20;
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const mcls = (q) => (STATUS[q.verificacao?.metodo || q.status_validacao] || STATUS.tecnica)[1];
const mlabel = (q) => q.verificacao?.rotulo || (STATUS[q.status_validacao] || STATUS.tecnica)[0];
const cut = (s, n) => (s.length > n ? s.slice(0, n) + '…' : s);
const rewritten = (id) => DB.check.reescritas.includes(id);

// Bloco "Como este gabarito foi conferido"
export function verifBlock(q) {
  const v = q.verificacao;
  if (!v) return callout('warn', '<p>Esta questão ainda não tem registro de checagem.</p>', 'alert');
  const m = v.material && DB.mat[v.material];
  return `<dl class="kv gab-kv"><dt>Método</dt><dd><span class="tag ${mcls(q)}">${esc(v.rotulo)}</span></dd>
    ${m ? `<dt>Onde foi conferido</dt><dd><a href="${href('material/' + m.id)}">${esc(m.titulo)}</a>${v.local ? ' — ' + esc(v.local) : ''}<br><a class="small" href="${esc(m.url)}" target="_blank" rel="noopener">Abrir a fonte original ${icon('external')}</a></dd>` : ''}
    <dt>O que foi conferido</dt><dd>${esc(v.nota)}</dd>
    ${v.alteracao ? `<dt>O que foi corrigido</dt><dd><strong>${esc(v.alteracao)}</strong></dd>` : ''}
    <dt>Data da checagem</dt><dd>${fmtDate(v.data + 'T12:00:00')}</dd></dl>`;
}

// Corpo completo da explicação, usado na aba da questão respondida e nas páginas do menu.
export function gabaritoBody(q) {
  const right = q.alternativas.find((a) => a.id === q.correta);
  return `<div class="fb-sec gab-first"><h3>Explicação técnica</h3>
      <p class="gab-key"><span class="tag good">${icon('check')}Gabarito: ${q.correta}</span> ${esc(right.texto)}</p>
      <p>${esc(q.explicacao)}</p>
      ${q.resolucao ? `<ol class="steps">${q.resolucao.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
      ${q.pegadinha ? callout('warn', `<p><strong>Pegadinha.</strong> ${esc(q.pegadinha)}</p>`, 'alert') : ''}</div>
    <div class="fb-sec"><h3>Análise das alternativas</h3><ul>${q.alternativas.map((a) => `<li><strong>${a.id})</strong> ${esc(a.texto)} — ${a.id === q.correta ? '<strong>correta.</strong>' : esc(q.explicacao_alternativas[a.id] || '')}</li>`).join('')}</ul></div>
    <div class="fb-sec"><h3>Como este gabarito foi conferido</h3>${verifBlock(q)}</div>`;
}

const altsStatic = (q) => `<ol class="gab-alts" aria-label="Alternativas">${q.alternativas.map((a) => `<li class="${a.id === q.correta ? 'ok' : ''}"><span class="letter">${a.id}</span><span class="txt">${esc(a.texto)}${a.id === q.correta ? `<span class="mark">${icon('check')}Alternativa correta</span>` : ''}</span></li>`).join('')}</ol>`;
const baseText = (q) => (q.texto_base ? `<div class="q-base"><small>${esc(q.texto_base.tipo)} · ${esc(q.texto_base.origem)}</small>${esc(q.texto_base.conteudo)}</div>` : '');

function filtered(f) {
  const words = norm(f.q).split(/\s+/).filter(Boolean);
  return DB.questions.filter((q) => (!f.d || q.disciplina === f.d) && (!f.a || q.assunto === f.a)
    && (!f.m || q.verificacao?.metodo === f.m) && (!f.c || q.verificacao?.alteracao)
    && (!words.length || words.every((w) => norm(q.id + ' ' + q.enunciado + ' ' + q.alternativas.map((a) => a.texto).join(' ') + ' ' + (q.verificacao?.nota || '') + ' ' + (q.verificacao?.documento || '')).includes(w))));
}
const qs = (f, over = {}) => { const o = { ...f, ...over }, p = new URLSearchParams(); Object.entries(o).forEach(([k, v]) => { if (v && !(k === 'p' && +v === 1)) p.set(k, v); }); const s = p.toString(); return 'gabarito' + (s ? '?' + s : ''); };

export function page({ query }) {
  const c = DB.check, f = { d: query.d || '', a: query.a || '', m: query.m || '', c: query.c ? '1' : '', q: query.q || '', p: Math.max(1, +query.p || 1) };
  if (f.a && f.d && DB.ass[f.a]?.disciplina !== f.d && !DB.disc[f.d]?.assuntos.some((a) => a.id === f.a)) f.a = '';
  const list = filtered(f), pages = Math.max(1, Math.ceil(list.length / PER)); f.p = Math.min(f.p, pages);
  const slice = list.slice((f.p - 1) * PER, f.p * PER), active = f.d || f.a || f.m || f.c || f.q;
  const byM = Object.fromEntries(c.metodos.map((m) => [m.id, m.total]));
  const ass = (f.d ? [DB.disc[f.d]] : DB.disciplinas).filter(Boolean);
  const html = `<div class="page-head"><h1>Explicação do gabarito</h1><p>Todas as ${c.total} questões do banco passaram por uma checagem do gabarito em ${fmtDate(c.data + 'T12:00:00')}. Para cada uma, esta página mostra por que a alternativa é a correta, por que as outras não são, em que fonte isso foi conferido e o que foi corrigido.</p></div>
  ${callout('warn', '<p><strong>Esta página mostra as respostas.</strong> Cada questão fica fechada até você abrir. Se quiser tentar antes, use o botão <em>Responder esta questão</em>.</p>', 'alert')}
  <div class="grid-4 mt"><div class="stat"><div class="k">Questões conferidas</div><div class="v">${c.com_registro}/${c.total}</div><div class="s">uma por uma</div></div>
    <div class="stat"><div class="k">Em fonte aberta na checagem</div><div class="v">${byM.fonte + byM.manual + byM.anterior}</div><div class="s">${byM.fonte} em fonte oficial · ${byM.manual} em manual · ${byM.anterior} em edição anterior</div></div>
    <div class="stat"><div class="k">Cálculos refeitos</div><div class="v">${byM.calculo}</div><div class="s">com as alternativas erradas</div></div>
    <div class="stat"><div class="k">Corrigidas na checagem</div><div class="v">${c.corrigidas.length}</div><div class="s">${plural(c.reescritas.length, 'reescrita', 'reescritas')} · <a href="${href(qs({}, { c: '1' }))}">ver a lista</a></div></div></div>
  <details class="acc mt" id="legend"><summary><strong>O que significa cada selo e o que não foi possível conferir</strong></summary><div class="acc-body">
    <div class="table-wrap mt"><table class="table"><thead><tr><th>Selo</th><th>Significado</th><th class="num">Questões</th></tr></thead><tbody>${c.metodos.map((m) => `<tr><td><span class="tag ${STATUS[m.id][1]}">${esc(m.rotulo)}</span></td><td>${esc(m.descricao)}</td><td class="num"><a href="${href(qs({}, { m: m.id }))}">${m.total}</a></td></tr>`).join('')}
      <tr><td><span class="tag warn">${STATUS.pendente[0]}</span></td><td>Fontes divergentes ou norma que não pôde ser lida. Ficam fora do banco, dos simulados e das estatísticas: ${c.pendentes.map((p) => `<a href="${href('gabarito/' + p.id)}">${p.id}</a>`).join(', ')}.</td><td class="num">${c.pendentes.length}</td></tr></tbody></table></div>
    <div class="table-wrap mt"><table class="table"><thead><tr><th>Disciplina</th>${c.metodos.map((m) => `<th class="num">${esc(m.rotulo.replace('Conferida em ', '').replace('Revisão técnica, sem fonte aberta', 'sem fonte aberta').replace('Cálculo refeito', 'cálculo'))}</th>`).join('')}<th class="num">Total</th></tr></thead><tbody>${c.por_disciplina.map((d) => `<tr><td>${esc(d.nome)}</td>${c.metodos.map((m) => `<td class="num">${d[m.id]}</td>`).join('')}<td class="num"><strong>${d.total}</strong></td></tr>`).join('')}</tbody></table></div>
    <h4 class="sec-title">Limites desta checagem</h4><ul>${c.limites.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div></details>
  <form class="card mt" id="gf" role="search" aria-label="Filtrar explicações">
    <div class="gab-filters">
      <label class="field"><span>Disciplina</span><select name="d"><option value="">Todas</option>${DB.disciplinas.map((d) => `<option value="${d.id}" ${f.d === d.id ? 'selected' : ''}>${esc(d.nome)} (${d.total_questoes})</option>`).join('')}</select></label>
      <label class="field"><span>Assunto</span><select name="a"><option value="">Todos</option>${ass.map((d) => `<optgroup label="${esc(d.nome)}">${d.assuntos.map((a) => `<option value="${a.id}" ${f.a === a.id ? 'selected' : ''}>${esc(a.nome)} (${a.total_questoes})</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label class="field"><span>Como foi conferida</span><select name="m"><option value="">Todos os métodos</option>${c.metodos.map((m) => `<option value="${m.id}" ${f.m === m.id ? 'selected' : ''}>${esc(m.rotulo)} (${m.total})</option>`).join('')}</select></label>
      <label class="field"><span>Buscar por código ou palavra</span><input type="search" name="q" value="${esc(f.q)}" placeholder="Ex.: MET-0074, stopway, RVR"></label>
    </div>
    <div class="row"><label class="chip"><input type="checkbox" name="c" value="1" ${f.c ? 'checked' : ''}><span>Somente as corrigidas nesta checagem · ${c.corrigidas.length}</span></label><button class="btn primary sm" type="submit">${icon('search')}Filtrar</button>${active ? `<a class="btn sm ghost" href="${href('gabarito')}">Limpar filtros</a>` : ''}<span class="muted small right" aria-live="polite">${plural(list.length, 'questão', 'questões')}${pages > 1 ? ` · página ${f.p} de ${pages}` : ''}</span></div>
  </form>
  <div class="mt" id="gl">${slice.map((q) => `<details class="acc" data-q="${q.id}"><summary><div class="grow" style="flex:1;min-width:0"><div class="row small muted"><span class="mono">${q.id}</span><span>${esc(discName(q.disciplina))} · ${esc(assName(q.assunto))}</span><span class="tag ${mcls(q)}">${esc(mlabel(q))}</span>${q.verificacao?.alteracao ? `<span class="tag info">${rewritten(q.id) ? 'Reescrita' : 'Corrigida'} na checagem</span>` : ''}</div><div>${esc(cut(q.enunciado, 170))}</div></div></summary><div class="acc-body"></div></details>`).join('')
    || empty('search', 'Nenhuma questão encontrada', 'Nenhuma questão corresponde aos filtros escolhidos.', `<a class="btn primary" href="${href('gabarito')}">Limpar filtros</a>`)}</div>
  ${pages > 1 ? `<nav class="pager" aria-label="Paginação">${f.p > 1 ? `<a class="btn" href="${href(qs(f, { p: f.p - 1 }))}">${icon('left')}Anterior</a>` : '<span></span>'}<span class="small muted">Página ${f.p} de ${pages}</span>${f.p < pages ? `<a class="btn" href="${href(qs(f, { p: f.p + 1 }))}">Próxima${icon('right')}</a>` : '<span></span>'}</nav>` : ''}`;
  return { title: 'Explicação do gabarito', html, mount(root) {
    const form = $('#gf', root);
    const submit = (keepSubject = true) => { const fd = new FormData(form); go(qs({ d: fd.get('d'), a: keepSubject ? fd.get('a') : '', m: fd.get('m'), c: fd.get('c') ? '1' : '', q: (fd.get('q') || '').trim() })); };
    form.addEventListener('submit', (e) => { e.preventDefault(); submit(); });
    form.addEventListener('change', (e) => { if (e.target.name === 'q') return; submit(e.target.name !== 'd'); });
    const fill = (d) => { const b = $('.acc-body', d); if (b.dataset.ok) return; const q = DB.q[d.dataset.q];
      b.innerHTML = `<div class="mt">${baseText(q)}<p class="q-stem">${esc(q.enunciado)}</p>${altsStatic(q)}</div>${gabaritoBody(q)}
        <div class="row mt"><a class="btn sm primary" href="${href('questao/' + q.id)}">${icon('help')}Responder esta questão</a><a class="btn sm" href="${href('gabarito/' + q.id)}">Abrir em página própria</a><a class="btn sm" href="${href('estudos/' + q.modulo)}">${icon('book')}Estudar a teoria</a></div>`;
      b.dataset.ok = 1; };
    $$('#gl details', root).forEach((d) => d.addEventListener('toggle', () => { if (d.open) fill(d); }));
  } };
}

export function one({ params }) {
  const q = anyQ(params.id);
  if (!q) return { title: 'Explicação do gabarito', html: empty('alert', 'Questão não encontrada', `Não existe questão com o identificador ${params.id}.`, `<a class="btn primary" href="${href('gabarito')}">Explicação do gabarito</a>`) };
  const pend = !!DB.pq[q.id], arr = DB.qByDisc[q.disciplina] || [], i = arr.findIndex((x) => x.id === q.id);
  const prev = i > 0 ? arr[i - 1] : null, next = i >= 0 && i < arr.length - 1 ? arr[i + 1] : null;
  const st = STATUS[q.verificacao?.metodo] || STATUS.tecnica;
  const html = `<div class="row between" style="margin-bottom:12px"><a class="btn sm ghost" href="${href('gabarito' + (pend ? '' : '?d=' + q.disciplina))}">${icon('left')}Todas as explicações</a><div class="row">${prev ? `<a class="btn sm" href="${href('gabarito/' + prev.id)}" aria-label="Explicação anterior: ${prev.id}">${icon('left')}${prev.id}</a>` : ''}${next ? `<a class="btn sm" href="${href('gabarito/' + next.id)}" aria-label="Próxima explicação: ${next.id}">${next.id}${icon('right')}</a>` : ''}</div></div>
  ${pend ? callout('warn', '<p><strong>Validação pendente.</strong> Esta questão está fora do banco, dos simulados e das estatísticas. O registro abaixo explica o que falta conferir.</p>', 'alert') + '<div class="mt"></div>' : ''}
  <div class="q"><div class="q-meta"><span class="id">${q.id}</span><span class="tag"><span class="dot" style="background:${DB.disc[q.disciplina].cor}"></span>${esc(discName(q.disciplina))}</span><span class="tag">${esc(assName(q.assunto))}</span><span class="tag">${esc(q.subassunto)}</span>${lvlDots(q.nivel)}<span class="tag ${pend ? 'warn' : st[1]}">${esc(pend ? STATUS.pendente[0] : mlabel(q))}</span>${q.verificacao?.alteracao ? `<span class="tag info">${rewritten(q.id) ? 'Reescrita' : 'Corrigida'} na checagem</span>` : ''}</div>
    ${baseText(q)}<div class="q-stem">${esc(q.enunciado)}</div>${altsStatic(q)}
    ${gabaritoBody(q)}
    <div class="row mt"><a class="btn primary" href="${href('questao/' + q.id)}">${icon('help')}Responder esta questão</a><a class="btn" href="${href('estudos/' + q.modulo)}">${icon('book')}Estudar a teoria</a>${pend ? '' : `<a class="btn" href="${href('sessao?ass=' + q.assunto + '&n=10')}">Mais questões deste assunto</a>`}</div></div>`;
  return { title: `Explicação do gabarito · ${q.id}`, html };
}
