// Biblioteca de materiais: cartões, listas com filtros, página de detalhe e fontes.
import { $, $$, esc, icon, fmtDate, plural, empty, callout } from './ui.js';
import { DB, assName, discName } from './data.js';
import { markSeen, S } from './progress.js';
import { href } from './router.js';

const ICO = { video: 'video', norma: 'file', manual: 'book', artigo: 'file', prova: 'help', web: 'link' };
const VCLS = { A: 'good', B: 'good', C: 'warn', D: 'info' };
const VSHORT = { A: 'Conferido em 13/12/2026', B: 'Conferido em dez/2026', C: 'Só o título conferido', D: 'Índice oficial conferido' };

export function matCard(m) {
  if (!m) return '';
  return `<article class="mat"><div class="mat-top"><span class="mat-ico">${icon(ICO[m.tipo])}</span><div><h4><a href="${href('material/' + m.id)}">${esc(m.titulo)}</a></h4><div class="inst">${esc(m.autor)}</div></div></div>
    <p class="desc">${esc(m.descricao)}</p>
    <div class="foot"><span class="tag">${esc(m.formato)}</span><span class="tag">${esc(m.idioma)}</span><span class="tag ${VCLS[m.verificacao]}" title="${esc(m.verificacao_rotulo)}">${VSHORT[m.verificacao]}</span></div>
    <div class="row"><a class="btn sm primary" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${icon('external')}Acessar</a><a class="btn sm" href="${href('material/' + m.id)}">Detalhes</a></div></article>`;
}

function listPage(title, intro, items, { tipos = true } = {}) {
  const opt = (v, l) => `<option value="${v}">${esc(l)}</option>`;
  const tiposOpt = [...new Set(items.map((m) => m.tipo))].map((t) => opt(t, items.find((m) => m.tipo === t).tipo_rotulo)).join('');
  const classes = [...new Set(items.map((m) => m.classe))].map((c) => opt(c, items.find((m) => m.classe === c).classe_rotulo)).join('');
  const html = `<div class="page-head"><h1>${title}</h1><p>${intro}</p></div>
  <div class="card flat row" id="filters"><label class="search"><span class="sr-only">Buscar</span>${icon('search')}<input type="search" id="f-q" placeholder="Buscar por título, autor ou assunto"></label>
    <select id="f-d" style="width:auto" aria-label="Disciplina"><option value="">Todas as disciplinas</option>${DB.disciplinas.map((d) => opt(d.id, d.nome)).join('')}${opt('GER', 'Processo seletivo')}</select>
    ${tipos ? `<select id="f-t" style="width:auto" aria-label="Tipo"><option value="">Todos os tipos</option>${tiposOpt}</select>` : ''}
    <select id="f-c" style="width:auto" aria-label="Classificação"><option value="">Todas as classificações</option>${classes}</select>
    <select id="f-l" style="width:auto" aria-label="Idioma"><option value="">Todos os idiomas</option>${opt('Português', 'Português')}${opt('Inglês', 'Inglês')}</select></div>
  <p class="small muted mt" id="count" aria-live="polite"></p>
  <div class="grid" id="mats">${items.map((m) => `<div data-m data-d="${m.disciplinas.join(' ')}" data-t="${m.tipo}" data-c="${m.classe}" data-l="${m.idioma}" data-s="${esc((m.titulo + ' ' + m.autor + ' ' + m.descricao + ' ' + m.assuntos.map(assName).join(' ')).toLowerCase())}">${matCard(m)}</div>`).join('')}</div>
  <div id="none" hidden>${empty('search', 'Nenhum material encontrado', 'Ajuste os filtros ou limpe a busca.')}</div>`;
  return { title, html, mount(root) {
    const apply = () => {
      const q = $('#f-q', root).value.trim().toLowerCase(), d = $('#f-d', root).value, t = $('#f-t', root)?.value || '', c = $('#f-c', root).value, l = $('#f-l', root).value;
      let n = 0;
      $$('[data-m]', root).forEach((el) => { const ok = (!q || el.dataset.s.includes(q)) && (!d || el.dataset.d.split(' ').includes(d)) && (!t || el.dataset.t === t) && (!c || el.dataset.c === c) && (!l || el.dataset.l === l); el.hidden = !ok; if (ok) n++; });
      $('#count', root).textContent = `${plural(n, 'material', 'materiais')} de ${items.length}.`; $('#none', root).hidden = n > 0;
    };
    $('#filters', root).addEventListener('input', apply); apply();
  } };
}
export const library = () => listPage('Biblioteca de materiais', `Todos os ${DB.materials.length} materiais de apoio, com link direto, classificação de confiabilidade e data de verificação. Cada material está ligado aos módulos teóricos e às questões que tratam do mesmo assunto.`, DB.materials);
export const videos = () => listPage('Videoaulas', `${DB.videos.length} videoaulas localizadas na pesquisa, a maioria em português. Os vídeos foram encontrados por busca: só o título foi conferido, e o conteúdo não foi assistido. Minutagens não são indicadas.`, DB.videos, { tipos: false });
export const docs = () => listPage('Documentos e PDFs', `${DB.docs.length} normas, manuais, artigos e provas públicas. Os links levam às fontes originais; nenhum arquivo é redistribuído pelo portal.`, DB.docs);

