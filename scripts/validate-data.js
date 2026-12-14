#!/usr/bin/env node
/* Valida os arquivos JSON de data/. Uso: node scripts/validate-data.js
   Sai com código 1 se houver erro. Não tem dependências externas. */
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '..', 'data');
const errors = [], warns = [];
const err = (m) => errors.push(m), warn = (m) => warns.push(m);

function load(name) {
  const file = path.join(DIR, name);
  if (!fs.existsSync(file)) { err(`${name}: arquivo ausente`); return null; }
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { err(`${name}: JSON inválido (${e.message})`); return null; }
}
const FILES = ['subjects.json', 'questions.json', 'materials.json', 'study-modules.json', 'flashcards.json', 'study-plans.json', 'simulations.json',
  'candidate-reports.json', 'regulatory-updates.json', 'pending-validation.json', 'glossary.json', 'formulas.json', 'exam-info.json', 'checagem.json'];
const D = Object.fromEntries(FILES.map((f) => [f.replace('.json', ''), load(f)]));
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

function unique(arr, name) {
  const seen = new Set();
  for (const x of arr) { if (!x.id) err(`${name}: item sem id`); else if (seen.has(x.id)) err(`${name}: id duplicado ${x.id}`); seen.add(x.id); }
  return seen;
}
const need = (obj, fields, where) => fields.forEach((f) => { const v = obj[f]; if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) err(`${where}: campo obrigatório ausente ou vazio: ${f}`); });

// Assuntos
const disc = new Set(), ass = new Set();
for (const d of D.subjects.disciplinas) { disc.add(d.id); for (const a of d.assuntos) { if (ass.has(a.id)) err(`subjects: assunto duplicado ${a.id}`); ass.add(a.id); } }

