// Dashboard, continuar estudando, desempenho e histórico. Todos os números vêm do estado real do estudante.
import { esc, icon, pct, plural, fmtDate, fmtDateTime, fmtDur, empty, callout, barChart, lineChart, lvlDots, LVL, ORIGEM } from './ui.js';
import { DB, assName, discName } from './data.js';
import { S, totals, byGroup, daily, dueReviews, errorEntries, weakSubjects, dueCards, answeredIds, levelFor } from './progress.js';
import { href } from './router.js';
import { matCard } from './materials.js';
import { nextPlanItem } from './plans.js';

function nextAction() {
  if (S.simRun) return { t: 'Retomar o simulado em andamento', d: S.simRun.titulo, h: 'simulado', b: 'Retomar simulado' };
  if (S.session && S.session.i < S.session.qids.length) return { t: 'Retomar a sessão de prática', d: `${S.session.label}: questão ${S.session.i + 1} de ${S.session.qids.length}`, h: 'sessao', b: 'Retomar sessão' };
  if (!answeredIds().length) return { t: 'Comece pelo simulado diagnóstico', d: 'São 40 questões em 60 minutos, no formato estimado a partir de relatos. O resultado mostra por onde começar.', h: 'simulados', b: 'Ver simulados' };
  const due = dueReviews().length;
  if (due) return { t: `Revisar ${plural(due, 'questão', 'questões')} do caderno de erros`, d: 'As revisões vencidas têm prioridade: é a repetição espaçada que fixa o conteúdo.', h: 'sessao?modo=revisao', b: 'Revisar agora' };
  const w = weakSubjects()[0];
  if (w) return { t: `Reforçar: ${assName(w.ass)}`, d: `Acerto de ${Math.round(w.taxa * 100)}% em ${w.tentativas} tentativas. Releia o módulo e pratique de novo.`, h: 'estudos/mod-' + w.ass, b: 'Abrir o módulo' };
  const np = nextPlanItem();
  if (np) return { t: `Plano de estudos: dia ${np.dia.dia}`, d: np.dia.titulo, h: 'plano/' + np.plano.id, b: 'Abrir o plano' };
  const g = byGroup((q) => q.disciplina), d = [...DB.disciplinas].sort((a, b) => (g[a.id]?.questoes || 0) / a.total_questoes - (g[b.id]?.questoes || 0) / b.total_questoes)[0];
  return { t: `Avançar em ${d.nome}`, d: `Você respondeu ${g[d.id]?.questoes || 0} de ${d.total_questoes} questões desta disciplina.`, h: 'sessao?disc=' + d.id + '&n=10', b: 'Praticar 10 questões' };
}
const stat = (k, v, s = '', ic = '') => `<div class="stat"><div class="k">${ic ? icon(ic) : ''}${k}</div><div class="v">${v}</div>${s ? `<div class="s">${s}</div>` : ''}</div>`;

