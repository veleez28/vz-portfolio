import { json, isAdmin } from '../../../lib/admin.js';
import { store, readIndex, writeIndex, validId } from '../../../lib/store.js';
// Registra un archivo ya subido por partes en el índice.
export async function onRequestPost({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
  const s = store(env); if (!s) return json({ error: 'no_storage' }, 503);
  let b; try { b = await request.json(); } catch (_) { return json({ error: 'bad_json' }, 400); }
  const parts = Number(b.parts);
  if (!validId(b.id) || !Number.isInteger(parts) || parts < 1 || parts > 1000) return json({ error: 'bad_request' }, 400);
  const f = { id: b.id, name: String(b.name || 'archivo').slice(0, 200), folder: String(b.folder || 'Diseños').slice(0, 60), size: Number(b.size) || 0, type: String(b.type || '').slice(0, 100), parts, created: Date.now() };
  const d = await readIndex(s);
  d.files = d.files.filter(x => x.id !== f.id); d.files.push(f);
  if (!d.folders.includes(f.folder)) d.folders.push(f.folder);
  await writeIndex(s, d);
  return json({ ok: true, file: f });
}
