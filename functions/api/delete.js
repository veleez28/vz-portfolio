import { json, isAdmin, deleteFile } from '../../lib/admin.js';

export async function onRequestPost({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
  let b = {};
  try { b = await request.json(); } catch (_) {}
  const path = String(b.path || '');
  if (!/^img\/works\/[\w.-]+$/.test(path)) return json({ error: 'bad_path' }, 400);
  try { await deleteFile(env, path, 'Portfolio: imagen borrada'); return json({ ok: true }); }
  catch (e) { return json({ error: 'github', detail: String(e.message) }, 502); }
}