export function detail({ params }) {
  const m = DB.mat[params.id];
  if (!m) return { title: 'Material', html: empty('alert', 'Material não encontrado', 'O identificador não corresponde a nenhum material da biblioteca.', `<a class="btn primary" href="${href('biblioteca')}">Abrir a biblioteca</a>`) };
  markSeen(m.id);
  const qids = DB.matQ[m.id] || [], mods = m.assuntos.map((a) => DB.mod['mod-' + a]).filter(Boolean);
  const html = `<a class="btn sm ghost" href="javascript:history.back()">${icon('left')}Voltar</a>
  <div class="card mt"><div class="mat-top"><span class="mat-ico">${icon(ICO[m.tipo])}</span><div><h1 style="font-size:1.35rem;margin-bottom:4px">${esc(m.titulo)}</h1><div class="muted">${esc(m.autor)}</div></div></div>
    <p class="mt">${esc(m.descricao)}</p>
    <div class="row"><a class="btn primary" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${icon('external')}Acessar a fonte original</a></div>
    <dl class="kv mt-lg"><dt>Identificador</dt><dd class="mono">${m.id}</dd><dt>Tipo e formato</dt><dd>${esc(m.tipo_rotulo)} · ${esc(m.formato)}</dd><dt>Classificação</dt><dd>${esc(m.classe_rotulo)}</dd><dt>Idioma</dt><dd>${esc(m.idioma)}</dd><dt>Acesso</dt><dd>${m.gratuito ? 'Gratuito' : 'Pago'}</dd>
      <dt>Versão ou data</dt><dd>${esc(m.versao || 'Não informada')}</dd><dt>Verificação</dt><dd>${esc(m.verificacao_rotulo)}</dd><dt>Status de acesso</dt><dd>${esc(m.status_acesso)}</dd>
      <dt>Duração, páginas e minutagem</dt><dd>Não levantadas nesta verificação</dd><dt>Disciplinas</dt><dd>${m.disciplinas.map((d) => esc(d === 'GER' ? 'Processo seletivo' : discName(d))).join(', ')}</dd>
      <dt>Assuntos</dt><dd>${m.assuntos.filter((a) => DB.ass[a]).map((a) => esc(assName(a))).join('; ') || '—'}</dd><dt>Link</dt><dd><a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${esc(m.url)}</a></dd></dl></div>
  ${m.classe === 'historico' ? `<div class="mt">${callout('warn', '<p>Material histórico ou de edição anterior. Serve para estudo, mas não deve ser usado como norma vigente.</p>', 'alert')}</div>` : ''}
  ${mods.length ? `<h2 class="mt-lg">Módulos teóricos relacionados</h2><div class="grid">${mods.map((x) => `<a class="card link" href="${href('estudos/' + x.id)}"><div class="small muted">${esc(discName(x.disciplina))}</div><strong>${esc(x.titulo)}</strong></a>`).join('')}</div>` : ''}
  <h2 class="mt-lg">Questões relacionadas</h2>
  ${qids.length ? `<p class="muted">${plural(qids.length, 'questão cita', 'questões citam')} este material como referência ou apoio.</p><div class="row"><a class="btn primary" href="${href('sessao?ids=' + qids.slice(0, 40).join(',') + '&t=' + encodeURIComponent('Questões ligadas a: ' + m.titulo.slice(0, 40)))}">${icon('play')}Praticar estas questões</a></div>
  <ul class="list card mt">${qids.slice(0, 12).map((id) => `<li><span class="mono small">${id}</span><span class="grow">${esc(DB.q[id].enunciado.slice(0, 110))}…</span><a class="btn sm" href="${href('questao/' + id)}">Abrir</a></li>`).join('')}</ul>${qids.length > 12 ? `<p class="small muted">Mostrando 12 de ${qids.length}.</p>` : ''}` : '<p class="muted">Nenhuma questão cita diretamente este material. Veja os módulos relacionados.</p>'}`;
  return { title: m.titulo, html };
}

