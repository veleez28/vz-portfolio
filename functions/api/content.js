import { json, isAdmin, getFile, putFile, fromB64Text, toB64 } from '../../lib/admin.js';
const PATH = 'data/content.json';

export async function onRequestGet({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
  const f = await getFile(env, PATH);
  return json(f ? JSON.parse(fromB64Text(f.content)) : {});
}

export async function onRequestPut({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
  let d;
  try { d = await request.json(); } catch (_) { return json({ error: 'bad_json' }, 400); }
  if (!d || typeof d !== 'object' || !Array.isArray(d.works) || !Array.isArray(d.steps)) return json({ error: 'bad_content' }, 400);
  const str = v => (typeof v === 'string' ? v.slice(0, 500) : '');
  const links = d.links && typeof d.links === 'object' ? { tiktok: str(d.links.tiktok), discord: str(d.links.discord) } : { tiktok: '', discord: '' };
  const services = Array.isArray(d.services) ? d.services.slice(0, 30).map(x => ({ t: str(x && x.t), d: str(x && x.d), tags: Array.isArray(x && x.tags) ? x.tags.slice(0, 12).map(str).filter(Boolean) : [], img: str(x && x.img) })).filter(x => x.t) : [];
  const clean = { cats: Array.isArray(d.cats) ? d.cats : [], story: d.story || { text: '', img: '' }, works: d.works, steps: d.steps, links, services };
  const body = toB64(new TextEncoder().encode(JSON.stringify(clean, null, 2) + '\n'));
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const f = await getFile(env, PATH);
      await putFile(env, PATH, body, 'Portfolio: contenido actualizado desde el panel', f?.sha);
      return json({ ok: true });
    } catch (e) {
      if (e.status !== 409 || attempt) return json({ error: 'github', detail: String(e.message) }, 502);
    }
  }
}
