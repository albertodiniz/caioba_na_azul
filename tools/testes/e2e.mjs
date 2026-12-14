// Teste funcional do portal em navegador headless, servido em subdiretório (como no GitHub Pages).
// Requer Node.js 18+ e Playwright (npm i playwright). O servidor HTTP abaixo existe só durante o teste.
// Uso:  node tools/testes/e2e.mjs
// Opcional: PLAYWRIGHT_PATH=/caminho/para/playwright/index.mjs  CHROME_PATH=/caminho/do/chrome
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = await import(process.env.PLAYWRIGHT_PATH || 'playwright');
const PROJ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'); const ROOT = path.dirname(PROJ); const BASE = 'http://localhost:8765/' + encodeURIComponent(path.basename(PROJ)) + '/';
const OUT = path.join(PROJ, 'tools', 'testes', 'saida'); fs.mkdirSync(OUT, { recursive: true });
const QS = JSON.parse(fs.readFileSync(path.join(PROJ, 'data', 'questions.json'), 'utf8')); const N_MET = QS.filter((q) => q.disciplina === 'MET').length;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end('404'); } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); }).listen(8765);
const results = []; const errors = [];
const ok = (name, cond, extra = '') => { results.push([cond ? 'OK  ' : 'FALHA', name, extra]); };
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), headless: true, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('response', (r) => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });
const goto = async (h) => { await page.goto(BASE + '#/' + h); await page.waitForTimeout(250); };
const txt = (s) => page.locator(s).first().innerText();
const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });

