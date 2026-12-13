// Estado do estudante (localStorage) e regras de aprendizagem adaptativa.
import { DB } from './data.js';
import { DAY, dayKey } from './ui.js';

const KEY = 'ppa.progresso.v1';
const blank = () => ({ v: 1, theme: 'auto', answers: {}, fav: [], fc: {}, sims: [], simRun: null, session: null, plan: {}, activity: [], seen: {}, last: null, created: Date.now() });
export let S = blank();
let storageOk = true;

export function loadState() {
  try { const raw = localStorage.getItem(KEY); if (raw) S = { ...blank(), ...JSON.parse(raw) }; } catch (e) { storageOk = false; }
  return S;
}
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); storageOk = true; } catch (e) { storageOk = false; }
  return storageOk;
}
export const storageAvailable = () => storageOk;

export function log(type, label, ref = '') {
  S.activity.unshift({ t: Date.now(), type, label, ref });
  if (S.activity.length > 400) S.activity.length = 400;
}
export function setLast(route, label) { S.last = { route, label, t: Date.now() }; save(); }
export function markSeen(id) { S.seen[id] = Date.now(); save(); }

// ---- Respostas
export function recordAnswer(qid, sel, ctx = 'pratica', ms = 0) {
  const q = DB.q[qid]; if (!q) return null;
  const ok = sel === q.correta;
  (S.answers[qid] ||= []).push({ t: Date.now(), sel, ok, ctx, ms });
  if (!ok) (DB.fcByAss[q.assunto] || []).forEach((f) => { const c = (S.fc[f.id] ||= { lvl: 0, n: 0 }); c.due = Date.now(); c.err = true; });
  save();
  return ok;
}
export const hist = (qid) => S.answers[qid] || [];
export const lastAns = (qid) => { const h = hist(qid); return h[h.length - 1]; };
export const answeredIds = () => Object.keys(S.answers).filter((id) => DB.q[id] && S.answers[id].length);

export function totals(filter = () => true) {
  let n = 0, ok = 0, ms = 0, q = 0, qok = 0;
  for (const id of answeredIds()) {
    const qq = DB.q[id]; if (!filter(qq)) continue;
    const h = S.answers[id]; q++; if (h[h.length - 1].ok) qok++;
    for (const a of h) { n++; if (a.ok) ok++; ms += a.ms || 0; }
  }
  return { tentativas: n, acertos: ok, erros: n - ok, questoes: q, questoesOk: qok, ms };
}
export function byGroup(keyFn) {
  const out = {};
  for (const id of answeredIds()) {
    const q = DB.q[id], k = keyFn(q), o = (out[k] ||= { tentativas: 0, acertos: 0, questoes: 0 });
    o.questoes++;
    for (const a of S.answers[id]) { o.tentativas++; if (a.ok) o.acertos++; }
  }
  return out;
}
export function daily() {
  const out = {};
  for (const id of answeredIds()) for (const a of S.answers[id]) { const k = dayKey(a.t), o = (out[k] ||= { n: 0, ok: 0 }); o.n++; if (a.ok) o.ok++; }
  return Object.entries(out).sort((a, b) => a[0].localeCompare(b[0])).map(([d, o]) => ({ dia: d, ...o }));
}

// ---- Caderno de erros com repetição espaçada (D+1, D+3, D+7, D+14)
export const INTERVALS = [1, 3, 7, 14];
export function errorEntries() {
  const out = [];
  for (const id of answeredIds()) {
    const h = S.answers[id]; if (!h.some((a) => !a.ok)) continue;
    let streak = 0; for (let i = h.length - 1; i >= 0 && h[i].ok; i--) streak++;
    if (streak >= INTERVALS.length) continue; // dominada após quatro revisões corretas
    const last = h[h.length - 1], lastWrong = [...h].reverse().find((a) => !a.ok);
    out.push({ qid: id, tentativas: h.length, erros: h.filter((a) => !a.ok).length, ultima: last.t, ultimaSel: lastWrong.sel, streak, due: last.t + INTERVALS[streak] * DAY, hist: h });
  }
  return out.sort((a, b) => a.due - b.due);
}
export const dueReviews = (now = Date.now()) => errorEntries().filter((e) => e.due <= now);

