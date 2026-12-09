import { json, isAdmin } from '../../../lib/admin.js';
import { store, readIndex, writeIndex, validId } from '../../../lib/store.js';
// Borra un recurso (todas sus partes) o una parte suelta de una subida fallida.
export async function onRequestPost({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
  const s = store(env); if (!s) return json({ error: 'no_storage' }, 503);
  let b; try { b = await request.json(); } catch (_) { return json({ error: 'bad_json' }, 400); }
  if (!validId(b.id)) return json({ error: 'bad_request' }, 400);
  const d = await readIndex(s);
  const f = d.files.find(x => x.id === b.id);
  const parts = f ? f.parts : Math.min(Math.max(Number(b.parts) || 0, 0), 1000);
  for (let n = 0; n < parts; n++) await s.del(`f/${b.id}/${n}`);
  if (f) { d.files = d.files.filter(x => x.id !== b.id); await writeIndex(s, d); }
  return json({ ok: true });
}