await page.goto(BASE); await page.waitForSelector('#view .hero', { timeout: 15000 });
ok('carrega em subdiretório e mostra o dashboard', true);
ok('estado inicial sem números fictícios', (await txt('#view')).includes('Comece pelo simulado diagnóstico'));
await shot('01-dashboard-inicial');
// todas as rotas do menu
const routes = ['', 'plano', 'plano/plano-15', 'plano/plano-30', 'continuar', 'estudos', 'estudos/mod-met-pres', 'estudos/mod-prf-pista', 'estudos/mod-reg-alt', 'videos', 'documentos', 'biblioteca', 'material/m-aip-enr17', 'formulas', 'glossario', 'questoes', 'sessao', 'questao/MET-0001', 'disciplinas', 'relatos', 'relatos?tab=pendentes', 'simulados', 'simulado', 'flashcards', 'desempenho', 'erros', 'favoritas', 'historico', 'avaliacao', 'atualizacoes', 'fontes', 'sobre', 'gabarito', 'gabarito?d=MET&p=2', 'gabarito?m=anterior', 'gabarito/MET-0074', 'gabarito/REG-0037', 'rota-inexistente'];
for (const r of routes) { await goto(r); const t = await txt('#view'); ok('rota #/' + r, t.length > 40 && !t.includes('Não foi possível exibir'), (await page.title()).slice(0, 40)); }
const navLinks = await page.locator('#nav a').count(); ok('menu lateral com 23 itens, incluindo Explicação do gabarito', navLinks === 23 && (await page.locator('#nav a[href="#/gabarito"]').innerText()).includes('Explicação do gabarito'), String(navLinks));
// todos os módulos e diagramas
const mods = await page.evaluate(async () => (await (await fetch('data/study-modules.json')).json()).map((m) => m.id));
let modFail = 0; for (const m of mods) { await goto('estudos/' + m); const n = await page.locator('article.mod section').count(); if (n !== 15) modFail++; }
ok(`todos os ${mods.length} módulos exibem 15 seções`, modFail === 0, 'falhas: ' + modFail);
await goto('estudos/mod-prf-pista'); await page.locator('[data-i="swy"]').fill('400'); await page.waitForTimeout(100);
ok('diagrama interativo de pista recalcula a ASDA', (await txt('[data-o="tbl"]')).includes('2900 m'));
await shot('02-modulo-pista');
// sessão de prática
await goto('questoes'); await page.locator('input[name=disc][value=MET]').check({ force: true }); await page.locator('input[name=n]').fill('3'); await page.waitForTimeout(100);
ok('filtro mostra contagem disponível', (await txt('#avail')).includes(String(N_MET)), String(N_MET));
await page.click('#cfg button[type=submit]'); await page.waitForSelector('#qf');
ok('gabarito oculto antes de confirmar', (await page.locator('.alt.ok').count()) === 0 && (await page.locator('.fb').count()) === 0);
ok('botão confirmar desabilitado sem seleção', await page.locator('#confirm').isDisabled());
const answer = async (right) => { const cor = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('ppa.progresso.v1')).session; return window.__q?.[s.qids[s.i]]; }); const id = await txt('.q-meta .id'); const c = await page.evaluate(async (id) => (await (await fetch('data/questions.json')).json()).find((q) => q.id === id).correta, id); const pick = right ? c : (c === 'A' ? 'B' : 'A'); await page.locator(`.alt input[value=${pick}]`).check({ force: true }); await page.click('#confirm'); await page.waitForSelector('.fb'); return id; };
const q1 = await answer(true);
ok('feedback: acerto, explicação, alternativas, conceitos, materiais', (await txt('.fb')).includes('Resposta correta') && (await page.locator('.fb-sec').count()) >= 5 && (await page.locator('.fb .mat').count()) >= 1);
ok('alternativa correta destacada', (await page.locator('.alt.ok').count()) === 1);
// aba "Explicação do gabarito" na questão respondida
{ const tabs = page.locator('.fb [role=tab]'); const names = await tabs.allInnerTexts();
  ok('correção em abas; a primeira é Explicação do gabarito', names.length === 3 && names[0] === 'Explicação do gabarito' && (await tabs.nth(0).getAttribute('aria-selected')) === 'true', names.join(' | '));
  const p1 = page.locator('.fb [role=tabpanel]').nth(0), t1 = await p1.innerText();
  ok('aba do gabarito: explicação, alternativas e como foi conferido', await p1.isVisible() && t1.includes('Gabarito:') && /EXPLICAÇÃO TÉCNICA/i.test(t1) && /ANÁLISE DAS ALTERNATIVAS/i.test(t1) && /COMO ESTE GABARITO FOI CONFERIDO/i.test(t1) && t1.includes('O que foi conferido') && t1.includes('Data da checagem'));
  ok('aba do gabarito: selo do método e link para a fonte', (await p1.locator('.gab-kv .tag').count()) === 1 && (await p1.locator('.gab-kv a[target=_blank]').count()) <= 1);
  ok('demais abas ficam ocultas até serem abertas', !(await page.locator('.fb [role=tabpanel]').nth(1).isVisible()) && !(await page.locator('.fb [role=tabpanel]').nth(2).isVisible()));
  await tabs.nth(1).click(); await page.waitForTimeout(80);
  ok('clicar na aba Fórmulas e conceitos troca o painel', await page.locator('.fb [role=tabpanel]').nth(1).isVisible() && !(await p1.isVisible()) && (await tabs.nth(1).getAttribute('aria-selected')) === 'true');
  await tabs.nth(1).press('ArrowRight'); await page.waitForTimeout(80);
  ok('setas do teclado mudam de aba', await page.locator('.fb [role=tabpanel]').nth(2).isVisible() && (await page.locator('.fb [role=tabpanel] .mat').count()) >= 1);
  await tabs.nth(2).press('Home'); await page.waitForTimeout(80); ok('tecla Home volta à Explicação do gabarito', await p1.isVisible()); }
