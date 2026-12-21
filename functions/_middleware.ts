// Password-protects the site while it is being built. The coming soon page at the root and the files it
// loads stay public; every other path asks for SITE_USERNAME and SITE_PASSWORD with HTTP Basic Auth.
// Protection is on only when SITE_PASSWORD is set, so local builds and the eventual launch need no code change.

interface Env { SITE_USERNAME?: string; SITE_PASSWORD?: string }
interface Context { request: Request; env: Env; next: () => Promise<Response> }

const publicPaths = new Set(['/', '/index.html', '/robots.txt', '/images/development-evening-pool.webp']);
const publicPrefixes = ['/_astro/', '/brand/'];

export function isPublicPath(pathname: string): boolean {
  return publicPaths.has(pathname) || publicPrefixes.some((prefix) => pathname.startsWith(prefix));
}

function readCredentials(header: string | null): { username: string; password: string } | null {
  const match = header?.match(/^Basic\s+([A-Za-z0-9+/=]+)$/i);
  if (!match) return null;
  try {
    const bytes = Uint8Array.from(atob(match[1]), (char) => char.charCodeAt(0));
    const decoded = new TextDecoder().decode(bytes);
    const separator = decoded.indexOf(':');
    if (separator < 0) return null;
    return { username: decoded.slice(0, separator), password: decoded.slice(separator + 1) };
  } catch {
    return null;
  }
}

// Compares SHA-256 digests in constant time, so response timing reveals nothing about the secret.
async function safeEqual(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b)),
  ]);
  const viewA = new Uint8Array(hashA);
  const viewB = new Uint8Array(hashB);
  let difference = 0;
  for (let i = 0; i < viewA.length; i++) difference |= viewA[i] ^ viewB[i];
  return difference === 0;
}

function unauthorized(): Response {
  return new Response('Deze pagina is nog niet openbaar. / This page is not public yet.', {
    status: 401,
    headers: {
      'www-authenticate': 'Basic realm="Casa Barradonna preview", charset="UTF-8"',
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, nofollow',
    },
  });
}

// Vimexx's Let's Encrypt plugin always puts the bare domain on the mail server's certificate and validates it
// over HTTP. The bare domain points to Cloudflare Pages, so validation requests are sent on to Vimexx through
// mail.casabarradonna.com, which serves the same challenge files. Let's Encrypt follows redirects.
const acmeHosts = new Set(['casabarradonna.com', 'www.casabarradonna.com']);
const acmePrefix = '/.well-known/acme-challenge/';
const acmeTarget = 'http://mail.casabarradonna.com';

// When "Toon Binnenkort online-pagina" is switched off in Sanity, the build writes a root page carrying this marker
// (src/pages/index.astro). Visitors to the root are then sent to the site in their browser's language.
const rootPaths = new Set(['/', '/index.html']);
const rootRedirectMarker = '<meta name="casa-root" content="language-redirect">';

/** English when the browser prefers English over Dutch; Dutch otherwise, including when it names neither. */
export function preferredLocale(acceptLanguage: string | null): 'en' | 'nl' {
  const ranked = (acceptLanguage || '')
    .split(',')
    .map((part, index) => {
      const [tag, ...params] = part.trim().toLowerCase().split(';');
      const q = params.map((param) => param.trim()).find((param) => param.startsWith('q='));
      const quality = q ? Number(q.slice(2)) : 1;
      return { language: tag.split('-')[0], quality: Number.isFinite(quality) ? quality : 0, index };
    })
    .filter(({ language, quality }) => (language === 'en' || language === 'nl') && quality > 0)
    .sort((a, b) => b.quality - a.quality || a.index - b.index);
  return ranked[0]?.language === 'en' ? 'en' : 'nl';
}

async function languageRedirect(request: Request, url: URL, next: () => Promise<Response>): Promise<Response> {
  const response = await next();
  if (!response.ok || !(response.headers.get('content-type') || 'text/html').includes('text/html')) return response;
  if (!(await response.clone().text()).includes(rootRedirectMarker)) return response;
  const locale = preferredLocale(request.headers.get('accept-language'));
  return new Response(null, {
    status: 302,
    headers: { location: `/${locale}/${url.search}`, vary: 'Accept-Language', 'cache-control': 'no-store' },
  });
}

export async function onRequest({ request, env, next }: Context): Promise<Response> {
  const url = new URL(request.url);
  if (acmeHosts.has(url.hostname) && url.pathname.startsWith(acmePrefix) && url.pathname.length > acmePrefix.length) {
    return new Response(null, { status: 302, headers: { location: `${acmeTarget}${url.pathname}`, 'cache-control': 'no-store' } });
  }
  if (rootPaths.has(url.pathname) && request.method === 'GET') return languageRedirect(request, url, next);

  const password = env.SITE_PASSWORD;
  if (!password || isPublicPath(url.pathname)) return next();

  const credentials = readCredentials(request.headers.get('authorization'));
  if (!credentials) return unauthorized();
  const [userMatches, passwordMatches] = await Promise.all([
    safeEqual(credentials.username, env.SITE_USERNAME || 'casa'),
    safeEqual(credentials.password, password),
  ]);
  return userMatches && passwordMatches ? next() : unauthorized();
}