export function sources() {
  const order = ['oficial', 'manual', 'academico', 'complementar', 'relato', 'historico'];
  const byV = (v) => DB.materials.filter((m) => m.verificacao === v).length;
  const html = `<div class="page-head"><h1>Fontes e referências</h1><p>Todas as fontes usadas no portal, agrupadas pela classificação de confiabilidade. A verificação foi feita em dezembro de 2026.</p></div>
  <div class="grid-4"><div class="stat"><div class="k">Fontes cadastradas</div><div class="v">${DB.materials.length}</div></div><div class="stat"><div class="k">Abertas e conferidas</div><div class="v">${byV('A') + byV('B')}</div><div class="s">Conteúdo lido na pesquisa</div></div><div class="stat"><div class="k">Índice oficial conferido</div><div class="v">${byV('D')}</div><div class="s">Arquivo não aberto um a um</div></div><div class="stat"><div class="k">Só o título conferido</div><div class="v">${byV('C')}</div><div class="s">Principalmente vídeos</div></div></div>
  <div class="mt">${callout('', '<p>As normas do DECEA (ICA 100-12, ICA 100-37 e ICA 100-11) foram localizadas no portal oficial, mas o texto dos artigos é carregado dinamicamente e não pôde ser lido nesta pesquisa. As questões de regulamento citam o documento e o tema; quando há número de item, ele vem da AIP Brasil ou da edição de 2016 da ICA 100-12, o que está indicado na própria referência.</p>')}</div>
  ${order.map((c) => { const ms = DB.materials.filter((m) => m.classe === c); if (!ms.length) return ''; return `<h2 class="mt-lg">${esc(ms[0].classe_rotulo)} <span class="muted small">(${ms.length})</span></h2><div class="table-wrap"><table class="table"><thead><tr><th>Título</th><th>Autor ou instituição</th><th>Versão ou data</th><th>Verificação</th></tr></thead><tbody>${ms.map((m) => `<tr><td><a href="${href('material/' + m.id)}">${esc(m.titulo)}</a></td><td>${esc(m.autor)}</td><td>${esc(m.versao || '—')}</td><td><span class="tag ${VCLS[m.verificacao]}">${VSHORT[m.verificacao]}</span></td></tr>`).join('')}</tbody></table></div>`; }).join('')}`;
  return { title: 'Fontes e referências', html };
}
