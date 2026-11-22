// Cloudflare Pages function: /api/login, /api/settings, /api/work and /api/media. Data is kept in Workers KV (binding PORTFOLIO).
// The password is the ADMIN_PASSWORD secret, set in Cloudflare (Pages project > Settings > Variables and secrets). It is never in the code.
import { createApi } from '../../server/core.mjs';

export async function onRequest({ request, env }) {
  const kv = env.PORTFOLIO;
  const store = {
    get: k => kv.get(k, { type: 'json' }),
    set: (k, v) => kv.put(k, JSON.stringify(v)),
    getBin: async k => { const r = await kv.getWithMetadata(k, { type: 'arrayBuffer' }); return r && r.value ? { data: r.value, type: (r.metadata && r.metadata.type) || 'application/octet-stream' } : null; },
    setBin: (k, buf, type) => kv.put(k, buf, { metadata: { type } }),
  };
  const api = createApi({ store, password: env.ADMIN_PASSWORD, secret: env.SESSION_SECRET });
  return api.handle(request, request.headers.get('CF-Connecting-IP'));
}