await shot('03-questao-feedback');
await page.click('#next'); await page.waitForTimeout(150); const q2 = await answer(false);
ok('feedback de erro mostra alternativa marcada', (await page.locator('.alt.no').count()) === 1 && (await txt('.fb')).includes('Resposta incorreta'));
await page.click('[data-fav]'); await page.click('#next'); await page.waitForTimeout(150); await answer(false); await page.click('#next'); await page.waitForTimeout(200);
ok('resumo da sessão', (await txt('#view')).includes('Resultado da sessão') && (await txt('#view')).includes('1/3'));
// persistência
await page.reload(); await page.waitForSelector('#view'); await goto('erros');
ok('caderno de erros registra 2 erros após recarregar', (await page.locator('details.acc').count()) === 2);
ok('caderno mostra revisão sugerida', (await page.locator('details.acc').first().innerText()).includes('Revisar em'));
await goto('favoritas'); ok('favorita registrada', (await txt('#favs')).includes(q2));
await goto(''); const dash = await txt('#view'); ok('dashboard calculado dos dados reais (3 respondidas, 33%)', /Questões respondidas\s*3/.test(dash) && dash.includes('33%'), '');
await shot('04-dashboard-com-dados');
await goto('desempenho'); ok('desempenho com gráficos e tabela', (await page.locator('.chart .hbars').count()) >= 1 && (await page.locator('.chart .lchart svg').count()) >= 1 && (await txt('#view')).includes('Desempenho por assunto'));
await page.locator('[data-chart-toggle]').first().click(); ok('gráfico tem visão em tabela', await page.locator('.chart .table-wrap').first().isVisible());
// questão avulsa e pendente
await goto('questao/REG-0001'); await page.locator('.alt input[value=A]').check({ force: true }); await page.click('#confirm'); await page.waitForSelector('.fb'); ok('questão avulsa corrige', (await page.locator('.alt.ok').count()) === 1);
await goto('relatos?tab=pendentes'); await page.locator('a.btn.primary').first().click(); await page.waitForSelector('#qf'); ok('questão pendente sinalizada', (await txt('#view')).includes('Validação pendente'));
// página Explicação do gabarito
{ const CK = JSON.parse(fs.readFileSync(path.join(PROJ, 'data', 'checagem.json'), 'utf8')); const byM = Object.fromEntries(CK.metodos.map((m) => [m.id, m.total]));
  await goto('gabarito'); const g = await txt('#view');
  ok('Explicação do gabarito: resumo com todas as questões conferidas', g.includes(`${QS.length}/${QS.length}`) && g.includes('Esta página mostra as respostas') && (await page.locator('#gl details').count()) === 20, String(await page.locator('#gl details').count()));
  ok('Explicação do gabarito: respostas fechadas até abrir', (await page.locator('#gl details[open]').count()) === 0 && (await page.locator('#gl .gab-alts').count()) === 0);
  await page.locator('#gl details').first().locator('summary').click(); await page.waitForTimeout(150);
  const b = await page.locator('#gl details').first().locator('.acc-body').innerText();
  ok('Explicação do gabarito: abrir mostra gabarito, análise e conferência', b.includes('Alternativa correta') && b.includes('Gabarito:') && /COMO ESTE GABARITO FOI CONFERIDO/i.test(b) && b.includes('O que foi conferido') && (await page.locator('#gl details').first().locator('.gab-alts li.ok').count()) === 1);
  await shot('10-explicacao-do-gabarito');
  await page.locator('#legend summary').click(); await page.waitForTimeout(100); const lg = await txt('#legend');
  ok('legenda dos selos com contagens e limites da checagem', CK.metodos.every((m) => lg.includes(m.rotulo)) && /limites desta checagem/i.test(lg) && lg.includes('Nenhum instrutor'));
  await page.selectOption('#gf select[name=d]', 'MET'); await page.waitForTimeout(300);
  ok('filtro por disciplina', (await txt('#gf')).includes(`${N_MET} questões`), (await txt('#gf')).slice(-60));
  await page.locator('.pager a').last().click(); await page.waitForTimeout(300); ok('paginação', (await txt('.pager')).includes('Página 2 de') && page.url().includes('p=2') && (await page.locator('#gl details').count()) === 20);
  await goto('gabarito?m=anterior'); ok('filtro por método (edição anterior)', (await page.locator('#gl details').count()) === byM.anterior && byM.anterior > 0, String(byM.anterior));
  await goto('gabarito?c=1'); ok('filtro de questões corrigidas', (await txt('#gf')).includes(`${CK.corrigidas.length} questões`));
  await goto('gabarito'); await page.fill('#gf input[name=q]', 'MET-0074'); await page.press('#gf input[name=q]', 'Enter'); await page.waitForTimeout(300);
  ok('busca por código', (await page.locator('#gl details').count()) === 1 && (await txt('#gl')).includes('MET-0074'));
  await page.fill('#gf input[name=q]', 'zzzzqqq'); await page.press('#gf input[name=q]', 'Enter'); await page.waitForTimeout(300); ok('busca sem resultado mostra estado vazio', (await txt('#gl')).includes('Nenhuma questão encontrada'));
  await goto('gabarito/PRF-0032'); const one = await txt('#view');
  ok('página própria da explicação mostra a correção feita', one.includes('PRF-0032') && one.includes('O que foi corrigido') && one.includes('Corrigida na checagem') && (await page.locator('.gab-alts li.ok').count()) === 1);
  await goto('gabarito/REG-0037'); ok('questão pendente tem explicação e aviso', (await txt('#view')).includes('Validação pendente') && (await txt('#view')).includes('O que foi conferido'));
  await goto('gabarito/XXX-9999'); ok('explicação de questão inexistente', (await txt('#view')).includes('Questão não encontrada'));
  // todas as questões: registro completo exibido sem erro
  const bad = await page.evaluate(async () => { const { DB } = await import('./js/data.js'); const { gabaritoBody } = await import('./js/gabarito.js'); const out = []; for (const q of [...DB.questions, ...DB.pending]) { try { const h = gabaritoBody(q); if (!h.includes('O que foi conferido') || !h.includes('Gabarito: ' + q.correta) || h.includes('undefined') || h.includes('null')) out.push(q.id); } catch (e) { out.push(q.id + ':' + e.message); } } return out; });
  ok(`explicação do gabarito gerada para as ${QS.length} questões e as pendentes`, bad.length === 0, bad.slice(0, 5).join(', ')); }
