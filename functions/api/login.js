import { json, configured, adminEmail, safeEq, makeSessionCookie } from '../../lib/admin.js';

export async function onRequestPost({ request, env }) {
  if (!configured(env)) return json({ ok: false, error: 'not_configured' }, 503);
  let b = {};
  try { b = await request.json(); } catch (_) {}
  const okEmail = safeEq(String(b.email || '').trim().toLowerCase(), adminEmail(env));
  const okPass = safeEq(String(b.password || ''), env.ADMIN_PASSWORD);
  if (!okEmail || !okPass) {
    await new Promise(r => setTimeout(r, 700));
    return json({ ok: false, error: 'bad_login' }, 401);
  }
  return json({ ok: true }, 200, { 'set-cookie': await makeSessionCookie(env) });
}
