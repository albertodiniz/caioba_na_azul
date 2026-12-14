// Inicialização, estrutura da página, menu lateral, tema e despacho de rotas.
import { $, $$, esc, icon, bindCharts, bindTabs, drawCharts, toast } from './ui.js';
import { loadData, DB } from './data.js';
import { S, loadState, save, dueReviews, dueCards, storageAvailable } from './progress.js';
import { route, match, href } from './router.js';
import * as dashboard from './dashboard.js';
import * as quiz from './quiz.js';
import * as sims from './simulations.js';
import * as study from './study.js';
import * as materials from './materials.js';
import * as flash from './flashcards.js';
import * as plans from './plans.js';
import * as info from './info.js';
import * as gabarito from './gabarito.js';

const NAV = [
  ['Visão geral', [['', 'Dashboard', 'home'], ['plano', 'Plano de estudos', 'calendar'], ['continuar', 'Continuar estudando', 'play']]],
  ['Aprendizagem', [['estudos', 'Central de estudos', 'book'], ['videos', 'Videoaulas', 'video'], ['documentos', 'Documentos e PDFs', 'file'], ['biblioteca', 'Biblioteca de materiais', 'library'], ['formulas', 'Fórmulas e conceitos', 'sigma'], ['glossario', 'Glossário aeronáutico', 'az']]],
  ['Treinamento', [['questoes', 'Banco de questões', 'help'], ['disciplinas', 'Questões por disciplina', 'layers'], ['gabarito', 'Explicação do gabarito', 'shield'], ['relatos', 'Questões relatadas por candidatos', 'users'], ['simulados', 'Simulados', 'timer'], ['flashcards', 'Flashcards', 'cards']]],
  ['Acompanhamento', [['desempenho', 'Meu desempenho', 'chart'], ['erros', 'Caderno de erros', 'alert'], ['favoritas', 'Questões favoritas', 'star'], ['historico', 'Histórico de atividades', 'clock']]],
  ['Informações', [['avaliacao', 'Sobre a avaliação técnica', 'info'], ['atualizacoes', 'Atualizações normativas', 'refresh'], ['fontes', 'Fontes e referências', 'link'], ['sobre', 'Sobre o portal', 'plane']]],
];

route('', dashboard.home, '');
route('plano', plans.page); route('plano/:id', plans.page);
route('continuar', dashboard.continuar);
route('estudos', study.index); route('estudos/:id', study.modulePage);
route('videos', materials.videos); route('documentos', materials.docs); route('biblioteca', materials.library);
route('material/:id', materials.detail, 'biblioteca');
route('formulas', study.formulas); route('glossario', study.glossary);
route('questoes', quiz.config); route('sessao', quiz.session, 'questoes'); route('questao/:id', quiz.single, 'questoes');
route('disciplinas', quiz.byDiscipline); route('relatos', info.reports);
route('gabarito', gabarito.page); route('gabarito/:id', gabarito.one);
route('simulados', sims.index); route('simulado', sims.run, 'simulados'); route('resultado/:id', sims.result, 'simulados');
route('flashcards', flash.page);
route('desempenho', dashboard.performance); route('erros', quiz.errors); route('favoritas', quiz.favorites); route('historico', dashboard.history);
route('avaliacao', info.exam); route('atualizacoes', info.updates); route('fontes', materials.sources); route('sobre', info.about);

