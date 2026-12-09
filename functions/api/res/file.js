import { json, isAdmin } from '../../../lib/admin.js';
import { store, readIndex, validId } from '../../../lib/store.js';
// Descarga (o muestra, con ?inline=1) un recurso privado.
export async function onRequestGet({ request, env }) {
  if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
  const s = store(env); if (!s) return json({ error: 'no_storage' }, 503);
  const u = new URL(request.url), id = u.searchParams.get('id');
  if (!validId(id)) return json({ error: 'bad_request' }, 400);
  const f = (await readIndex(s)).files.find(x => x.id === id);
  if (!f) return json({ error: 'not_found' }, 404);
  const inline = u.searchParams.get('inline') === '1' && /^image\/(png|jpeg|webp|gif)$/.test(f.type);
  let n = 0;
  const body = new ReadableStream({
    async pull(c) {
      if (n >= f.parts) { c.close(); return; }
      const part = await s.get(`f/${id}/${n++}`);
      if (!part) { c.error(new Error('missing part')); return; }
      const r = part.getReader();
      for (;;) { const { done, value } = await r.read(); if (done) break; c.enqueue(value); }
    },
  });
  const name = encodeURIComponent(f.name).replace(/['()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  return new Response(body, { headers: {
    'content-type': inline ? f.type : 'application/octet-stream',
    'content-disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${name}`,
    'content-length': String(f.size || ''),
    'cache-control': 'private, no-store',
    'x-content-type-options': 'nosniff',
  } });
}
