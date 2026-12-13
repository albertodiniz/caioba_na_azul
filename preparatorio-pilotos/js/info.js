// Páginas informativas: relatos dos candidatos, avaliação técnica, atualizações normativas e sobre o portal.
import { $, $$, esc, icon, plural, fmtDate, empty, callout, confirmDialog, toast, RSTATUS, STATUS, barChart } from './ui.js';
import { DB, assName, discName, anyQ } from './data.js';
import { S, save, log, exportState, importState, resetState, storageAvailable } from './progress.js';
import { href, refresh } from './router.js';
import { matCard } from './materials.js';

export function reports({ query }) {
  const tab = query.tab === 'pendentes' ? 'pendentes' : 'relatos', counts = {};
  DB.reports.forEach((r) => (counts[r.status] = (counts[r.status] || 0) + 1));
  const labels = Object.fromEntries(DB.reports.map((r) => [r.status, r.status_rotulo]));
  const tabs = `<div class="tabs" role="tablist"><a class="tab" role="tab" aria-selected="${tab === 'relatos'}" href="${href('relatos')}">Relatos (${DB.reports.length})</a><a class="tab" role="tab" aria-selected="${tab === 'pendentes'}" href="${href('relatos?tab=pendentes')}">Validação pendente (${DB.pending.length})</a></div>`;
  if (tab === 'pendentes') {
    const html = `<div class="page-head"><h1>Questões relatadas por candidatos</h1></div>${tabs}
    ${callout('warn', '<p>Estas questões têm divergência não resolvida entre fontes ou dependem de norma cujo texto oficial não pôde ser lido. Elas ficam fora do banco, dos simulados e das estatísticas. Você pode abri-las para estudar o que se sabe até aqui.</p>', 'alert')}
    <div class="mt">${DB.pending.map((q) => `<div class="card mt"><div class="row small muted"><span class="mono">${q.id}</span><span class="tag warn">Validação pendente</span><span class="tag">${esc(assName(q.assunto))}</span></div><p class="mt"><strong>${esc(q.enunciado)}</strong></p><p class="muted">${esc(q.explicacao)}</p><div class="row"><a class="btn sm primary" href="${href('questao/' + q.id)}">Abrir a questão</a><a class="btn sm" href="${href('atualizacoes')}">Ver atualizações normativas</a></div></div>`).join('')}</div>`;
    return { title: 'Questões relatadas por candidatos', html };
  }
  const html = `<div class="page-head"><h1>Questões relatadas por candidatos</h1><p>Os ${DB.reports.length} itens recebidos de candidatos, exatamente como foram escritos, com a validação técnica de cada um. Relatos de memória não são gabarito oficial.</p></div>${tabs}
  ${callout('', `<p><strong>Limitações da amostra.</strong> Os relatos vieram em três blocos, de pelo menos três candidatos. Os itens 10 a 28 e o item 31 não foram recebidos, e vários enunciados chegaram truncados. O texto reconstruído aparece sempre separado do relato original.</p>`)}
  <div class="chips mt" id="rf"><label class="chip"><input type="radio" name="st" value="" checked><span>Todos · ${DB.reports.length}</span></label>${Object.entries(counts).map(([s, n]) => `<label class="chip"><input type="radio" name="st" value="${s}"><span>${esc(labels[s])} · ${n}</span></label>`).join('')}</div>
  <div class="mt" id="rl">${DB.reports.map((r) => `<details class="acc" data-st="${r.status}"><summary><span class="tag info mono">${r.id}</span><span class="tag ${RSTATUS[r.status]}">${esc(r.status_rotulo)}</span><span style="flex:1;min-width:0">${esc(r.original.slice(0, 110))}${r.original.length > 110 ? '…' : ''}<span class="small muted" style="display:block">${esc(discName(r.disciplina))} · ${esc(assName(r.assunto))}</span></span></summary>
    <div class="acc-body"><h4 class="sec-title">Relato original</h4><blockquote class="orig">${esc(r.original)}</blockquote>
      <dl class="kv"><dt>Resposta lembrada pelo candidato</dt><dd>${r.resposta_candidato ? esc(r.resposta_candidato) : '<span class="muted">Não registrada</span>'}</dd>
        ${r.reconstruido ? `<dt>Enunciado reconstruído pelo portal</dt><dd>${esc(r.reconstruido)}</dd>` : ''}<dt>Confiabilidade do relato</dt><dd>${esc(r.confiabilidade)}</dd></dl>
      <h4 class="sec-title">Validação técnica</h4><p>${esc(r.validacao)}</p>
      <h4 class="sec-title">Resposta fundamentada</h4>${callout(r.status === 'incorreta' ? 'bad' : r.status === 'validada' ? 'good' : 'warn', `<p>${esc(r.resposta_fundamentada)}</p>`, r.status === 'validada' ? 'check' : 'info')}
      ${r.pegadinha ? `<h4 class="sec-title">Pegadinha</h4><p>${esc(r.pegadinha)}</p>` : ''}
      <h4 class="sec-title">Referências</h4><div class="grid">${r.materiais.map((id) => matCard(DB.mat[id])).join('')}</div>
      <h4 class="sec-title">Questões no portal</h4><div class="row">${r.questoes.map((id) => { const q = anyQ(id); return q ? `<a class="btn sm ${DB.pq[id] ? '' : 'primary'}" href="${href('questao/' + id)}">${icon('help')}${id}${DB.pq[id] ? ' (validação pendente)' : ''}</a>` : ''; }).join('')}<a class="btn sm" href="${href('sessao?ass=' + r.assunto + '&n=10')}">Questões complementares do assunto</a><a class="btn sm" href="${href('estudos/' + r.modulo)}">${icon('book')}Módulo teórico</a></div></div></details>`).join('')}</div>`;
  return { title: 'Questões relatadas por candidatos', html, mount(root) {
    $('#rf', root).addEventListener('change', (e) => { const v = e.target.value; $$('#rl details', root).forEach((d) => (d.hidden = v && d.dataset.st !== v)); });
  } };
}