export function home() {
  const t = totals(), na = nextAction(), g = byGroup((q) => q.disciplina), days = daily().slice(-14), weak = weakSubjects().slice(0, 5), has = t.tentativas > 0;
  const cov = DB.disciplinas.map((d) => ({ label: d.nome, value: pct(g[d.id]?.questoes || 0, d.total_questoes), text: `${g[d.id]?.questoes || 0}/${d.total_questoes}` }));
  const acc = DB.disciplinas.filter((d) => g[d.id]).map((d) => ({ label: d.nome, value: pct(g[d.id].acertos, g[d.id].tentativas), text: `${pct(g[d.id].acertos, g[d.id].tentativas)}% (${g[d.id].acertos}/${g[d.id].tentativas})` }));
  const sims = [...S.sims].reverse().slice(0, 5);
  const html = `<div class="hero"><div style="flex:1;min-width:240px"><div class="tiny" style="color:#9fc3f2;text-transform:uppercase;letter-spacing:.08em;font-weight:600">Próxima atividade recomendada</div><h2 style="margin:4px 0 6px">${esc(na.t)}</h2><p>${esc(na.d)}</p></div><a class="btn primary" href="${href(na.h)}">${esc(na.b)}${icon('right')}</a></div>
  <h2 class="sec-title">Seu progresso</h2>
  <div class="grid-4">${stat('Questões respondidas', t.questoes, `de ${DB.questions.length} disponíveis`, 'help')}${stat('Ainda não estudadas', DB.questions.length - t.questoes, `${pct(t.questoes, DB.questions.length)}% do banco coberto`, 'layers')}
    ${stat('Acertos', has ? pct(t.acertos, t.tentativas) + '%' : '—', has ? `${t.acertos} de ${plural(t.tentativas, 'tentativa', 'tentativas')}` : 'sem respostas ainda', 'check')}${stat('Erros', has ? pct(t.erros, t.tentativas) + '%' : '—', has ? plural(t.erros, 'resposta errada', 'respostas erradas') : 'sem respostas ainda', 'x')}
    ${stat('Revisões pendentes', dueReviews().length + dueCards().length, `${dueReviews().length} questões e ${dueCards().length} flashcards`, 'refresh')}${stat('Questões favoritas', S.fav.length, '', 'star')}
    ${stat('Simulados feitos', S.sims.length, S.sims.length ? `melhor: ${Math.max(...S.sims.map((s) => pct(s.score, s.total)))}%` : '', 'timer')}${stat('Módulos abertos', DB.modules.filter((m) => S.seen[m.id]).length, `de ${DB.modules.length}`, 'book')}</div>
  <h2 class="sec-title">Conteúdo do portal</h2>
  <div class="grid-4">${stat('Questões disponíveis', DB.questions.length, `${DB.pending.length} em validação pendente, fora do banco`)}${stat('Materiais de apoio', DB.materials.length)}${stat('Videoaulas', DB.videos.length)}${stat('Documentos', DB.docs.length)}</div>
  <div class="grid-2 mt-lg"><div class="card"><div class="card-head"><h3>Progresso por disciplina</h3><a class="right small" href="${href('disciplinas')}">Detalhar</a></div>${barChart(cov, { title: 'Percentual de questões respondidas por disciplina', cols: ['Disciplina', 'Respondidas'] })}</div>
    <div class="card"><div class="card-head"><h3>Acerto por disciplina</h3><a class="right small" href="${href('desempenho')}">Detalhar</a></div>${acc.length ? barChart(acc, { title: 'Percentual de acerto por disciplina', cols: ['Disciplina', 'Acerto'], ref: 70 }) : empty('chart', 'Sem dados ainda', 'O gráfico aparece depois das primeiras respostas.')}</div></div>
  <div class="grid-2 mt"><div class="card"><div class="card-head"><h3>Evolução diária</h3></div>${days.length ? lineChart(days.map((d) => ({ label: d.dia.slice(8) + '/' + d.dia.slice(5, 7), value: pct(d.ok, d.n), tip: `${d.dia.slice(8)}/${d.dia.slice(5, 7)}: ${pct(d.ok, d.n)}% de acerto em ${plural(d.n, 'resposta', 'respostas')}` })), { title: 'Percentual de acerto por dia', cols: ['Dia', 'Acerto'], ref: 70 }) + '<p class="tiny muted mb0">Percentual de acerto em cada dia com respostas. Linha tracejada: 70%.</p>' : empty('chart', 'Sem dados ainda', 'A evolução diária aparece depois do primeiro dia de estudo.')}</div>
    <div class="card"><div class="card-head"><h3>Assuntos com maior dificuldade</h3></div>${weak.length ? `<ul class="list">${weak.map((w) => `<li><div class="grow"><strong>${esc(assName(w.ass))}</strong><div class="small muted">${Math.round(w.taxa * 100)}% de acerto em ${w.tentativas} tentativas</div></div><a class="btn sm" href="${href('estudos/mod-' + w.ass)}">Teoria</a><a class="btn sm" href="${href('sessao?ass=' + w.ass + '&n=10')}">Praticar</a></li>`).join('')}</ul>` : `<p class="muted">${has ? 'Nenhum assunto com pelo menos 5 tentativas está abaixo de 70% de acerto.' : 'Os assuntos com acerto abaixo de 70% aparecerão aqui depois de pelo menos 5 tentativas em cada um.'}</p>`}</div></div>
  <div class="card mt"><div class="card-head"><h3>Histórico de simulados</h3><a class="right small" href="${href('simulados')}">Todos</a></div>${sims.length ? `<ul class="list">${sims.map((s) => `<li><div class="grow"><strong>${esc(s.titulo)}</strong><div class="small muted">${fmtDateTime(s.end)} · ${fmtDur(s.durSec)}</div></div><span class="tag ${pct(s.score, s.total) >= 70 ? 'good' : 'warn'}">${s.score}/${s.total} · ${pct(s.score, s.total)}%</span><a class="btn sm" href="${href('resultado/' + s.id)}">Correção</a></li>`).join('')}</ul>` : '<p class="muted mb0">Nenhum simulado realizado até agora.</p>'}</div>`;
  return { title: 'Dashboard', html };
}