// ---- Assuntos fracos e nível adaptativo
export function weakSubjects(min = 5, thr = 0.7) {
  const g = byGroup((q) => q.assunto);
  return Object.entries(g).filter(([, o]) => o.tentativas >= min && o.acertos / o.tentativas < thr)
    .map(([ass, o]) => ({ ass, ...o, taxa: o.acertos / o.tentativas })).sort((a, b) => a.taxa - b.taxa);
}
export function levelFor(ass) {
  const all = [];
  for (const q of DB.qByAss[ass] || []) for (const a of hist(q.id)) all.push(a);
  all.sort((a, b) => a.t - b.t);
  let lvl = 1, streak = 0, miss = 0;
  for (const a of all) {
    if (a.ok) { streak++; miss = 0; if (streak >= 3 && lvl < 3) { lvl++; streak = 0; } }
    else { streak = 0; miss++; if (miss >= 2 && lvl > 1) { lvl--; miss = 0; } }
  }
  return lvl;
}
// Seleção adaptativa: revisões vencidas, assuntos fracos, questões inéditas e nível adequado.
export function adaptivePick(pool, n) {
  const now = Date.now(), due = new Set(dueReviews(now).map((e) => e.qid)), weak = new Set(weakSubjects().map((w) => w.ass)), lv = {};
  const score = (q) => {
    const l = (lv[q.assunto] ??= levelFor(q.assunto)), la = lastAns(q.id);
    let s = Math.random() * 10;
    if (due.has(q.id)) s += 100;
    if (weak.has(q.assunto)) s += 60;
    if (!la) s += 40;
    s += q.nivel === l ? 20 : q.nivel < l ? 8 : -25 * (q.nivel - l);
    if (la && la.ok && now - la.t < 3 * DAY) s -= 60;
    return s;
  };
  return pool.map((q) => [score(q), q]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => x[1]);
}

// ---- Favoritas
export const isFav = (id) => S.fav.includes(id);
export function toggleFav(id) { S.fav = isFav(id) ? S.fav.filter((x) => x !== id) : [...S.fav, id]; save(); return isFav(id); }

// ---- Flashcards: 0 Não sei, 1 Difícil, 2 Razoável, 3 Dominado
const FC_DAYS = [0, 1, 3, 7];
export function rateCard(id, lvl) {
  const c = (S.fc[id] ||= { lvl: 0, n: 0 }), again = c.lvl === 3 && lvl === 3;
  c.lvl = lvl; c.n++; c.last = Date.now(); c.err = false;
  c.due = lvl === 0 ? Date.now() + 10 * 60000 : Date.now() + (again ? 14 : FC_DAYS[lvl]) * DAY;
  save();
}
export const cardState = (id) => S.fc[id];
export const dueCards = (now = Date.now()) => DB.flashcards.filter((f) => { const c = S.fc[f.id]; return c && c.due != null && c.due <= now; });

// ---- Plano de estudos
export function planState(id) { return (S.plan[id] ||= { inicio: null, feito: {} }); }
export function togglePlanItem(id, key, on) { const p = planState(id); if (on) p.feito[key] = Date.now(); else delete p.feito[key]; save(); }

// ---- Exportar, importar e redefinir
export const exportState = () => JSON.stringify({ app: 'preparatorio-pilotos', exportadoEm: new Date().toISOString(), estado: S }, null, 1);
export function importState(text) {
  const o = JSON.parse(text);
  if (!o || o.app !== 'preparatorio-pilotos' || !o.estado || typeof o.estado.answers !== 'object') throw new Error('Arquivo de progresso não reconhecido.');
  S = { ...blank(), ...o.estado }; save();
}
export function resetState() { const theme = S.theme; S = blank(); S.theme = theme; save(); }
