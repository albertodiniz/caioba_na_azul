// Banco de questões: configuração, sessão de prática, correção comentada, caderno de erros e favoritas.
import { $, $$, esc, icon, lvlDots, LVL, ORIGEM, STATUS, fmtDate, fmtDateTime, pct, plural, shuffle, empty, callout, progress, toast } from './ui.js';
import { DB, assName, discName, anyQ } from './data.js';
import { S, save, log, recordAnswer, hist, lastAns, isFav, toggleFav, errorEntries, dueReviews, adaptivePick, levelFor, byGroup, weakSubjects, setLast } from './progress.js';
import { go, href, refresh } from './router.js';
import { matCard } from './materials.js';
import { diagram, mountDiagrams } from './diagrams.js';
import { gabaritoBody } from './gabarito.js';

const LET = ['A', 'B', 'C', 'D'];

export function qMeta(q) {
  const st = STATUS[q.status_validacao] || STATUS.tecnica;
  return `<div class="q-meta"><span class="id">${q.id}</span><span class="tag"><span class="dot" style="background:${DB.disc[q.disciplina].cor}"></span>${esc(discName(q.disciplina))}</span><span class="tag">${esc(assName(q.assunto))}</span><span class="tag">${esc(q.subassunto)}</span>${lvlDots(q.nivel)}<span class="tag info">${esc(ORIGEM[q.origem])}</span><span class="tag ${st[1]}">${esc(st[0])}</span></div>`;
}
// Renderiza a questão. opts: {sel, done, name, reveal}
export function renderQuestion(q, { sel = null, done = false, reveal = done } = {}) {
  const base = q.texto_base ? `<div class="q-base"><small>${esc(q.texto_base.tipo)} · ${esc(q.texto_base.origem)}</small>${esc(q.texto_base.conteudo)}</div>` : '';
  const alts = q.alternativas.map((a) => {
    const isSel = sel === a.id, ok = a.id === q.correta;
    let cls = isSel && !reveal ? 'sel' : '', extra = '';
    if (reveal) {
      if (ok) { cls = 'ok'; extra = `<span class="mark">${icon('check')}Alternativa correta${isSel ? ' · sua resposta' : ''}</span>`; }
      else { if (isSel) { cls = 'no'; extra = `<span class="mark">${icon('x')}Sua resposta</span>`; } extra += `<span class="why">${esc(q.explicacao_alternativas[a.id] || '')}</span>`; }
    }
    return `<label class="alt ${cls}"><input type="radio" name="alt" value="${a.id}" ${isSel ? 'checked' : ''} ${done ? 'disabled' : ''}><span class="letter">${a.id}</span><span class="txt">${esc(a.texto)}${extra}</span></label>`;
  }).join('');
  return `${qMeta(q)}${base}<div class="q-stem">${esc(q.enunciado)}</div><div class="alts ${done ? 'done' : ''}" role="radiogroup" aria-label="Alternativas">${alts}</div>`;
}
// Seções exibidas depois da confirmação da resposta, em três abas. A primeira é a "Explicação do gabarito".
export function feedback(q, sel, { banner = true } = {}) {
  const ok = sel === q.correta, mod = DB.mod[q.modulo], ref = DB.mat[q.referencia.material];
  const rel = q.relacionadas.map((id) => DB.q[id]).filter(Boolean);
  const forms = (mod?.formulas || []).slice(0, 4).map((f) => `<div class="formula">${f.termo ? `<b>${esc(f.termo)}</b>` : ''}${esc(f.texto)}</div>`).join('');
  const diags = (mod?.diagramas || []).map((d) => diagram(d)).join('');
  const uid = 'fb-' + q.id;
  const tab = (k, label, on) => `<button class="tab" type="button" role="tab" id="${uid}-t-${k}" aria-controls="${uid}-p-${k}" aria-selected="${on}" tabindex="${on ? 0 : -1}">${label}</button>`;
  const panel = (k, on, body) => `<div class="tabpanel" role="tabpanel" id="${uid}-p-${k}" aria-labelledby="${uid}-t-${k}" tabindex="0" ${on ? '' : 'hidden'}>${body}</div>`;
  return `<div class="fb">
    ${banner ? `<div class="fb-sec" style="margin-top:0"><h3>Resultado</h3><div class="fb-banner ${ok ? 'good' : 'bad'}" role="status">${icon(ok ? 'check' : 'x')}<div>${ok ? 'Resposta correta' : sel ? 'Resposta incorreta' : 'Questão não respondida'}<small>Gabarito: alternativa ${q.correta}${sel && !ok ? ` · você marcou ${sel}` : ''}</small></div></div></div>` : ''}
    <div class="tabset" data-tabset>
      <div class="tabs" role="tablist" aria-label="Correção comentada">${tab('gab', 'Explicação do gabarito', true)}${tab('con', 'Fórmulas e conceitos', false)}${tab('mat', 'Materiais e questões relacionadas', false)}</div>
      ${panel('gab', true, `${gabaritoBody(q)}<p class="small muted mt"><a href="${href('gabarito/' + q.id)}">Abrir esta explicação em página própria</a> · <a href="${href('gabarito')}">Ver a explicação do gabarito de todas as questões</a></p>`)}
      ${panel('con', false, `<div class="fb-sec gab-first"><h3>Fórmulas e conceitos</h3><p><strong>Conceito avaliado:</strong> ${esc(q.conceito)}</p>${forms}
        ${mod ? `<ul>${mod.resumo.slice(0, 4).map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
        ${diags ? `<details class="acc"><summary><strong>Ver diagrama do assunto</strong></summary><div class="acc-body">${diags}</div></details>` : ''}
        <p class="small muted"><strong>Referência:</strong> ${ref ? `<a href="${href('material/' + ref.id)}">${esc(ref.titulo)}</a>` : esc(q.referencia.documento)}${q.referencia.secao ? ' — ' + esc(q.referencia.secao) : ''}. Checagem em ${fmtDate(q.data_validacao + 'T12:00:00')}.</p></div>`)}
      ${panel('mat', false, `<div class="fb-sec gab-first"><h3>Materiais para estudar</h3><div class="grid">${q.materiais.map((id) => DB.mat[id]).filter(Boolean).map((m) => matCard(m)).join('')}</div>
        <div class="row mt">${mod ? `<a class="btn" href="${href('estudos/' + mod.id)}">${icon('book')}Estudar a teoria: ${esc(mod.titulo)}</a>` : ''}<a class="btn" href="${href('sessao?ass=' + q.assunto + '&n=10')}">${icon('help')}Mais questões deste assunto</a></div></div>
        ${rel.length ? `<div class="fb-sec"><h3>Questões relacionadas</h3><ul class="list">${rel.map((r) => `<li><span class="id mono small">${r.id}</span><span class="grow">${esc(r.enunciado.slice(0, 110))}${r.enunciado.length > 110 ? '…' : ''}</span><a class="btn sm" href="${href('questao/' + r.id)}">Abrir</a></li>`).join('')}</ul></div>` : ''}`)}
    </div>
  </div>`;
}
const favBtn = (id) => `<button class="btn sm ${isFav(id) ? 'on' : ''}" data-fav="${id}" aria-pressed="${isFav(id)}">${icon('star')}<span>${isFav(id) ? 'Favorita' : 'Favoritar'}</span></button>`;
function bindFav(root) {
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-fav]'); if (!b) return; const on = toggleFav(b.dataset.fav); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'Favorita' : 'Favoritar'; toast(on ? 'Questão adicionada às favoritas.' : 'Questão removida das favoritas.'); });
}

// ---------------------------------------------------------------- configuração
function poolFrom(c) {
  return DB.questions.filter((q) => (!c.disc.length || c.disc.includes(q.disciplina)) && (!c.ass.length || c.ass.includes(q.assunto)) && (!c.niv.length || c.niv.includes(q.nivel))
    && (c.orig === 'todas' || (c.orig === 'relatadas' ? q.origem === 'relatada' || q.origem === 'reconstruida' : q.origem === 'inedita'))
    && (c.filtro === 'todas' || (c.filtro === 'novas' ? !lastAns(q.id) : c.filtro === 'erradas' ? lastAns(q.id) && !lastAns(q.id).ok : isFav(q.id))));
}
export function startSession(qs, label) {
  if (!qs.length) { toast('Nenhuma questão corresponde aos filtros escolhidos.'); return false; }
  S.session = { qids: qs.map((q) => q.id), i: 0, res: {}, label, started: Date.now(), t0: Date.now() };
  log('sessao', `Sessão iniciada: ${label} (${plural(qs.length, 'questão', 'questões')})`); save();
  return true;
}
export function config() {
  const c = (S.cfg ||= { disc: [], ass: [], niv: [], orig: 'todas', filtro: 'todas', n: 10, modo: 'aleatoria' });
  const chip = (name, val, label, on) => `<label class="chip"><input type="checkbox" name="${name}" value="${val}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
  const radio = (name, val, label, on) => `<label class="chip"><input type="radio" name="${name}" value="${val}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
  const html = `<div class="page-head"><h1>Banco de questões</h1><p>${DB.questions.length} questões com o gabarito conferido uma a uma, cada uma com explicação, análise das alternativas, fonte da conferência e materiais de apoio. Escolha os filtros e inicie uma sessão. O gabarito só aparece depois que você confirma a resposta.</p></div>
  <form class="card" id="cfg">
    <fieldset class="field"><legend>1. Disciplinas (deixe em branco para todas)</legend><div class="chips">${DB.disciplinas.map((d) => chip('disc', d.id, `${esc(d.nome)} · ${d.total_questoes}`, c.disc.includes(d.id))).join('')}</div></fieldset>
    <fieldset class="field"><legend>2. Assuntos (opcional)</legend><div class="chips" id="ass-chips">${DB.disciplinas.map((d) => d.assuntos.map((a) => `<span data-d="${d.id}">${chip('ass', a.id, `${esc(a.nome)} · ${a.total_questoes}`, c.ass.includes(a.id))}</span>`).join('')).join('')}</div></fieldset>
    <div class="form-grid">
      <fieldset class="field"><legend>3. Dificuldade</legend><div class="chips">${[1, 2, 3].map((n) => chip('niv', n, LVL[n], c.niv.includes(n))).join('')}</div></fieldset>
      <fieldset class="field"><legend>Origem</legend><div class="chips">${radio('orig', 'todas', 'Todas', c.orig === 'todas')}${radio('orig', 'relatadas', 'Relatadas e reconstruídas', c.orig === 'relatadas')}${radio('orig', 'ineditas', 'Inéditas', c.orig === 'ineditas')}</div></fieldset>
      <fieldset class="field"><legend>Situação</legend><div class="chips">${radio('filtro', 'todas', 'Todas', c.filtro === 'todas')}${radio('filtro', 'novas', 'Ainda não respondidas', c.filtro === 'novas')}${radio('filtro', 'erradas', 'Erradas na última tentativa', c.filtro === 'erradas')}${radio('filtro', 'fav', 'Favoritas', c.filtro === 'fav')}</div></fieldset>
      <fieldset class="field"><legend>Ordem</legend><div class="chips">${radio('modo', 'aleatoria', 'Aleatória', c.modo === 'aleatoria')}${radio('modo', 'adaptativa', 'Adaptativa', c.modo === 'adaptativa')}</div><p class="tiny muted mb0">A ordem adaptativa prioriza revisões vencidas, assuntos com acerto abaixo de 70% e questões inéditas no seu nível atual.</p></fieldset>
    </div>
    <label class="field" style="max-width:220px"><span>4. Quantidade de questões</span><input type="number" name="n" min="1" max="${DB.questions.length}" value="${c.n}"></label>
    <div class="row"><button class="btn primary" type="submit">${icon('play')}Iniciar sessão</button><span class="muted small" id="avail" aria-live="polite"></span></div>
  </form>
  ${S.session && S.session.i < S.session.qids.length ? `<div class="mt">${callout('', `<p>Há uma sessão em andamento: <strong>${esc(S.session.label)}</strong>, questão ${S.session.i + 1} de ${S.session.qids.length}. <a href="${href('sessao')}">Retomar</a></p>`)}</div>` : ''}`;
  return { title: 'Banco de questões', html, mount(root) {
    const f = $('#cfg', root);
    const read = () => { const fd = new FormData(f); Object.assign(c, { disc: fd.getAll('disc'), ass: fd.getAll('ass'), niv: fd.getAll('niv').map(Number), orig: fd.get('orig'), filtro: fd.get('filtro'), modo: fd.get('modo'), n: Math.max(1, +fd.get('n') || 10) }); };
    const sync = () => {
      read();
      $$('#ass-chips [data-d]', root).forEach((s) => { const show = !c.disc.length || c.disc.includes(s.dataset.d); s.hidden = !show; if (!show) $('input', s).checked = false; });
      read(); save();
      const n = poolFrom(c).length; $('#avail', root).textContent = `${plural(n, 'questão disponível', 'questões disponíveis')} com esses filtros.`;
    };
    f.addEventListener('change', sync); sync();
    f.addEventListener('submit', (e) => {
      e.preventDefault(); read();
      const pool = poolFrom(c), qs = c.modo === 'adaptativa' ? adaptivePick(pool, c.n) : shuffle(pool).slice(0, c.n);
      const label = c.ass.length === 1 ? assName(c.ass[0]) : c.disc.length === 1 ? discName(c.disc[0]) : 'Prática personalizada';
      if (startSession(qs, label + (c.modo === 'adaptativa' ? ' (adaptativa)' : ''))) go('sessao');
    });
  } };
}

// ---------------------------------------------------------------- sessão
let pendingSel = null;
function sessionFromQuery(qy) {
  let pool = null, label = '';
  const n = Math.max(1, +qy.n || 10);
  if (qy.ids) { pool = qy.ids.split(',').map((id) => DB.q[id]).filter(Boolean); label = qy.t || 'Questões selecionadas'; return startSession(pool, label); }
  if (qy.modo === 'revisao') { pool = dueReviews().map((e) => DB.q[e.qid]); label = 'Revisão do caderno de erros'; return startSession(pool.slice(0, qy.n ? n : 50), label); }
  if (qy.modo === 'erros') { pool = errorEntries().map((e) => DB.q[e.qid]); label = 'Caderno de erros'; return startSession(pool.slice(0, qy.n ? n : 50), label); }
  if (qy.modo === 'fav') { pool = S.fav.map((id) => DB.q[id]).filter(Boolean); return startSession(shuffle(pool), 'Questões favoritas'); }
  if (qy.modo === 'reforco') { const w = weakSubjects().map((x) => x.ass); pool = DB.questions.filter((q) => w.includes(q.assunto)); return startSession(adaptivePick(pool, n), 'Reforço dos assuntos com menor acerto'); }
  if (qy.ass) { const a = qy.ass.split(','); pool = DB.questions.filter((q) => a.includes(q.assunto)); label = a.length === 1 ? assName(a[0]) : (qy.t || 'Assuntos selecionados'); return startSession(adaptivePick(pool, n), label); }
  if (qy.disc) { pool = DB.qByDisc[qy.disc] || []; return startSession(adaptivePick(pool, n), discName(qy.disc)); }
  return null;
}
export function session(ctx) {
  if (Object.keys(ctx.query).length) { const r = sessionFromQuery(ctx.query); pendingSel = null; history.replaceState(null, '', '#/sessao'); if (r === false) S.session = S.session || null; }
  const s = S.session;
  if (!s) return { title: 'Sessão de prática', html: empty('help', 'Nenhuma sessão em andamento', 'Monte uma sessão no banco de questões ou escolha um assunto.', `<a class="btn primary" href="${href('questoes')}">Ir para o banco de questões</a>`) };
  const total = s.qids.length;
  if (s.i >= total) return sessionSummary(s);
  const q = DB.q[s.qids[s.i]], r = s.res[q.id], done = !!r;
  setLast('sessao', `Sessão: ${s.label} (questão ${s.i + 1} de ${total})`);
  const html = `<div class="row between" style="margin-bottom:10px"><div><strong>${esc(s.label)}</strong><div class="small muted">Questão ${s.i + 1} de ${total} · ${Object.values(s.res).filter((x) => x.ok).length} ${Object.values(s.res).filter((x) => x.ok).length === 1 ? 'acerto' : 'acertos'} até agora</div></div><div class="row">${favBtn(q.id)}<button class="btn sm" id="end">Encerrar sessão</button></div></div>
  ${progress(((s.i + (done ? 1 : 0)) / total) * 100, true, 'Progresso da sessão')}
  <form class="q mt" id="qf">${renderQuestion(q, { sel: done ? r.sel : pendingSel, done })}
    <div class="q-actions">${done ? `<button class="btn primary" type="button" id="next" autofocus>${s.i + 1 < total ? 'Próxima questão' : 'Ver resultado da sessão'}${icon('right')}</button>` : `<button class="btn primary" type="submit" id="confirm" ${pendingSel ? '' : 'disabled'}>${icon('check')}Confirmar resposta</button><span class="small muted">Selecione uma alternativa e confirme.</span>`}</div>
    ${done ? feedback(q, r.sel) : ''}</form>`;
  return { title: 'Sessão de prática', html, mount(root) {
    bindFav(root); mountDiagrams(root);
    const f = $('#qf', root);
    f.addEventListener('change', (e) => { if (e.target.name !== 'alt' || done) return; pendingSel = e.target.value; $$('.alt', f).forEach((l) => l.classList.toggle('sel', $('input', l).checked)); $('#confirm', f).disabled = false; });
    f.addEventListener('submit', (e) => { e.preventDefault(); if (done || !pendingSel) return; const ok = recordAnswer(q.id, pendingSel, 'pratica', Date.now() - s.t0); s.res[q.id] = { sel: pendingSel, ok }; pendingSel = null; save(); refresh(); });
    $('#next', root)?.addEventListener('click', () => { s.i++; s.t0 = Date.now(); if (s.i >= total) log('sessao', `Sessão concluída: ${s.label} — ${Object.values(s.res).filter((x) => x.ok).length}/${total}`); save(); refresh(); });
    $('#end', root).addEventListener('click', () => { s.qids = s.qids.slice(0, s.i + (done ? 1 : 0)); s.i = s.qids.length; if (s.qids.length) log('sessao', `Sessão encerrada: ${s.label} — ${Object.values(s.res).filter((x) => x.ok).length}/${s.qids.length}`); else S.session = null; save(); refresh(); });
  } };
}
function sessionSummary(s) {
  const qs = s.qids.map((id) => DB.q[id]), ok = qs.filter((q) => s.res[q.id]?.ok).length, wrong = qs.filter((q) => s.res[q.id] && !s.res[q.id].ok);
  const byAss = {}; qs.forEach((q) => { const o = (byAss[q.assunto] ||= { n: 0, ok: 0 }); o.n++; if (s.res[q.id]?.ok) o.ok++; });
  const weak = Object.entries(byAss).filter(([, o]) => o.ok < o.n).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).slice(0, 3);
  const html = `<div class="page-head"><h1>Resultado da sessão</h1><p>${esc(s.label)}</p></div>
  <div class="grid-4"><div class="stat"><div class="k">Acertos</div><div class="v">${ok}/${qs.length}</div></div><div class="stat"><div class="k">Aproveitamento</div><div class="v">${pct(ok, qs.length)}%</div></div><div class="stat"><div class="k">Erros</div><div class="v">${wrong.length}</div><div class="s">Adicionados ao caderno de erros</div></div><div class="stat"><div class="k">Assuntos praticados</div><div class="v">${Object.keys(byAss).length}</div></div></div>
  <div class="card mt"><h3>Desempenho por assunto</h3><div class="table-wrap"><table class="table"><thead><tr><th>Assunto</th><th class="num">Acertos</th><th class="num">Aproveitamento</th><th></th></tr></thead><tbody>${Object.entries(byAss).map(([a, o]) => `<tr><td>${esc(assName(a))}</td><td class="num">${o.ok}/${o.n}</td><td class="num">${pct(o.ok, o.n)}%</td><td><a href="${href('estudos/mod-' + a)}">Teoria</a></td></tr>`).join('')}</tbody></table></div></div>
  ${weak.length ? `<h2 class="mt-lg">Materiais recomendados</h2><p class="muted">Selecionados a partir dos assuntos em que houve erro nesta sessão.</p><div class="grid">${weak.flatMap(([a]) => DB.ass[a].materiais.slice(0, 2)).filter((v, i, arr) => arr.indexOf(v) === i).map((id) => matCard(DB.mat[id])).join('')}</div>` : ''}
  ${wrong.length ? `<h2 class="mt-lg">Questões erradas</h2><ul class="list card">${wrong.map((q) => `<li><span class="mono small">${q.id}</span><span class="grow">${esc(q.enunciado.slice(0, 120))}…</span><a class="btn sm" href="${href('questao/' + q.id)}">Rever</a></li>`).join('')}</ul>` : ''}
  <div class="row mt-lg"><a class="btn primary" href="${href('questoes')}">${icon('play')}Nova sessão</a>${wrong.length ? `<a class="btn" href="${href('sessao?ids=' + wrong.map((q) => q.id).join(',') + '&t=Refazer erros da sessão')}">Refazer as erradas</a>` : ''}<a class="btn" href="${href('desempenho')}">Ver meu desempenho</a></div>`;
  return { title: 'Resultado da sessão', html };
}

// ---------------------------------------------------------------- questão avulsa
const one = {};
export function single({ params }) {
  const q = anyQ(params.id);
  if (!q) return { title: 'Questão', html: empty('alert', 'Questão não encontrada', `Não existe questão com o identificador ${params.id}.`, `<a class="btn primary" href="${href('questoes')}">Banco de questões</a>`) };
  const pend = !!DB.pq[q.id], st = (one[q.id] ||= { sel: null, done: false }), h = hist(q.id);
  const html = `<div class="row between" style="margin-bottom:12px"><a class="btn sm ghost" href="javascript:history.back()">${icon('left')}Voltar</a><div class="row">${pend ? '' : favBtn(q.id)}${st.done ? `<button class="btn sm" id="again">Responder de novo</button>` : ''}</div></div>
  ${pend ? callout('warn', '<p><strong>Validação pendente.</strong> Há divergência entre fontes ou mudança normativa ainda não conferida no texto oficial. Esta questão não entra em simulados nem nas estatísticas.</p>', 'alert') + '<div class="mt"></div>' : ''}
  <form class="q" id="qf">${renderQuestion(q, { sel: st.sel, done: st.done })}
    <div class="q-actions">${st.done ? '' : `<button class="btn primary" type="submit" id="confirm" ${st.sel ? '' : 'disabled'}>${icon('check')}Confirmar resposta</button>`}${h.length ? `<span class="small muted">${plural(h.length, 'tentativa registrada', 'tentativas registradas')} · última em ${fmtDateTime(h[h.length - 1].t)}</span>` : ''}</div>
    ${st.done ? feedback(q, st.sel) : ''}</form>`;
  return { title: `Questão ${q.id}`, html, mount(root) {
    bindFav(root); mountDiagrams(root);
    const f = $('#qf', root);
    f.addEventListener('change', (e) => { if (e.target.name !== 'alt' || st.done) return; st.sel = e.target.value; $$('.alt', f).forEach((l) => l.classList.toggle('sel', $('input', l).checked)); $('#confirm', f).disabled = false; });
    f.addEventListener('submit', (e) => { e.preventDefault(); if (!st.sel || st.done) return; st.done = true; if (!pend) recordAnswer(q.id, st.sel, 'avulsa'); refresh(); });
    $('#again', root)?.addEventListener('click', () => { one[q.id] = { sel: null, done: false }; refresh(); });
  } };
}

// ---------------------------------------------------------------- por disciplina
export function byDiscipline() {
  const g = byGroup((q) => q.assunto);
  const html = `<div class="page-head"><h1>Questões por disciplina</h1><p>Escolha um assunto para praticar. O nível indicado é o seu nível adaptativo atual: ele sobe depois de três acertos seguidos no assunto.</p></div>
  ${DB.disciplinas.map((d) => {
    const tot = d.assuntos.reduce((s, a) => s + (g[a.id]?.questoes || 0), 0), tent = d.assuntos.reduce((s, a) => s + (g[a.id]?.tentativas || 0), 0), ac = d.assuntos.reduce((s, a) => s + (g[a.id]?.acertos || 0), 0);
    return `<div class="card mt"><div class="card-head"><span class="dot" style="background:${d.cor}"></span><h2>${esc(d.nome)}</h2><span class="right small muted">${tot}/${d.total_questoes} respondidas${tent ? ` · ${pct(ac, tent)}% de acerto` : ''}</span><a class="btn sm primary" href="${href('sessao?disc=' + d.id + '&n=15')}">Praticar</a></div>
    ${progress(pct(tot, d.total_questoes), true, 'Questões respondidas em ' + d.nome)}
    <div class="table-wrap mt"><table class="table"><thead><tr><th>Assunto</th><th class="num">Questões</th><th class="num">Respondidas</th><th class="num">Acerto</th><th>Nível atual</th><th></th></tr></thead><tbody>${d.assuntos.map((a) => { const o = g[a.id]; return `<tr><td>${esc(a.nome)}</td><td class="num">${a.total_questoes}</td><td class="num">${o?.questoes || 0}</td><td class="num">${o ? pct(o.acertos, o.tentativas) + '%' : '—'}</td><td>${lvlDots(levelFor(a.id))}</td><td class="nowrap"><a href="${href('sessao?ass=' + a.id + '&n=10')}">Praticar</a> · <a href="${href('estudos/mod-' + a.id)}">Teoria</a></td></tr>`; }).join('')}</tbody></table></div></div>`;
  }).join('')}`;
  return { title: 'Questões por disciplina', html };
}

// ---------------------------------------------------------------- caderno de erros e favoritas
export function errors({ query }) {
  const all = errorEntries(), now = Date.now(), due = all.filter((e) => e.due <= now), fd = query.d || '';
  const list = all.filter((e) => !fd || DB.q[e.qid].disciplina === fd);
  const html = `<div class="page-head"><h1>Caderno de erros</h1><p>Toda questão errada entra aqui e volta para revisão em intervalos de 1, 3, 7 e 14 dias. Depois de quatro acertos seguidos, a questão sai do caderno.</p></div>
  ${all.length ? `<div class="grid-4"><div class="stat"><div class="k">Questões no caderno</div><div class="v">${all.length}</div></div><div class="stat"><div class="k">Revisões vencidas</div><div class="v">${due.length}</div></div><div class="stat"><div class="k">Próxima revisão</div><div class="v" style="font-size:1.2rem">${all.length ? (all[0].due <= now ? 'Hoje' : fmtDate(all[0].due)) : '—'}</div></div><div class="stat"><div class="k">Erros registrados</div><div class="v">${all.reduce((s, e) => s + e.erros, 0)}</div></div></div>
  <div class="row mt"><a class="btn primary" href="${href('sessao?modo=revisao')}" ${due.length ? '' : 'aria-disabled="true" style="pointer-events:none;opacity:.5"'}>${icon('refresh')}Revisar as ${due.length} vencidas</a><a class="btn" href="${href('sessao?modo=erros')}">Refazer todo o caderno</a><a class="btn" href="${href('flashcards?deck=erros')}">${icon('cards')}Flashcards dos assuntos com erro</a>
    <label class="right row small">Disciplina <select id="fd" style="width:auto"><option value="">Todas</option>${DB.disciplinas.map((d) => `<option value="${d.id}" ${fd === d.id ? 'selected' : ''}>${esc(d.nome)}</option>`).join('')}</select></label></div>
  <div class="mt">${list.map((e) => { const q = DB.q[e.qid], alt = (id) => q.alternativas.find((a) => a.id === id); return `<details class="acc"><summary><div class="grow"><div class="row small muted"><span class="mono">${q.id}</span><span>${esc(discName(q.disciplina))} · ${esc(assName(q.assunto))}</span>${e.due <= now ? '<span class="tag warn">Revisão vencida</span>' : `<span class="tag">Revisar em ${fmtDate(e.due)}</span>`}${DB.check.reescritas.includes(q.id) ? '<span class="tag info" title="A questão foi reescrita na checagem do gabarito; a tentativa anterior refere-se à versão antiga.">Reescrita na checagem</span>' : ''}</div><div>${esc(q.enunciado.slice(0, 150))}${q.enunciado.length > 150 ? '…' : ''}</div></div></summary>
    <div class="acc-body"><dl class="kv mt"><dt>Alternativa marcada</dt><dd><strong>${e.ultimaSel})</strong> ${esc(alt(e.ultimaSel).texto)}</dd><dt>Resposta correta</dt><dd><strong>${q.correta})</strong> ${esc(alt(q.correta).texto)}</dd><dt>Tentativas</dt><dd>${e.tentativas} (${plural(e.erros, 'erro', 'erros')})</dd><dt>Histórico</dt><dd>${e.hist.map((a) => `<span class="tag ${a.ok ? 'good' : 'bad'}">${fmtDate(a.t)} · ${a.sel}</span>`).join(' ')}</dd><dt>Última tentativa</dt><dd>${fmtDateTime(e.ultima)}</dd><dt>Revisão sugerida</dt><dd>${fmtDate(e.due)} (etapa ${e.streak + 1} de 4)</dd><dt>Explicação</dt><dd>${esc(q.explicacao)}</dd></dl>
    <div class="grid mt">${q.materiais.slice(0, 3).map((id) => matCard(DB.mat[id])).join('')}</div>
    <div class="row mt"><a class="btn sm primary" href="${href('questao/' + q.id)}">Responder de novo</a><a class="btn sm" href="${href('estudos/' + q.modulo)}">Estudar a teoria</a></div></div></details>`; }).join('') || '<p class="muted">Nenhuma questão desta disciplina no caderno.</p>'}</div>`
  : empty('check', 'O caderno de erros está vazio', 'As questões que você errar aparecerão aqui, com a data sugerida para revisão.', `<a class="btn primary" href="${href('questoes')}">Praticar questões</a>`)}`;
  return { title: 'Caderno de erros', html, mount(root) { $('#fd', root)?.addEventListener('change', (e) => go('erros' + (e.target.value ? '?d=' + e.target.value : ''))); } };
}
export function favorites() {
  const qs = S.fav.map((id) => DB.q[id]).filter(Boolean);
  const html = `<div class="page-head"><h1>Questões favoritas</h1><p>Questões que você marcou para rever.</p></div>
  ${qs.length ? `<div class="row"><a class="btn primary" href="${href('sessao?modo=fav')}">${icon('play')}Praticar as favoritas</a></div><ul class="list card mt" id="favs">${qs.map((q) => { const la = lastAns(q.id); return `<li><div class="grow"><div class="row small muted"><span class="mono">${q.id}</span><span>${esc(assName(q.assunto))}</span>${la ? `<span class="tag ${la.ok ? 'good' : 'bad'}">${la.ok ? 'Acertou' : 'Errou'} na última</span>` : '<span class="tag">Não respondida</span>'}</div>${esc(q.enunciado.slice(0, 140))}${q.enunciado.length > 140 ? '…' : ''}</div><a class="btn sm" href="${href('questao/' + q.id)}">Abrir</a><button class="btn sm" data-unfav="${q.id}" aria-label="Remover ${q.id} das favoritas">${icon('x')}</button></li>`; }).join('')}</ul>`
  : empty('star', 'Nenhuma questão favorita', 'Use o botão Favoritar durante a resolução para guardar questões aqui.', `<a class="btn primary" href="${href('questoes')}">Praticar questões</a>`)}`;
  return { title: 'Questões favoritas', html, mount(root) { root.addEventListener('click', (e) => { const b = e.target.closest('[data-unfav]'); if (b) { toggleFav(b.dataset.unfav); refresh(); } }); } };
}