function applyTheme() {
  const t = S.theme === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : S.theme;
  document.documentElement.dataset.theme = t;
  const b = $('#theme-btn'); if (b) { b.innerHTML = icon(t === 'dark' ? 'sun' : 'moon'); b.setAttribute('aria-label', t === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'); }
}

function shell() {
  $('#app').innerHTML = `
  <a class="skip" href="#view">Ir para o conteúdo</a>
  <div class="app" id="layout">
    <aside class="sidebar" id="sidebar" aria-label="Menu principal">
      <a class="brand" href="#/"><span class="brand-mark">${icon('plane')}</span><span>Preparatório Pilotos<small>Avaliação técnica · estudo independente</small></span></a>
      <nav class="nav" id="nav"></nav>
      <div class="side-foot">Portal independente, sem vínculo com a Azul Linhas Aéreas. O progresso fica salvo apenas neste navegador.</div>
    </aside>
    <div class="backdrop" id="backdrop"></div>
    <div class="main">
      <header class="topbar">
        <button class="icon-btn" id="menu-btn" aria-label="Abrir menu" aria-controls="sidebar" aria-expanded="false">${icon('menu')}</button>
        <h1 id="page-title">Dashboard</h1><span class="spacer"></span>
        <a class="btn sm" href="#/continuar">${icon('play')}<span>Continuar</span></a>
        <button class="icon-btn" id="theme-btn"></button>
      </header>
      <main class="content" id="view" tabindex="-1"></main>
    </div>
  </div>`;
  $('#menu-btn').addEventListener('click', () => toggleNav());
  $('#backdrop').addEventListener('click', () => toggleNav(false));
  $('#theme-btn').addEventListener('click', () => { S.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleNav(false); });
  applyTheme();
}
function toggleNav(open) {
  const l = $('#layout'), on = open ?? !l.classList.contains('nav-open');
  l.classList.toggle('nav-open', on); $('#menu-btn').setAttribute('aria-expanded', on);
}
function renderNav(active) {
  const badges = { erros: dueReviews().length, flashcards: dueCards().length };
  $('#nav').innerHTML = NAV.map(([title, items]) => `<div class="nav-group"><div class="nav-title">${title}</div>${items.map(([p, label, ic]) =>
    `<a href="${href(p)}" ${p === active ? 'aria-current="page"' : ''}>${icon(ic)}<span>${label}</span>${badges[p] ? `<span class="badge" title="Revisões pendentes">${badges[p]}</span>` : ''}</a>`).join('')}</div>`).join('');
}

let cleanup = null;
async function render() {
  const m = match(), view = $('#view');
  if (cleanup) { try { cleanup(); } catch (e) { /* ignora */ } cleanup = null; }
  toggleNav(false);
  if (!m) { view.innerHTML = `<div class="empty">${icon('alert')}<h3>Página não encontrada</h3><p>O endereço não corresponde a nenhuma seção do portal.</p><a class="btn primary" href="#/">Ir para o dashboard</a></div>`; $('#page-title').textContent = 'Página não encontrada'; document.title = 'Página não encontrada · Preparatório Pilotos'; renderNav(null); return; }
  let page;
  try { page = await m.handler(m); } catch (e) {
    console.error(e);
    view.innerHTML = `<div class="empty">${icon('alert')}<h3>Não foi possível exibir esta página</h3><p>${esc(e.message)}</p><a class="btn primary" href="#/">Voltar ao dashboard</a></div>`; return;
  }
  // Cada página é montada em um contêiner novo, para que os ouvintes de eventos da página anterior sejam descartados.
  const wrap = document.createElement('div');
  wrap.innerHTML = page.html + `<p class="disclaimer">Ambiente independente de preparação teórica. Não substitui treinamento certificado, manuais operacionais nem regulamentos oficiais, e não tem vínculo com a Azul Linhas Aéreas. Relatos de candidatos não são confirmação oficial do conteúdo da prova.</p>`;
  $('#page-title').textContent = page.title; document.title = page.title + ' · Preparatório Pilotos';
  renderNav(m.navKey);
  view.replaceChildren(wrap);
  if (page.mount) cleanup = page.mount(wrap) || null;
  drawCharts(wrap);
  if (!m.query.keep) { window.scrollTo(0, 0); }
  view.focus({ preventScroll: true });
}
export const rerender = () => render();

async function boot() {
  loadState();
  try { await loadData(); } catch (e) {
    const local = location.protocol === 'file:';
    $('#app').innerHTML = `<div class="loading"><div><h2>Não foi possível carregar os dados do portal</h2><p>${esc(e.message)}</p>${local
      ? '<p>O portal foi aberto diretamente do disco (file://). Os navegadores bloqueiam a leitura dos arquivos de dados nesse modo. Publique a pasta no GitHub Pages ou sirva-a por um servidor HTTP local. As instruções estão no README.</p>'
      : '<p>Verifique a conexão e se a pasta <code>data/</code> foi publicada junto com o site. Depois, recarregue a página.</p>'}<button class="btn primary" onclick="location.reload()">Tentar novamente</button></div></div>`;
    return;
  }
  shell(); bindCharts(); bindTabs();
  window.addEventListener('hashchange', render);
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
  await render();
  if (!storageAvailable()) toast('O navegador bloqueou o armazenamento local. O progresso não será salvo.');
}
boot();