// Materiais
const mats = unique(D.materials, 'materials');
for (const m of D.materials) {
  need(m, ['titulo', 'autor', 'tipo', 'classe', 'idioma', 'url', 'descricao', 'verificacao', 'data_verificacao', 'disciplinas'], `material ${m.id}`);
  if (!/^https?:\/\//.test(m.url || '')) err(`material ${m.id}: link inválido`);
  for (const a of m.assuntos || []) if (a !== 'geral' && !ass.has(a)) err(`material ${m.id}: assunto inexistente ${a}`);
}
const urls = {}; D.materials.forEach((m) => { (urls[m.url] ||= []).push(m.id); });
Object.entries(urls).forEach(([u, ids]) => { if (ids.length > 1) warn(`materiais com o mesmo link: ${ids.join(', ')}`); });

// Módulos
const mods = unique(D['study-modules'], 'study-modules');
for (const m of D['study-modules']) {
  need(m, ['titulo', 'assunto', 'introducao', 'explicacao', 'resumo'], `módulo ${m.id}`);
  if (!ass.has(m.assunto)) err(`módulo ${m.id}: assunto inexistente`);
  for (const r of m.relacionados || []) if (!mods.has(r)) err(`módulo ${m.id}: módulo relacionado inexistente ${r}`);
  for (const x of m.materiais || []) if (!mats.has(x)) err(`módulo ${m.id}: material inexistente ${x}`);
}
for (const a of ass) if (!mods.has('mod-' + a)) warn(`assunto sem módulo teórico: ${a}`);

// Questões
const LET = ['A', 'B', 'C', 'D'], ORIG = ['inedita', 'relatada', 'reconstruida', 'adaptada'], STAT = ['fonte', 'manual', 'anterior', 'calculo', 'tecnica', 'pendente'];
const METODO = { fonte: 'Conferida em fonte oficial', manual: 'Conferida em manual de referência', anterior: 'Conferida em edição anterior da norma', calculo: 'Cálculo refeito', tecnica: 'Revisão técnica, sem fonte aberta' };
const dist = { A: 0, B: 0, C: 0, D: 0 }, stems = new Map();
function checkQuestion(q, set, pending) {
  const w = `questão ${q.id}`;
  need(q, ['disciplina', 'assunto', 'subassunto', 'nivel', 'origem', 'enunciado', 'alternativas', 'correta', 'explicacao', 'explicacao_alternativas', 'conceito', 'referencia', 'materiais', 'modulo', 'data_validacao', 'status_validacao'], w);
  if (!disc.has(q.disciplina)) err(`${w}: disciplina inexistente`);
  if (!ass.has(q.assunto)) err(`${w}: assunto inexistente`);
  if (![1, 2, 3].includes(q.nivel)) err(`${w}: nível inválido`);
  if (!ORIG.includes(q.origem)) err(`${w}: origem inválida`);
  if (!STAT.includes(q.status_validacao)) err(`${w}: status de validação inválido`);
  if (pending !== (q.status_validacao === 'pendente')) err(`${w}: questão ${pending ? 'validada no arquivo de pendentes' : 'pendente no banco principal'}`);
  const alts = q.alternativas || [];
  if (alts.length !== 4) err(`${w}: deve ter quatro alternativas`);
  if (alts.map((a) => a.id).join('') !== 'ABCD') err(`${w}: alternativas devem ser A, B, C e D, nessa ordem`);
  if (new Set(alts.map((a) => (a.texto || '').trim().toLowerCase())).size !== alts.length) err(`${w}: alternativas repetidas`);
  alts.forEach((a) => { if (!a.texto || !a.texto.trim()) err(`${w}: alternativa ${a.id} vazia`); });
  if (!LET.includes(q.correta)) err(`${w}: sem gabarito válido`);
  for (const l of LET) if (l !== q.correta && !(q.explicacao_alternativas || {})[l]) err(`${w}: falta a explicação da alternativa incorreta ${l}`);
  if ((q.explicacao_alternativas || {})[q.correta]) err(`${w}: a alternativa correta não deve constar entre as incorretas`);
  if (!q.referencia || !mats.has(q.referencia.material)) err(`${w}: sem fonte de referência válida`);
  if (!(q.materiais || []).length) err(`${w}: sem material de apoio`);
  for (const m of q.materiais || []) if (!mats.has(m)) err(`${w}: material inexistente ${m}`);
  if (!mods.has(q.modulo)) err(`${w}: módulo inexistente ${q.modulo}`);
  for (const r of q.relacionadas || []) if (!set.has(r)) err(`${w}: questão relacionada inexistente ${r}`);
  if (q.texto_base && !(q.texto_base.conteudo && q.texto_base.origem)) err(`${w}: texto-base sem conteúdo ou sem identificação de origem`);
  const key = ((q.texto_base?.conteudo || '') + q.enunciado).toLowerCase().replace(/\W+/g, '');
  if (stems.has(key)) err(`${w}: enunciado duplicado de ${stems.get(key)}`); stems.set(key, q.id);
  // Registro da checagem do gabarito: obrigatório em toda questão, inclusive nas pendentes
  const v = q.verificacao;
  if (!v) err(`${w}: sem registro de checagem do gabarito`);
  else {
    if (!METODO[v.metodo]) err(`${w}: método de checagem inválido (${v.metodo})`);
    else if (v.rotulo !== METODO[v.metodo]) err(`${w}: rótulo da checagem não corresponde ao método`);
    if (!v.nota || v.nota.trim().length < 20) err(`${w}: registro de checagem sem nota do que foi conferido`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.data || '')) err(`${w}: registro de checagem sem data`);
    if (['fonte', 'manual', 'anterior'].includes(v.metodo) && !(v.material && mats.has(v.material))) err(`${w}: checagem em fonte sem material válido`);
    if (v.material && !mats.has(v.material)) err(`${w}: checagem cita material inexistente ${v.material}`);
    if (v.metodo === 'calculo' && !(q.resolucao || []).length) err(`${w}: checagem por cálculo sem resolução passo a passo`);
    if (!pending && q.status_validacao !== v.metodo) err(`${w}: status de validação (${q.status_validacao}) difere do método da checagem (${v.metodo})`);
    if (!pending && v.material && q.referencia.material !== v.material) err(`${w}: a referência exibida não é a fonte em que o gabarito foi conferido`);
  }
  if (!pending) dist[q.correta]++;
}
const qids = unique(D.questions, 'questions'), pids = unique(D['pending-validation'], 'pending-validation');
for (const id of pids) if (qids.has(id)) err(`id presente no banco e nos pendentes: ${id}`);
D.questions.forEach((q) => checkQuestion(q, qids, false));
D['pending-validation'].forEach((q) => checkQuestion(q, qids, true));
const n = D.questions.length, vals = Object.values(dist);
if (n && Math.max(...vals) - Math.min(...vals) > Math.max(4, n * 0.05)) err(`distribuição do gabarito desequilibrada: ${JSON.stringify(dist)}`);

