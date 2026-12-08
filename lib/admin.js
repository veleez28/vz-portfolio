// Utilidades del panel de admin (se ejecutan en Cloudflare, no en el navegador).
// Variables que hay que poner en Cloudflare (Settings → Variables and Secrets):
//   GITHUB_TOKEN   → token de GitHub con permiso de escritura en el repositorio vz-portfolio
//   ADMIN_PASSWORD → la contraseña para entrar en /admin
//   ADMIN_EMAIL    → (opcional) el correo para entrar; por defecto pablovelez.creative@gmail.com
const enc = new TextEncoder();
const REPO = 'veleez28/vz-portfolio';
const BRANCH = 'main';

export const json = (o, status = 200, headers = {}) =>
  new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });

export function safeEq(a, b) {
  a = String(a); b = String(b);
  let r = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) r |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return r === 0;
}

async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, enc.encode(msg));
  return [...new Uint8Array(s)].map(b => b.toString(16).padStart(2, '0')).join('');
}
const secretOf = env => `${env.ADMIN_PASSWORD || ''}|${env.GITHUB_TOKEN || ''}`;
export const configured = env => !!(env.ADMIN_PASSWORD && env.GITHUB_TOKEN);
export const adminEmail = env => (env.ADMIN_EMAIL || 'pablovelez.creative@gmail.com').trim().toLowerCase();

export async function makeSessionCookie(env) {
  const exp = Date.now() + 30 * 864e5;
  const sig = await hmac(secretOf(env), String(exp));
  return `vzs=${exp}.${sig}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000`;
}
export const clearCookie = 'vzs=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0';

export async function isAdmin(request, env) {
  if (!configured(env)) return false;
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)vzs=([^;]+)/);
  if (!m) return false;
  const [exp, sig] = m[1].split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEq(sig, await hmac(secretOf(env), exp));
}

function gh(env, path, init = {}) {
  return fetch(`https://api.github.com/repos/${env.GITHUB_REPO || REPO}/contents/${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${env.GITHUB_TOKEN}`,
      accept: 'application/vnd.github+json',
      'user-agent': 'vz-portfolio-admin',
      'x-github-api-version': '2022-11-28',
      ...(init.headers || {}),
    },
  });
}
const branch = env => env.GITHUB_BRANCH || BRANCH;

export async function getFile(env, path) {
  const r = await gh(env, `${path}?ref=${branch(env)}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`GitHub ${r.status}`);
  return r.json();
}
export async function putFile(env, path, contentB64, message, sha) {
  const body = { message, content: contentB64, branch: branch(env) };
  if (sha) body.sha = sha;
  const r = await gh(env, path, { method: 'PUT', body: JSON.stringify(body) });
  if (!r.ok) { const e = new Error(`GitHub ${r.status}`); e.status = r.status; throw e; }
  return r.json();
}
export async function deleteFile(env, path, message) {
  const f = await getFile(env, path);
  if (!f) return;
  const r = await gh(env, path, { method: 'DELETE', body: JSON.stringify({ message, sha: f.sha, branch: branch(env) }) });
  if (!r.ok && r.status !== 404) throw new Error(`GitHub ${r.status}`);
}

export function toB64(bytes) {
  const u = new Uint8Array(bytes); let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
}
export function fromB64Text(b64) {
  const bin = atob(String(b64).replace(/\s/g, ''));
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(u);
}
