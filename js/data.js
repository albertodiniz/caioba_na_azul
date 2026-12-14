// Carrega os arquivos JSON de data/ (caminhos relativos) e monta os índices usados pelo portal.
const FILES = {
  subjects: 'subjects.json', questions: 'questions.json', materials: 'materials.json', modules: 'study-modules.json',
  flashcards: 'flashcards.json', plans: 'study-plans.json', sims: 'simulations.json', reports: 'candidate-reports.json',
  updates: 'regulatory-updates.json', pending: 'pending-validation.json', glossary: 'glossary.json', formulas: 'formulas.json',
  exam: 'exam-info.json', check: 'checagem.json',
};
export const DB = {};

export async function loadData() {
  const entries = await Promise.all(Object.entries(FILES).map(async ([k, f]) => {
    const r = await fetch('data/' + f, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`Não foi possível carregar data/${f} (HTTP ${r.status}).`);
    try { return [k, await r.json()]; } catch (e) { throw new Error(`O arquivo data/${f} não é um JSON válido.`); }
  }));
  Object.assign(DB, Object.fromEntries(entries));
  const idx = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
  DB.disciplinas = DB.subjects.disciplinas;
  DB.disc = idx(DB.disciplinas);
  DB.ass = {};
  DB.disciplinas.forEach((d) => d.assuntos.forEach((a) => { DB.ass[a.id] = a; }));
  DB.q = idx(DB.questions); DB.pq = idx(DB.pending);
  DB.mat = idx(DB.materials); DB.mod = idx(DB.modules);
  DB.qByAss = {}; DB.qByDisc = {}; DB.matQ = {};
  DB.questions.forEach((q) => {
    (DB.qByAss[q.assunto] ||= []).push(q); (DB.qByDisc[q.disciplina] ||= []).push(q);
    q.materiais.forEach((m) => (DB.matQ[m] ||= []).push(q.id));
  });
  DB.fcByAss = {};
  DB.flashcards.forEach((f) => (DB.fcByAss[f.assunto] ||= []).push(f));
  DB.videos = DB.materials.filter((m) => m.tipo === 'video');
  DB.docs = DB.materials.filter((m) => m.tipo !== 'video');
  return DB;
}
export const assName = (id) => DB.ass[id]?.nome || id;
export const discName = (id) => DB.disc[id]?.nome || id;
export const anyQ = (id) => DB.q[id] || DB.pq[id];