export function exam() {
  const x = DB.exam, f = DB.subjects.frequencia_relatos, g = DB.subjects.grupos;
  const li = (a) => `<ul>${a.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`;
  const html = `<div class="page-head"><h1>Sobre a avaliação técnica</h1><p>${esc(x.resumo)}</p></div>
  <h2>Informação oficialmente confirmada pela Azul</h2>
  <div class="table-wrap"><table class="table"><thead><tr><th>Dado</th><th>O que a fonte oficial diz</th><th>Fonte</th></tr></thead><tbody>${x.oficial.map((o) => `<tr><td><strong>${esc(o.dado)}</strong></td><td>${esc(o.texto)}</td><td>${DB.mat[o.fonte] ? `<a href="${href('material/' + o.fonte)}">${esc(DB.mat[o.fonte].titulo)}</a>` : '—'}</td></tr>`).join('')}</tbody></table></div>
  <div class="mt">${callout('warn', `<p><strong>O que a Azul não publica:</strong> ${x.nao_publicado.map((s) => esc(s.toLowerCase())).join(', ')}.</p>`, 'alert')}</div>
  <h2 class="mt-lg">Relatos e afirmações informais</h2><p class="muted">Não são confirmação oficial. Os relatos divergem no ponto principal: prova escrita de múltipla escolha ou entrevista técnica oral.</p>
  <div class="table-wrap"><table class="table"><thead><tr><th>Ano</th><th>Fonte</th><th>Formato relatado</th><th>Observação</th></tr></thead><tbody>${x.informais.map((o) => `<tr><td class="nowrap">${esc(o.ano)}</td><td>${DB.mat[o.mat] ? `<a href="${href('material/' + o.mat)}">${esc(o.fonte)}</a>` : esc(o.fonte)}</td><td>${esc(o.formato)}</td><td>${esc(o.obs)}</td></tr>`).join('')}</tbody></table></div>
  <h2 class="mt-lg">Hipóteses e estimativas</h2>${li(x.hipoteses)}
  <h2 class="mt-lg">Perfil das questões relatadas</h2><p>${esc(x.perfil)}</p>
  <div class="grid-2"><div class="card"><h3>Frequência nos 26 itens relatados</h3>${barChart(f.map((i) => ({ label: i.nome, value: i.pct, text: `${String(i.pct).replace('.', ',')}% (${i.itens})` })), { title: 'Frequência das disciplinas nos relatos', cols: ['Disciplina', 'Frequência'] })}<p class="tiny muted mb0">Frequência observada na amostra. Não é a distribuição oficial da prova.</p></div>
    <div class="card"><h3>Distribuição do banco do portal</h3><div class="table-wrap"><table class="table"><thead><tr><th>Grupo temático</th><th class="num">Meta</th><th class="num">Disponíveis</th></tr></thead><tbody>${g.map((i) => `<tr><td>${esc(i.nome)}</td><td class="num">${i.alvo}</td><td class="num">${i.total}</td></tr>`).join('')}<tr><td><strong>Total</strong></td><td class="num"><strong>${g.reduce((s, i) => s + i.alvo, 0)}</strong></td><td class="num"><strong>${g.reduce((s, i) => s + i.total, 0)}</strong></td></tr></tbody></table></div><p class="tiny muted mb0">A meta corrige o viés da amostra, incluindo navegação IFR, sistemas, RBAC 121, CRM e inglês técnico.</p></div></div>
  <h2 class="mt-lg">Limitações da amostra</h2>${li(x.limitacoes)}
  <h2 class="mt-lg">Lacunas que ainda precisam ser investigadas</h2>${li(x.lacunas)}
  <div class="row mt"><a class="btn primary" href="${href('relatos')}">${icon('users')}Ver os relatos validados</a><a class="btn" href="${href('simulados')}">${icon('timer')}Simulados no formato estimado</a></div>`;
  return { title: 'Sobre a avaliação técnica', html };
}

