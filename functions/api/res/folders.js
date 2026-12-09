import { json, isAdmin } from '../../../lib/admin.js';
import { store, readIndex, writeIndex } from '../../../lib/store.js';
// Guarda la lista de carpetas de Recursos.
export async function onRequestPost({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
  const s = store(env); if (!s) return json({ error: 'no_storage' }, 503);
  let b; try { b = await request.json(); } catch (_) { return json({ error: 'bad_json' }, 400); }
  if (!Array.isArray(b.folders)) return json({ error: 'bad_request' }, 400);
  const d = await readIndex(s);
  d.folders = [...new Set(b.folders.map(x => String(x).trim().slice(0, 60)).filter(Boolean))].slice(0, 100);
  await writeIndex(s, d);
  return json({ ok: true, folders: d.folders });
}
