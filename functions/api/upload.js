import { json, isAdmin, putFile, toB64 } from '../../lib/admin.js';
const EXT = { jpg: 1, png: 1, webp: 1, gif: 1 };

export async function onRequestPost({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
  const ext = new URL(request.url).searchParams.get('ext');
  if (!EXT[ext]) return json({ error: 'bad_type' }, 400);
  const buf = await request.arrayBuffer();
  if (!buf.byteLength) return json({ error: 'empty' }, 400);
  if (buf.byteLength > 15 * 1048576) return json({ error: 'too_large' }, 413);
  const path = `img/works/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  try {
    await putFile(env, path, toB64(buf), 'Portfolio: nueva imagen');
    return json({ ok: true, path });
  } catch (e) {
    return json({ error: 'github', detail: String(e.message) }, 502);
  }
}