export function updates() {
  const cls = (s) => (s.startsWith('Resolvida') ? 'good' : 'warn');
  const html = `<div class="page-head"><h1>Atualizações normativas e pegadinhas de bancos antigos</h1><p>Casos em que a resposta de bancos antigos diverge da norma ou da terminologia atual, e casos em que as fontes não concordam. Cada item mostra o que foi confirmado em fonte primária e o que continua pendente.</p></div>
  ${callout('', '<p>Quando a divergência não está resolvida, as questões correspondentes ficam na área de <a href="' + href('relatos?tab=pendentes') + '">validação pendente</a>, fora dos simulados.</p>')}
  ${DB.updates.map((u) => `<article class="card mt"><div class="card-head"><h2>${esc(u.titulo)}</h2><span class="tag ${cls(u.situacao)} right">${esc(u.situacao)}</span></div>
    <dl class="kv"><dt>O que aparecia em bancos antigos</dt><dd>${esc(u.banco_antigo)}</dd><dt>O que os candidatos relataram</dt><dd>${esc(u.relato)}</dd><dt>O que foi identificado na pesquisa</dt><dd>${esc(u.pesquisa)}</dd>
      <dt>O que estabelece a fonte primária vigente</dt><dd><strong>${esc(u.fonte_vigente)}</strong></dd><dt>Data de vigência</dt><dd>${esc(u.vigencia)}</dd><dt>Possíveis ambiguidades</dt><dd>${esc(u.ambiguidades)}</dd>
      <dt>Orientação para questões históricas</dt><dd>${esc(u.orientacao)}</dd>
      <dt>Documentos de referência</dt><dd>${u.materiais.map((id) => `<a href="${href('material/' + id)}">${esc(DB.mat[id].titulo)}</a>`).join('; ')}</dd>
      <dt>Relatos e módulos</dt><dd>${u.relatos.map((r) => `<a href="${href('relatos')}">relato ${esc(r)}</a>`).join(', ')}${u.relatos.length ? ' · ' : ''}${u.assuntos.map((a) => `<a href="${href('estudos/mod-' + a)}">${esc(assName(a))}</a>`).join('; ')}</dd></dl></article>`).join('')}`;
  return { title: 'Atualizações normativas', html };
}

