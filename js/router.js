// Roteador por hash (#/caminho?consulta). Funciona em subdiretórios do GitHub Pages sem gerar erros 404.
const routes = [];
export function route(pattern, handler, navKey) {
  const keys = [];
  const rx = new RegExp('^' + pattern.replace(/:[a-z]+/g, (m) => { keys.push(m.slice(1)); return '([^/]+)'; }) + '$');
  routes.push({ rx, keys, handler, navKey: navKey ?? pattern.split('/')[0] });
}
export function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs = ''] = raw.split('?');
  const query = Object.fromEntries(new URLSearchParams(qs));
  return { path: path.replace(/\/$/, ''), query };
}
export function match() {
  const { path, query } = parseHash();
  for (const r of routes) {
    const m = path.match(r.rx);
    if (m) { const params = {}; r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1]))); return { handler: r.handler, navKey: r.navKey, params, query, path }; }
  }
  return null;
}
export const go = (path) => { const h = '#/' + path; if (location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = h; };
export const href = (path) => '#/' + path;
export const refresh = () => window.dispatchEvent(new HashChangeEvent('hashchange'));
