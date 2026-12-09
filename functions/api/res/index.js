import { json, isAdmin } from '../../../lib/admin.js';
import { store, readIndex } from '../../../lib/store.js';
// Lista de recursos privados (solo con sesión iniciada).
export async function onRequestGet({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
  const s = store(env);
  if (!s) return json({ ok: true, storage: null, files: [], folders: [] });
  const d = await readIndex(s);
  return json({ ok: true, storage: s.kind, ...d });
}