export function about() {
  const st = {}; DB.questions.forEach((q) => (st[q.status_validacao] = (st[q.status_validacao] || 0) + 1));
  const og = {}; DB.questions.forEach((q) => (og[q.origem] = (og[q.origem] || 0) + 1));
  const html = `<div class="page-head"><h1>Sobre o portal</h1><p>Ambiente independente de preparação teórica para a avaliação técnica de processos seletivos de pilotos, construído a partir de relatos de candidatos e de pesquisa em fontes oficiais.</p></div>
  ${callout('warn', '<p><strong>Aviso.</strong> Este portal não tem vínculo com a Azul Linhas Aéreas nem com qualquer empresa aérea. Não substitui treinamento certificado, manuais operacionais ou regulamentos oficiais. As questões inéditas e reconstruídas não são questões oficiais da prova. Relatos informais não são confirmação do conteúdo cobrado.</p>', 'alert')}
  <div class="grid-3 mt"><div class="card"><h3>${icon('book')} Aprender</h3><p class="small muted mb0">${DB.modules.length} módulos teóricos, ${DB.materials.length} materiais com link direto, ${DB.formulas.length} fórmulas e ${DB.glossary.length} termos de glossário.</p></div>
    <div class="card"><h3>${icon('help')} Praticar</h3><p class="small muted mb0">${DB.questions.length} questões comentadas, ${DB.sims.predefinidos.length} simulados predefinidos e simulados configuráveis.</p></div>
    <div class="card"><h3>${icon('refresh')} Revisar</h3><p class="small muted mb0">Caderno de erros com repetição espaçada, ${DB.flashcards.length} flashcards e recomendações pelo desempenho.</p></div></div>
  <h2 class="mt-lg">Como as questões foram validadas</h2>
  <div class="table-wrap"><table class="table"><thead><tr><th>Status</th><th>Significado</th><th class="num">Questões</th></tr></thead><tbody>
    <tr><td><span class="tag good">${STATUS.fonte[0]}</span></td><td>A resposta foi conferida no texto de fonte primária aberto durante a pesquisa (AIP Brasil, 14 CFR, RBAC 154, glossários oficiais) ou na edição anterior da norma, quando indicado na referência.</td><td class="num">${st.fonte || 0}</td></tr>
    <tr><td><span class="tag good">${STATUS.calculo[0]}</span></td><td>O resultado numérico foi recalculado por script na geração dos dados.</td><td class="num">${st.calculo || 0}</td></tr>
    <tr><td><span class="tag info">${STATUS.tecnica[0]}</span></td><td>Questão elaborada com base em conhecimento técnico consolidado. A referência indica onde conferir, mas o texto da fonte não foi relido linha a linha.</td><td class="num">${st.tecnica || 0}</td></tr>
    <tr><td><span class="tag warn">${STATUS.pendente[0]}</span></td><td>Divergência não resolvida. Fica fora do banco e dos simulados.</td><td class="num">${DB.pending.length}</td></tr></tbody></table></div>
  <p class="small muted mt">Origem das questões do banco: ${Object.entries(og).map(([o, n]) => `${n} ${o === 'inedita' ? 'inéditas, elaboradas por IA' : o === 'relatada' ? 'relatadas por candidatos' : o === 'reconstruida' ? 'reconstruídas de relatos incompletos' : 'adaptadas de fonte pública'}`).join('; ')}. Data de validação: ${fmtDate(DB.subjects.atualizado_em + 'T12:00:00')}.</p>
  <h2 class="mt-lg">Seus dados</h2>
  <div class="card"><p>O progresso é salvo no armazenamento local deste navegador (${storageAvailable() ? 'disponível' : '<strong>indisponível neste momento</strong>'}). Ele <strong>não é sincronizado</strong> entre dispositivos nem enviado a servidor algum. Para levar o progresso a outro aparelho, exporte o arquivo aqui e importe lá. Limpar os dados do navegador apaga o progresso.</p>
    <div class="row"><button class="btn primary" id="exp">${icon('download')}Exportar progresso</button><label class="btn" tabindex="0">${icon('upload')}Importar progresso<input type="file" id="imp" accept="application/json,.json" hidden></label><button class="btn danger" id="rst">${icon('trash')}Redefinir histórico</button></div>
    <p class="small muted mt mb0">Registros atuais: ${plural(Object.keys(S.answers).length, 'questão respondida', 'questões respondidas')}, ${plural(S.sims.length, 'simulado', 'simulados')}, ${plural(S.fav.length, 'favorita', 'favoritas')}, ${plural(Object.keys(S.fc).length, 'flashcard avaliado', 'flashcards avaliados')}.</p></div>
  <h2 class="mt-lg">Créditos e licenças</h2><p class="small muted">Fontes tipográficas IBM Plex Sans e IBM Plex Mono, sob a licença SIL Open Font License 1.1 (arquivo em <code>assets/fonts/OFL-LICENSE.txt</code>). Os materiais de apoio pertencem aos respectivos autores e são apenas referenciados por link. A documentação técnica está na pasta <code>docs/</code> do projeto.</p>`;
  return { title: 'Sobre o portal', html, mount(root) {
    $('#exp', root).addEventListener('click', () => {
      const blob = new Blob([exportState()], { type: 'application/json' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = `progresso-preparatorio-pilotos-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      log('dados', 'Progresso exportado'); save(); toast('Arquivo de progresso gerado.');
    });
    $('#imp', root).addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      if (!(await confirmDialog('Importar progresso?', 'O progresso deste navegador será substituído pelo conteúdo do arquivo.', 'Importar'))) { e.target.value = ''; return; }
      try { importState(await f.text()); log('dados', 'Progresso importado'); save(); toast('Progresso importado.'); refresh(); } catch (err) { toast('Não foi possível importar: ' + err.message); }
    });
    $('#rst', root).addEventListener('click', async () => { if (await confirmDialog('Redefinir todo o histórico?', 'Respostas, simulados, favoritas, flashcards e planos serão apagados deste navegador. A ação não pode ser desfeita.', 'Apagar tudo', true)) { resetState(); toast('Histórico redefinido.'); refresh(); } });
  } };
}
