import { json, clearCookie } from '../../lib/admin.js';
export const onRequestPost = () => json({ ok: true }, 200, { 'set-cookie': clearCookie });
