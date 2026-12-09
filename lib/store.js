// Almacén privado de Recursos. Usa Cloudflare R2 (binding RECURSOS) o, si no hay,
// Cloudflare KV (binding RECURSOS_KV). Nada de esto va a GitHub ni es público.
// Cada archivo se guarda en partes de hasta 20 MB: f/<id>/<n>. El índice va en _index.json.
export const PART = 20 * 1048576;

export function store(env) {
  if (env.RECURSOS && typeof env.RECURSOS.put === 'function' && typeof env.RECURSOS.head === 'function') {
    const b = env.RECURSOS;
    return {
      kind: 'r2',
      async get(k) { const o = await b.get(k); return o ? o.body : null; },
      async text(k) { const o = await b.get(k); return o ? o.text() : null; },
      put: (k, v) => b.put(k, v),
      del: k => b.delete(k),
    };
  }
  if (env.RECURSOS_KV && typeof env.RECURSOS_KV.getWithMetadata === 'function') {
    const kv = env.RECURSOS_KV;
    return {
      kind: 'kv',
      get: k => kv.get(k, { type: 'stream' }),
      text: k => kv.get(k, { type: 'text' }),
      put: (k, v) => kv.put(k, v),
      del: k => kv.delete(k),
    };
  }
  return null;
}

export async function readIndex(s) {
  try { const t = await s.text('_index.json'); if (t) { const d = JSON.parse(t); return { files: Array.isArray(d.files) ? d.files : [], folders: Array.isArray(d.folders) ? d.folders : [] }; } } catch (_) {}
  return { files: [], folders: [] };
}
export const writeIndex = (s, d) => s.put('_index.json', JSON.stringify(d));
export const validId = id => /^[a-z0-9]{8,40}$/.test(id || '');