export function continuar() {
  const cards = [], add = (ic, t, d, h, b) => cards.push(`<div class="card"><div class="row">${`<span class="mat-ico">${icon(ic)}</span>`}<div style="flex:1;min-width:0"><h3 class="mb0">${esc(t)}</h3><p class="small muted mb0">${esc(d)}</p></div><a class="btn primary sm" href="${href(h)}">${esc(b)}</a></div></div>`);
  if (S.simRun) add('timer', 'Simulado em andamento', `${S.simRun.titulo}: ${Object.keys(S.simRun.sel).length} de ${S.simRun.qids.length} respondidas`, 'simulado', 'Retomar');
  if (S.session && S.session.i < S.session.qids.length) add('help', 'Sessão de prática em andamento', `${S.session.label}: questão ${S.session.i + 1} de ${S.session.qids.length}`, 'sessao', 'Retomar');
  if (S.last && !['sessao', 'simulado'].includes(S.last.route)) add('clock', 'Última atividade', `${S.last.label} · ${fmtDateTime(S.last.t)}`, S.last.route, 'Abrir');
  const due = dueReviews().length, dc = dueCards().length, np = nextPlanItem(), w = weakSubjects()[0];
  if (due) add('alert', 'Revisões do caderno de erros', `${plural(due, 'questão vencida', 'questões vencidas')} para revisar`, 'sessao?modo=revisao', 'Revisar');
  if (dc) add('cards', 'Flashcards para hoje', plural(dc, 'cartão para revisar', 'cartões para revisar'), 'flashcards?deck=due', 'Revisar');
  if (np) add('calendar', `Plano de estudos: dia ${np.dia.dia}`, np.dia.titulo, 'plano/' + np.plano.id, 'Abrir');
  if (w) add('target', 'Assunto para reforçar', `${assName(w.ass)}: ${Math.round(w.taxa * 100)}% de acerto`, 'estudos/mod-' + w.ass, 'Estudar');
  const unseen = DB.modules.find((m) => !S.seen[m.id]);
  if (unseen) add('book', 'Próximo módulo ainda não aberto', unseen.titulo, 'estudos/' + unseen.id, 'Abrir');
  const html = `<div class="page-head"><h1>Continuar estudando</h1><p>Retome de onde parou. A lista é montada a partir do seu histórico neste navegador.</p></div>
  ${answeredIds().length || S.last || S.simRun || S.session ? `<div class="stack">${cards.join('')}</div>` : `<div class="stack">${empty('play', 'Você ainda não começou', 'Faça o simulado diagnóstico ou abra o primeiro módulo de estudo.', `<div class="row" style="justify-content:center"><a class="btn primary" href="${href('simulados')}">Simulado diagnóstico</a><a class="btn" href="${href('estudos')}">Central de estudos</a><a class="btn" href="${href('plano')}">Plano de estudos</a></div>`)}</div>`}`;
  return { title: 'Continuar estudando', html };
}

