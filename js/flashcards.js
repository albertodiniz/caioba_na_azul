// Flashcards com revisão espaçada: Não sei, Difícil, Razoável, Dominado.
import { $, esc, icon, plural, shuffle, empty, progress, fmtDate } from './ui.js';
import { DB, assName, discName } from './data.js';
import { S, rateCard, cardState, dueCards, errorEntries, log, save, setLast } from './progress.js';
import { go, href, refresh } from './router.js';

let run = null;
const RATE = [['Não sei', 'rever em 10 minutos'], ['Difícil', 'rever em 1 dia'], ['Razoável', 'rever em 3 dias'], ['Dominado', 'rever em 7 ou 14 dias']];

function deck(q) {
  let cards, label;
  if (q.deck === 'due') { cards = dueCards(); label = 'Revisões de hoje'; }
  else if (q.deck === 'erros') { const ass = new Set(errorEntries().map((e) => DB.q[e.qid].assunto)); cards = DB.flashcards.filter((f) => ass.has(f.assunto) || S.fc[f.id]?.err); label = 'Assuntos do caderno de erros'; }
  else if (q.cat) { cards = DB.flashcards.filter((f) => f.categoria === q.cat); label = q.cat; }
  else if (q.disc) { cards = DB.flashcards.filter((f) => f.disciplina === q.disc); label = discName(q.disc); }
  else if (q.ass) { const a = q.ass.split(','); cards = DB.flashcards.filter((f) => a.includes(f.assunto)); label = a.length === 1 ? assName(a[0]) : 'Assuntos selecionados'; }
  else { cards = DB.flashcards; label = 'Todos os flashcards'; }
  const now = Date.now(), rank = (f) => { const c = S.fc[f.id]; return !c ? 1 : c.due <= now ? 0 : 2; };
  cards = shuffle(cards).sort((a, b) => rank(a) - rank(b)).slice(0, +q.n || 30);
  return { key: JSON.stringify(q), ids: cards.map((c) => c.id), i: 0, flipped: false, label, counts: [0, 0, 0, 0] };
}

export function page({ query }) {
  const active = Object.keys(query).length > 0;
  if (!active) { run = null; return chooser(); }
  if (!run || run.key !== JSON.stringify(query)) run = deck(query);
  if (!run.ids.length) return { title: 'Flashcards', html: empty('cards', 'Nenhum flashcard neste conjunto', 'Não há cartões para revisar com essa seleção.', `<a class="btn primary" href="${href('flashcards')}">Escolher outro conjunto</a>`) };
  if (run.i >= run.ids.length) {
    const html = `<div class="page-head"><h1>Revisão concluída</h1><p>${esc(run.label)} · ${plural(run.ids.length, 'cartão revisado', 'cartões revisados')}</p></div>
    <div class="grid-4">${RATE.map((r, i) => `<div class="stat"><div class="k">${r[0]}</div><div class="v">${run.counts[i]}</div><div class="s">${r[1]}</div></div>`).join('')}</div>
    <div class="row mt-lg"><a class="btn primary" href="${href('flashcards')}">Escolher outro conjunto</a><a class="btn" href="${href('questoes')}">Praticar questões</a></div>`;
    return { title: 'Flashcards', html };
  }
  const f = DB.flashcards.find((x) => x.id === run.ids[run.i]), st = cardState(f.id), ref = DB.mat[f.ref];
  setLast('flashcards', 'Flashcards: ' + run.label);
  const html = `<div class="row between" style="margin-bottom:10px"><div><strong>${esc(run.label)}</strong><div class="small muted">Cartão ${run.i + 1} de ${run.ids.length}${st?.n ? ` · visto ${plural(st.n, 'vez', 'vezes')}` : ' · novo'}</div></div><a class="btn sm" href="${href('flashcards')}">Encerrar</a></div>
  ${progress((run.i / run.ids.length) * 100, true, 'Progresso da revisão')}
  <div class="flash mt-lg ${run.flipped ? 'flipped' : ''}" id="flash"><div class="flash-inner" role="button" tabindex="0" aria-label="${run.flipped ? 'Resposta do cartão. Pressione para ver a pergunta.' : 'Pergunta do cartão. Pressione para ver a resposta.'}">
    <div class="flash-face flash-front" ${run.flipped ? 'aria-hidden="true"' : ''}><span class="cat">${esc(f.categoria)} · ${esc(assName(f.assunto))}</span>${esc(f.frente)}<span class="hint">Clique ou pressione Espaço para ver a resposta</span></div>
    <div class="flash-face flash-back" ${run.flipped ? '' : 'aria-hidden="true"'}><span class="cat">Resposta</span>${esc(f.verso)}</div></div></div>
  ${run.flipped ? `<div class="rate" role="group" aria-label="Como você se saiu?">${RATE.map((r, i) => `<button class="btn" data-rate="${i}">${r[0]}<small>${r[1]}</small></button>`).join('')}</div>
    <p class="center small muted mt">${ref ? `Referência: <a href="${href('material/' + ref.id)}">${esc(ref.titulo)}</a> · ` : ''}<a href="${href('estudos/' + f.modulo)}">Abrir o módulo de estudo</a></p>` : `<p class="center small muted mt">Tente responder mentalmente antes de virar o cartão.</p>`}`;
  return { title: 'Flashcards', html, mount(root) {
    const flip = () => { run.flipped = !run.flipped; refresh(); };
    const inner = $('.flash-inner', root);
    inner.addEventListener('click', flip);
    inner.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } });
    root.addEventListener('click', (e) => { const b = e.target.closest('[data-rate]'); if (!b) return; const l = +b.dataset.rate; rateCard(f.id, l); run.counts[l]++; run.i++; run.flipped = false; if (run.i >= run.ids.length) { log('flashcards', `Flashcards revisados: ${run.label} (${run.ids.length})`); save(); } refresh(); });
    inner.focus({ preventScroll: true });
  } };
}

