import { json, isAdmin } from '../../../lib/admin.js';
import { store, PART, validId } from '../../../lib/store.js';
// Sube una parte de un archivo: PUT /api/res/part?id=<id>&n=<número>
export async function onRequestPut({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
  const s = store(env); if (!s) return json({ error: 'no_storage' }, 503);
  const u = new URL(request.url), id = u.searchParams.get('id'), n = Number(u.searchParams.get('n'));
  if (!validId(id) || !Number.isInteger(n) || n < 0 || n > 999) return json({ error: 'bad_request' }, 400);
  const buf = await request.arrayBuffer();
  if (!buf.byteLength) return json({ error: 'empty' }, 400);
  if (buf.byteLength > PART) return json({ error: 'too_large' }, 413);
  await s.put(`f/${id}/${n}`, buf);
  return json({ ok: true });
}