export function performance() {
  const t = totals();
  if (!t.tentativas) return { title: 'Meu desempenho', html: `<div class="page-head"><h1>Meu desempenho</h1><p>Indicadores calculados a partir das suas respostas neste navegador.</p></div>${empty('chart', 'Ainda não há respostas registradas', 'Responda questões ou faça um simulado para ver seus indicadores.', `<a class="btn primary" href="${href('questoes')}">Praticar questões</a>`)}` };
  const gd = byGroup((q) => q.disciplina), ga = byGroup((q) => q.assunto), gn = byGroup((q) => q.nivel), go2 = byGroup((q) => q.origem), days = daily();
  const acc = DB.disciplinas.filter((d) => gd[d.id]).map((d) => ({ label: d.nome, value: pct(gd[d.id].acertos, gd[d.id].tentativas), text: `${pct(gd[d.id].acertos, gd[d.id].tentativas)}% (${gd[d.id].acertos}/${gd[d.id].tentativas})` }));
  const rows = Object.entries(ga).map(([a, o]) => ({ a, ...o, taxa: o.acertos / o.tentativas })).sort((x, y) => x.taxa - y.taxa);
  const weak = weakSubjects().slice(0, 3), rec = weak.flatMap((w) => DB.ass[w.ass].materiais.slice(0, 2)).filter((v, i, arr) => arr.indexOf(v) === i).slice(0, 6);
  const sims = S.sims;
  const html = `<div class="page-head"><h1>Meu desempenho</h1><p>Indicadores calculados a partir das suas respostas neste navegador. O acerto considera todas as tentativas, inclusive repetições.</p></div>
  <div class="grid-4">${stat('Tentativas', t.tentativas)}${stat('Acertos', pct(t.acertos, t.tentativas) + '%', `${t.acertos} corretas`)}${stat('Erros', pct(t.erros, t.tentativas) + '%', `${t.erros} erradas`)}${stat('Tempo médio por questão', t.ms ? fmtDur(t.ms / t.tentativas / 1000) : '—', 'em sessões e simulados')}
    ${stat('Questões distintas', t.questoes, `de ${DB.questions.length}`)}${stat('Corretas na última tentativa', t.questoesOk, `${pct(t.questoesOk, t.questoes)}% das respondidas`)}${stat('No caderno de erros', errorEntries().length)}${stat('Dias de estudo', days.length)}</div>
  <div class="grid-2 mt-lg"><div class="card"><h3>Acerto por disciplina</h3>${barChart(acc, { title: 'Percentual de acerto por disciplina', cols: ['Disciplina', 'Acerto'], ref: 70 })}</div>
    <div class="card"><h3>Evolução diária do acerto</h3>${lineChart(days.slice(-30).map((d) => ({ label: d.dia.slice(8) + '/' + d.dia.slice(5, 7), value: pct(d.ok, d.n), tip: `${d.dia.slice(8)}/${d.dia.slice(5, 7)}: ${pct(d.ok, d.n)}% em ${plural(d.n, 'resposta', 'respostas')}` })), { title: 'Percentual de acerto por dia', cols: ['Dia', 'Acerto'], ref: 70 })}</div></div>
  ${sims.length ? `<div class="card mt"><h3>Evolução nos simulados</h3>${lineChart(sims.map((s, i) => ({ label: String(i + 1), value: pct(s.score, s.total), tip: `${s.titulo} (${fmtDate(s.end)}): ${s.score}/${s.total}, ${pct(s.score, s.total)}%` })), { title: 'Aproveitamento em cada simulado, em ordem cronológica', cols: ['Simulado', 'Aproveitamento'], ref: 70 })}<p class="tiny muted mb0">Cada ponto é um simulado, em ordem cronológica.</p></div>` : ''}
  <div class="grid-2 mt"><div class="card"><h3>Por dificuldade</h3><div class="table-wrap"><table class="table"><thead><tr><th>Nível</th><th class="num">Tentativas</th><th class="num">Acerto</th></tr></thead><tbody>${[1, 2, 3].filter((n) => gn[n]).map((n) => `<tr><td>${lvlDots(n)} ${LVL[n]}</td><td class="num">${gn[n].tentativas}</td><td class="num">${pct(gn[n].acertos, gn[n].tentativas)}%</td></tr>`).join('')}</tbody></table></div></div>
    <div class="card"><h3>Por origem da questão</h3><div class="table-wrap"><table class="table"><thead><tr><th>Origem</th><th class="num">Tentativas</th><th class="num">Acerto</th></tr></thead><tbody>${Object.entries(go2).map(([o, v]) => `<tr><td>${esc(ORIGEM[o])}</td><td class="num">${v.tentativas}</td><td class="num">${pct(v.acertos, v.tentativas)}%</td></tr>`).join('')}</tbody></table></div></div></div>
  <div class="card mt"><h3>Desempenho por assunto</h3><p class="small muted">Do menor para o maior acerto. O reforço é indicado para assuntos com pelo menos 5 tentativas e menos de 70% de acerto.</p><div class="table-wrap"><table class="table"><thead><tr><th>Assunto</th><th>Disciplina</th><th class="num">Questões</th><th class="num">Tentativas</th><th class="num">Acerto</th><th>Nível</th><th>Situação</th><th></th></tr></thead><tbody>${rows.map((r) => `<tr><td>${esc(assName(r.a))}</td><td>${esc(DB.ass[r.a].disciplina)}</td><td class="num">${r.questoes}/${DB.ass[r.a].total_questoes}</td><td class="num">${r.tentativas}</td><td class="num">${Math.round(r.taxa * 100)}%</td><td>${lvlDots(levelFor(r.a))}</td><td>${r.tentativas >= 5 && r.taxa < 0.7 ? `<span class="tag warn">${icon('alert')}Reforçar</span>` : r.tentativas >= 5 ? `<span class="tag good">${icon('check')}Adequado</span>` : '<span class="tag">Poucos dados</span>'}</td><td class="nowrap"><a href="${href('estudos/mod-' + r.a)}">Teoria</a> · <a href="${href('sessao?ass=' + r.a + '&n=10')}">Praticar</a></td></tr>`).join('')}</tbody></table></div></div>
  ${rec.length ? `<h2 class="mt-lg">Materiais recomendados para os assuntos com menor acerto</h2><div class="grid">${rec.map((id) => matCard(DB.mat[id])).join('')}</div><div class="row mt"><a class="btn primary" href="${href('sessao?modo=reforco&n=15')}">${icon('target')}Sessão de reforço com 15 questões</a></div>` : ''}`;
  return { title: 'Meu desempenho', html };
}

const AICO = { sessao: 'help', simulado: 'timer', flashcards: 'cards', plano: 'calendar', dados: 'download' };
export function history() {
  const items = S.activity, byDay = {};
  items.forEach((a) => (byDay[fmtDate(a.t)] ||= []).push(a));
  const html = `<div class="page-head"><h1>Histórico de atividades</h1><p>Sessões, simulados, revisões de flashcards e ações de dados registradas neste navegador. São guardados os 400 registros mais recentes.</p></div>
  ${items.length ? Object.entries(byDay).map(([d, arr]) => `<h2 class="sec-title">${d}</h2><ul class="list card">${arr.map((a) => `<li><span class="mat-ico">${icon(AICO[a.type] || 'clock')}</span><div class="grow">${esc(a.label)}<div class="small muted">${new Date(a.t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div></div>${a.ref ? `<a class="btn sm" href="${href(a.ref)}">Abrir</a>` : ''}</li>`).join('')}</ul>`).join('') : empty('clock', 'Nenhuma atividade registrada', 'O histórico começa a ser preenchido na primeira sessão de questões.', `<a class="btn primary" href="${href('questoes')}">Praticar questões</a>`)}`;
  return { title: 'Histórico de atividades', html };
}