function chooser() {
  const all = DB.flashcards, seen = all.filter((f) => S.fc[f.id]?.n).length, dom = all.filter((f) => S.fc[f.id]?.lvl === 3 && S.fc[f.id]?.n).length, due = dueCards().length;
  const errAss = new Set(errorEntries().map((e) => DB.q[e.qid].assunto)), err = all.filter((f) => errAss.has(f.assunto) || S.fc[f.id]?.err).length;
  const cats = [...new Set(all.map((f) => f.categoria))];
  const next = all.map((f) => S.fc[f.id]?.due).filter((d) => d && d > Date.now()).sort()[0];
  const html = `<div class="page-head"><h1>Flashcards</h1><p>${all.length} cartões de fórmulas, definições, siglas, regulamentos, códigos meteorológicos e sinais. Sua avaliação de cada cartão define quando ele volta.</p></div>
  <div class="grid-4"><div class="stat"><div class="k">Cartões</div><div class="v">${all.length}</div></div><div class="stat"><div class="k">Já vistos</div><div class="v">${seen}</div></div><div class="stat"><div class="k">Dominados</div><div class="v">${dom}</div></div><div class="stat"><div class="k">Para revisar agora</div><div class="v">${due}</div><div class="s">${next ? 'próxima revisão em ' + fmtDate(next) : 'sem revisões agendadas'}</div></div></div>
  <div class="row mt-lg"><a class="btn primary" href="${href('flashcards?deck=due')}" ${due ? '' : 'style="pointer-events:none;opacity:.5" aria-disabled="true"'}>${icon('refresh')}Revisar os ${due} de hoje</a><a class="btn" href="${href('flashcards?deck=erros')}" ${err ? '' : 'style="pointer-events:none;opacity:.5" aria-disabled="true"'}>${icon('alert')}Assuntos do caderno de erros (${err})</a><a class="btn" href="${href('flashcards?deck=todos')}">${icon('play')}Sessão geral de 30 cartões</a></div>
  <h2 class="mt-lg">Por categoria</h2><div class="grid">${cats.map((c) => { const n = all.filter((f) => f.categoria === c), s = n.filter((f) => S.fc[f.id]?.n).length; return `<a class="card link" href="${href('flashcards?cat=' + encodeURIComponent(c))}"><h3>${esc(c)}</h3><p class="small muted">${plural(n.length, 'cartão', 'cartões')} · ${s} já vistos</p>${progress((s / n.length) * 100, true)}</a>`; }).join('')}</div>
  <h2 class="mt-lg">Por disciplina</h2><div class="grid">${DB.disciplinas.map((d) => { const n = all.filter((f) => f.disciplina === d.id); return n.length ? `<a class="card link" href="${href('flashcards?disc=' + d.id)}"><h3><span class="dot" style="background:${d.cor}"></span> ${esc(d.nome)}</h3><p class="small muted mb0">${plural(n.length, 'cartão', 'cartões')}</p></a>` : ''; }).join('')}</div>`;
  return { title: 'Flashcards', html };
}
