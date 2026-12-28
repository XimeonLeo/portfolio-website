// One address for Google: once the domain is live here, the pages.dev and www addresses forward to it.
// Switched on by the CANONICAL_HOST variable (set it to simeononabowale.dev in Cloudflare).
export async function onRequest({ request, env, next }) {
  const want = env.CANONICAL_HOST, url = new URL(request.url);
  if (want && url.hostname !== want && (url.hostname === 'www.' + want || url.hostname === 'simeononabowale.pages.dev')) {
    url.hostname = want; url.port = '';
    return Response.redirect(url.toString(), 301);
  }
  // Short link: /plate opens Plate Check on its own subdomain.
  if (/^\/plate\/?$/i.test(url.pathname)) return Response.redirect('https://plate.simeononabowale.dev/' + url.search, 302);
  return next();
}
