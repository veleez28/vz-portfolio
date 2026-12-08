import { json, isAdmin, configured } from '../../lib/admin.js';
export async function onRequestGet({ request, env }) {
  return json({ ok: await isAdmin(request, env), configured: configured(env) });
}