// relatos
await goto('relatos'); ok('26 relatos listados', (await page.locator('#rl details').count()) === 26); await page.locator('input[name=st][value=incorreta]').check({ force: true }); await page.waitForTimeout(100); ok('filtro de status dos relatos', (await page.locator('#rl details:visible').count()) === 1);
// simulado
await goto('simulados'); await page.click('[data-quick="10"]'); await page.waitForSelector('.sim-bar');
ok('simulado com cronômetro', /\d+:\d\d/.test(await txt('#timer')));
for (let i = 0; i < 4; i++) { await page.locator('.alt input[value=B]').check({ force: true }); await page.waitForTimeout(120); await page.click('#next'); await page.waitForTimeout(120); }
await page.click('#mark'); await page.waitForTimeout(100); ok('marcar para revisão', (await page.locator('.sim-n.mark').count()) === 1);
await page.click('[data-go="0"]'); await page.waitForTimeout(100); await page.locator('.alt input[value=C]').check({ force: true }); await page.waitForTimeout(120); ok('alterar resposta no simulado', await page.locator('.alt input[value=C]').isChecked());
ok('sem gabarito durante o simulado', (await page.locator('.alt.ok,.fb').count()) === 0);
await page.reload(); await page.waitForSelector('.sim-bar'); ok('simulado retomado após recarregar', (await page.locator('.sim-n.ans').count()) === 4);
await page.click('#fin'); await page.click('dialog button[value=yes]'); await page.waitForSelector('.grid-4 .stat');
const res = await txt('#view'); ok('resultado do simulado: nota, tempo, disciplina', res.includes('Nota') && res.includes('Tempo usado') && res.includes('Desempenho por disciplina'));
await page.locator('#review details').first().locator('summary').click(); await page.waitForTimeout(200); ok('correção comentada abre', (await page.locator('#review .fb').count()) === 1);
await shot('05-resultado-simulado');
await goto('simulados'); ok('histórico de simulados', (await txt('#view')).includes('Simulado rápido de 10 questões'));
// simulado formato estimado: 40 questões
await page.click('[data-pre="sim-azul-1"]'); await page.waitForSelector('.sim-bar'); ok('Simulado Azul formato estimado tem 40 questões e 60 min', (await page.locator('.sim-n').count()) === 40 && /^(59:|1:00:00)/.test(await txt('#timer')));
await page.click('#fin'); await page.click('dialog button[value=yes]'); await page.waitForSelector('.grid-4 .stat');
// flashcards
await goto('flashcards'); await page.locator('a[href*="deck=todos"]').click(); await page.waitForSelector('#flash'); await page.click('.flash-inner'); await page.waitForTimeout(200);
ok('flashcard vira e mostra avaliação', (await page.locator('[data-rate]').count()) === 4); await page.click('[data-rate="3"]'); await page.waitForTimeout(200); ok('flashcard avança', (await txt('#view')).includes('Cartão 2 de'));
await goto('flashcards'); ok('flashcards: contagem de vistos', /Já vistos\s*1/.test(await txt('#view')));
// plano
await goto('plano/plano-7'); await page.locator('details[open] input[type=checkbox]').first().check(); await page.reload(); await page.waitForSelector('details.acc'); ok('plano mantém atividade marcada', (await page.locator('input[type=checkbox]:checked').count()) === 1);
// histórico
await goto('historico'); ok('histórico registra atividades', (await page.locator('.list li').count()) >= 4);
await goto('continuar'); ok('continuar estudando lista pendências', (await page.locator('.card').count()) >= 2);
// biblioteca e glossário
await goto('biblioteca'); await page.fill('#f-q', 'windshear'); await page.waitForTimeout(150); const nm = await page.locator('[data-m]:visible').count(); ok('busca na biblioteca', nm > 0 && nm < 30, String(nm));
await goto('glossario'); await page.fill('#gq', 'cavado'); await page.waitForTimeout(150); ok('busca no glossário', (await page.locator('[data-g]:visible').count()) >= 1);
// exportar, redefinir, importar
await goto('sobre'); const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#exp')]); const file = path.join(OUT, 'export.json'); await dl.saveAs(file); const exp = JSON.parse(fs.readFileSync(file, 'utf8')); ok('exportação gera JSON com respostas', exp.app === 'preparatorio-pilotos' && Object.keys(exp.estado.answers).length > 3);
await page.click('#rst'); await page.click('dialog button[value=yes]'); await page.waitForTimeout(300); await goto(''); ok('redefinir zera o dashboard', (await txt('#view')).includes('Comece pelo simulado diagnóstico'));
await goto('sobre'); await page.setInputFiles('#imp', file); await page.click('dialog button[value=yes]'); await page.waitForTimeout(400); await goto('erros'); ok('importação restaura o progresso', (await page.locator('details.acc').count()) >= 2);
// tema
await goto(''); await page.click('#theme-btn'); ok('tema escuro', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark'); await shot('06-dashboard-escuro'); await page.reload(); await page.waitForSelector('#view .hero'); ok('tema persiste', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark'); await page.click('#theme-btn');
// links internos quebrados
const bad = await page.evaluate(async () => { const out = []; const [mods, mats, qs, pend] = await Promise.all(['study-modules', 'materials', 'questions', 'pending-validation'].map(async (f) => (await (await fetch('data/' + f + '.json')).json()).map((x) => x.id))); return { mods: mods.length, mats: mats.length, qs: qs.length, pend: pend.length }; });
ok('dados acessíveis por caminho relativo', bad.qs > 300, JSON.stringify(bad));
// celular
const m = await browser.newContext({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true }); const mp = await m.newPage(); mp.on('pageerror', (e) => errors.push('mobile: ' + e.message));
await mp.goto(BASE); await mp.waitForSelector('#view .hero'); ok('celular: menu recolhido', !(await mp.locator('#layout').evaluate((e) => e.classList.contains('nav-open'))) && await mp.locator('#menu-btn').isVisible());
await mp.click('#menu-btn'); await mp.waitForTimeout(350); ok('celular: menu abre', await mp.locator('#layout').evaluate((e) => e.classList.contains('nav-open'))); await mp.screenshot({ path: path.join(OUT, '07-celular-menu.png') });
await mp.locator('#nav a[href="#/questoes"]').click(); await mp.waitForTimeout(350); ok('celular: navega e fecha o menu', !(await mp.locator('#layout').evaluate((e) => e.classList.contains('nav-open'))));
const overflow = await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2); ok('celular: sem rolagem horizontal no banco de questões', !overflow);
await mp.goto(BASE + '#/questao/MET-0001'); await mp.waitForSelector('#qf'); await mp.screenshot({ path: path.join(OUT, '08-celular-questao.png') }); ok('celular: questão sem rolagem horizontal', !(await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2)));
await mp.locator('.alt input[value=A]').check({ force: true }); await mp.click('#confirm'); await mp.waitForSelector('.fb'); await mp.waitForTimeout(150);
ok('celular: abas da correção sem rolagem horizontal da página', !(await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2)) && await mp.locator('.fb [role=tab]').first().isVisible()); await mp.screenshot({ path: path.join(OUT, '11-celular-aba-gabarito.png'), fullPage: true });
await mp.goto(BASE + '#/gabarito'); await mp.waitForSelector('#gl details'); await mp.locator('#gl details').first().locator('summary').click(); await mp.waitForTimeout(200); await mp.screenshot({ path: path.join(OUT, '12-celular-explicacao.png') });
ok('celular: Explicação do gabarito aberta sem rolagem horizontal', !(await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2)));
for (const r of ['', 'estudos/mod-met-pres', 'desempenho', 'relatos', 'simulados', 'plano', 'atualizacoes', 'fontes', 'gabarito', 'gabarito/MET-0085']) { await mp.goto(BASE + '#/' + r); await mp.waitForTimeout(250); const o = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 2) ok('celular: sem rolagem horizontal em #/' + r, false, o + 'px'); }
const tb = await browser.newContext({ viewport: { width: 820, height: 1100 } }); const tp = await tb.newPage(); await tp.goto(BASE); await tp.waitForSelector('#view .hero'); ok('tablet: carrega', true); await tp.screenshot({ path: path.join(OUT, '09-tablet.png') });
// tempo esgotado encerra o simulado sozinho; arquivo de backup inválido é recusado; armazenamento bloqueado não derruba o portal
{ const c2 = await browser.newContext({ viewport: { width: 1280, height: 900 } }); const p2 = await c2.newPage();
  p2.on('pageerror', (e) => errors.push('pageerror: ' + e.message)); p2.on('dialog', (d) => d.accept());
  await p2.goto(BASE + '#/simulados'); await p2.waitForSelector('[data-quick="10"]'); await p2.click('[data-quick="10"]'); await p2.waitForSelector('.sim-bar');
  await p2.locator('.alt input[value=A]').check({ force: true }); await p2.waitForTimeout(150);
  await p2.evaluate(() => { const k = 'ppa.progresso.v1', st = JSON.parse(localStorage.getItem(k)); st.simRun.limitSec = 600; st.simRun.start = Date.now() - 601000; localStorage.setItem(k, JSON.stringify(st)); });
  await p2.reload(); await p2.waitForTimeout(1600);
  const t2 = await p2.locator('#view').innerText(); const st2 = await p2.evaluate(() => JSON.parse(localStorage.getItem('ppa.progresso.v1')));
  ok('tempo esgotado finaliza o simulado e mostra o resultado', st2.simRun === null && st2.sims.length === 1 && t2.includes('Nota'), 'simulados registrados: ' + st2.sims.length);
  const bad = path.join(OUT, 'backup-invalido.json'); fs.writeFileSync(bad, '{"qualquer":"coisa"}');
  const before = JSON.stringify(st2.answers);
  await p2.goto(BASE + '#/sobre'); await p2.waitForSelector('#imp', { state: 'attached' }); await p2.setInputFiles('#imp', bad); await p2.waitForTimeout(300);
  const yes = p2.locator('dialog[open] button[value=yes]'); if (await yes.count()) { await yes.click(); await p2.waitForTimeout(400); }
  const st3 = await p2.evaluate(() => JSON.parse(localStorage.getItem('ppa.progresso.v1')));
  ok('backup inválido é recusado sem alterar o progresso', JSON.stringify(st3.answers) === before && st3.sims.length === 1, (await p2.locator('.toast').allInnerTexts()).join(' | ').slice(0, 80));
  await c2.close();
  const c3 = await browser.newContext({ viewport: { width: 1280, height: 900 } }); const p3 = await c3.newPage(); const e3 = [];
  p3.on('pageerror', (e) => e3.push(e.message));
  await p3.addInitScript(() => { const boom = () => { throw new DOMException('bloqueado', 'SecurityError'); }; Object.defineProperty(window, 'localStorage', { get: boom }); });
  await p3.goto(BASE); await p3.waitForTimeout(1500);
  const t3 = await p3.locator('body').innerText();
  ok('armazenamento bloqueado: o portal abre e avisa', e3.length === 0 && t3.includes('Dashboard') && /não (será|é|pode ser) salvo|armazenamento|salvar o progresso/i.test(t3), e3.join(' | ').slice(0, 120));
  await c3.close(); }
await browser.close(); srv.close();
for (const r of results) console.log(r.join(' | '));
console.log(`\n${results.filter((r) => r[0].startsWith('OK')).length}/${results.length} verificações passaram.`);
fs.writeFileSync(path.join(PROJ, 'tools', 'testes', 'resultado.json'), JSON.stringify({ data: new Date().toISOString().slice(0, 10), passaram: results.filter((r) => r[0].startsWith('OK')).length, total: results.length, falhas: results.filter((r) => !r[0].startsWith('OK')).map((r) => r[1]), erros_console_rede: [...new Set(errors)].length }, null, 1));
console.log(errors.length ? 'ERROS DE CONSOLE/REDE:\n' + [...new Set(errors)].slice(0, 20).join('\n') : 'Sem erros de console, de página ou de rede.');