// Demais arquivos
unique(D.flashcards, 'flashcards');
for (const f of D.flashcards) { need(f, ['frente', 'verso', 'assunto', 'categoria'], `flashcard ${f.id}`); if (!ass.has(f.assunto)) err(`flashcard ${f.id}: assunto inexistente`); if (f.ref && !mats.has(f.ref)) err(`flashcard ${f.id}: referência inexistente`); }
for (const g of D.glossary) { need(g, ['termo', 'definicao', 'assunto'], `glossário ${g.termo}`); if (!ass.has(g.assunto)) err(`glossário ${g.termo}: assunto inexistente`); }
for (const f of D.formulas) if (!mods.has(f.modulo)) err(`fórmula ${f.id}: módulo inexistente`);
const allQ = new Set([...qids, ...pids]);
unique(D['candidate-reports'], 'candidate-reports');
for (const r of D['candidate-reports']) {
  need(r, ['original', 'status', 'validacao', 'resposta_fundamentada', 'assunto'], `relato ${r.id}`);
  for (const m of r.materiais || []) if (!mats.has(m)) err(`relato ${r.id}: material inexistente ${m}`);
  for (const q of r.questoes || []) if (!allQ.has(q)) err(`relato ${r.id}: questão inexistente ${q}`);
}
unique(D['regulatory-updates'], 'regulatory-updates');
for (const u of D['regulatory-updates']) { need(u, ['titulo', 'banco_antigo', 'pesquisa', 'fonte_vigente', 'orientacao'], `atualização ${u.id}`); for (const m of u.materiais || []) if (!mats.has(m)) err(`atualização ${u.id}: material inexistente ${m}`); }
for (const s of D.simulations.predefinidos) {
  if (new Set(s.questoes).size !== s.questoes.length) err(`simulado ${s.id}: questão repetida`);
  for (const q of s.questoes) { if (!qids.has(q)) err(`simulado ${s.id}: questão inexistente ou pendente ${q}`); }
}
for (const p of D['study-plans']) for (const d of p.dias) {
  for (const a of d.assuntos) if (!ass.has(a)) err(`plano ${p.id}, dia ${d.dia}: assunto inexistente ${a}`);
  for (const m of d.modulos) if (!mods.has(m)) err(`plano ${p.id}, dia ${d.dia}: módulo inexistente ${m}`);
  for (const m of [...d.videos, ...d.documentos]) if (!mats.has(m)) err(`plano ${p.id}, dia ${d.dia}: material inexistente ${m}`);
  if (d.simulado && !D.simulations.predefinidos.some((s) => s.id === d.simulado)) err(`plano ${p.id}, dia ${d.dia}: simulado inexistente`);
}

// Resumo da checagem do gabarito
const C = D.checagem;
need(C, ['data', 'total', 'com_registro', 'metodos', 'por_disciplina', 'limites'], 'checagem');
if (C.total !== n) err(`checagem: total (${C.total}) difere do número de questões do banco (${n})`);
if (C.com_registro !== D.questions.filter((q) => q.verificacao).length) err('checagem: contagem de questões com registro não confere');
for (const m of C.metodos || []) { const real = D.questions.filter((q) => q.verificacao?.metodo === m.id).length; if (real !== m.total) err(`checagem: método ${m.id} declara ${m.total}, mas o banco tem ${real}`); if (METODO[m.id] !== m.rotulo) err(`checagem: rótulo inválido para ${m.id}`); }
if ((C.metodos || []).reduce((s, m) => s + m.total, 0) !== n) err('checagem: a soma dos métodos difere do total de questões');
for (const d of C.por_disciplina || []) { if (!disc.has(d.id)) err(`checagem: disciplina inexistente ${d.id}`); if (Object.keys(METODO).reduce((s, k) => s + (d[k] || 0), 0) !== d.total) err(`checagem: soma por método difere do total em ${d.id}`); }
for (const id of [...(C.corrigidas || []), ...(C.reescritas || [])]) if (!qids.has(id)) err(`checagem: questão inexistente ${id}`);
const corr = D.questions.filter((q) => q.verificacao?.alteracao).map((q) => q.id);
if (corr.length !== (C.corrigidas || []).length) err('checagem: lista de questões corrigidas não confere com os registros');
for (const p of C.pendentes || []) if (!pids.has(p.id)) err(`checagem: pendente inexistente ${p.id}`);
if ((C.pendentes || []).length !== D['pending-validation'].length) err('checagem: lista de pendentes não confere');

// Relatório
const by = (arr, f) => arr.reduce((o, x) => ((o[f(x)] = (o[f(x)] || 0) + 1), o), {});
console.log('Questões no banco:', n, '| pendentes:', D['pending-validation'].length);
console.log('Por disciplina:', JSON.stringify(by(D.questions, (q) => q.disciplina)));
console.log('Por método de checagem do gabarito:', JSON.stringify(by(D.questions, (q) => q.verificacao?.metodo || 'sem registro')));
console.log('Corrigidas na checagem:', corr.length, '| reescritas:', (C.reescritas || []).length);
console.log('Por origem:', JSON.stringify(by(D.questions, (q) => q.origem)));
console.log('Gabarito:', JSON.stringify(dist));
console.log('Materiais:', D.materials.length, '| módulos:', D['study-modules'].length, '| flashcards:', D.flashcards.length, '| glossário:', D.glossary.length, '| relatos:', D['candidate-reports'].length, '| simulados predefinidos:', D.simulations.predefinidos.length);
warns.forEach((w) => console.log('AVISO:', w));
if (errors.length) { console.error(`\n${errors.length} erro(s):`); errors.slice(0, 100).forEach((e) => console.error(' -', e)); process.exit(1); }
console.log('\nValidação concluída sem erros.');
