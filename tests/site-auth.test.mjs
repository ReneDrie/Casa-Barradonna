import assert from 'node:assert/strict';
import test from 'node:test';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const entry = fileURLToPath(new URL('../functions/_middleware.ts', import.meta.url));
const result = await build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', write: false });
const { onRequest, isPublicPath, preferredLocale } = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`);

const env = { SITE_USERNAME: 'casa', SITE_PASSWORD: 'tegels-2027' };
const basic = (user, pass) => `Basic ${Buffer.from(`${user}:${pass}`, 'utf8').toString('base64')}`;
const passed = new Response('page', { status: 200 });

async function visit(path, { authorization, environment = env, origin = 'https://casabarradonna.com', language, page } = {}) {
  const headers = { ...(authorization ? { authorization } : {}), ...(language ? { 'accept-language': language } : {}) };
  let reachedSite = false;
  const response = await onRequest({
    request: new Request(`${origin}${path}`, { headers }),
    env: environment,
    next: async () => { reachedSite = true; return page ? new Response(page, { headers: { 'content-type': 'text/html; charset=utf-8' } }) : passed; },
  });
  return { response, reachedSite };
}

test('the coming soon page and the files it loads stay public', async () => {
  for (const path of ['/', '/index.html', '/robots.txt', '/_astro/site.css', '/brand/tile-trim.svg', '/images/development-evening-pool.webp']) {
    const { reachedSite } = await visit(path);
    assert.ok(reachedSite, path);
  }
});

test('other pages, images and the API ask for a password', async () => {
  for (const path of ['/en/', '/nl/', '/nl/boeken/', '/images/coastal-hero.webp', '/api/availability', '/sitemap-index.xml']) {
    const { response, reachedSite } = await visit(path);
    assert.equal(reachedSite, false, path);
    assert.equal(response.status, 401, path);
    assert.match(response.headers.get('www-authenticate'), /^Basic realm=/);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
});

test('the right username and password open protected pages', async () => {
  const { reachedSite } = await visit('/en/', { authorization: basic('casa', 'tegels-2027') });
  assert.ok(reachedSite);
});

test('a wrong password, wrong username or malformed header is refused', async () => {
  for (const authorization of [basic('casa', 'wrong'), basic('someone', 'tegels-2027'), 'Basic not-base64!', 'Bearer abc', basic('casa', '')]) {
    const { response, reachedSite } = await visit('/en/', { authorization });
    assert.equal(reachedSite, false, authorization);
    assert.equal(response.status, 401, authorization);
  }
});

test('passwords with a colon or non-ASCII characters work', async () => {
  const environment = { SITE_USERNAME: 'casa', SITE_PASSWORD: 'zon:zee:Alcázares' };
  const { reachedSite } = await visit('/nl/', { authorization: basic('casa', 'zon:zee:Alcázares'), environment });
  assert.ok(reachedSite);
});

test('username defaults to casa when SITE_USERNAME is not set', async () => {
  const { reachedSite } = await visit('/en/', { authorization: basic('casa', 'secret'), environment: { SITE_PASSWORD: 'secret' } });
  assert.ok(reachedSite);
});

test('without SITE_PASSWORD the site is open, for local builds and after launch', async () => {
  const { reachedSite } = await visit('/en/', { environment: {} });
  assert.ok(reachedSite);
});

test('public path matching is exact, not a loose prefix', () => {
  assert.equal(isPublicPath('/branding-secret/'), false);
  assert.equal(isPublicPath('/images/'), false);
  assert.equal(isPublicPath('/index.html.bak'), false);
});

test('Let\'s Encrypt checks on the bare domain and www go to the Vimexx mail server', async () => {
  for (const origin of ['http://casabarradonna.com', 'https://casabarradonna.com', 'http://www.casabarradonna.com']) {
    const { response, reachedSite } = await visit('/.well-known/acme-challenge/AbC-123_xyz', { origin });
    assert.equal(reachedSite, false, origin);
    assert.equal(response.status, 302, origin);
    assert.equal(response.headers.get('location'), 'http://mail.casabarradonna.com/.well-known/acme-challenge/AbC-123_xyz', origin);
  }
});

test('the check redirect needs no password, and nothing else is redirected', async () => {
  const { response } = await visit('/.well-known/acme-challenge/token', { environment: { SITE_PASSWORD: 'secret' } });
  assert.equal(response.status, 302);
  for (const path of ['/.well-known/acme-challenge/', '/.well-known/security.txt', '/en/.well-known/acme-challenge/token']) {
    const { response: other } = await visit(path);
    assert.notEqual(other.status, 302, path);
  }
  const { response: preview, reachedSite } = await visit('/.well-known/acme-challenge/token', { origin: 'https://casa-barradonna.pages.dev', environment: {} });
  assert.ok(reachedSite);
  assert.notEqual(preview.status, 302);
});

const redirectPage = '<!DOCTYPE html><html lang="nl"><head><meta charset="UTF-8"><meta name="casa-root" content="language-redirect"></head><body></body></html>';
const comingSoonPage = '<!DOCTYPE html><html lang="nl"><head><title>Casa Barradonna · Binnenkort online</title></head><body></body></html>';

test('with the coming soon page switched on, the root shows it', async () => {
  for (const path of ['/', '/index.html']) {
    const { response, reachedSite } = await visit(path, { page: comingSoonPage, language: 'en-GB,en;q=0.9' });
    assert.ok(reachedSite, path);
    assert.equal(response.status, 200, path);
    assert.match(await response.text(), /Binnenkort online/);
  }
});

test('with it switched off, the root redirects by browser language, Dutch by default', async () => {
  const cases = [
    ['nl-NL,nl;q=0.9,en;q=0.8', '/nl/'],
    ['en-GB,en;q=0.9,nl;q=0.8', '/en/'],
    ['en-US', '/en/'],
    ['de-DE,de;q=0.9,en;q=0.7', '/en/'],
    ['de-DE,fr;q=0.8', '/nl/'],
    ['nl;q=0.5,en;q=0.9', '/en/'],
    ['en;q=0,nl;q=0.2', '/nl/'],
    [undefined, '/nl/'],
  ];
  for (const [language, location] of cases) {
    const { response } = await visit('/', { page: redirectPage, language });
    assert.equal(response.status, 302, String(language));
    assert.equal(response.headers.get('location'), location, String(language));
    assert.equal(response.headers.get('vary'), 'Accept-Language');
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
});

test('the redirect keeps the query string and works with the password set', async () => {
  const { response } = await visit('/?utm_source=instagram', { page: redirectPage, language: 'en' });
  assert.equal(response.headers.get('location'), '/en/?utm_source=instagram');
  const { response: unprotected } = await visit('/', { page: redirectPage, language: 'nl', environment: {} });
  assert.equal(unprotected.headers.get('location'), '/nl/');
});

test('preferredLocale ignores malformed parts', () => {
  assert.equal(preferredLocale('*, en;q=abc, nl'), 'nl');
  assert.equal(preferredLocale(';;,,'), 'nl');
  assert.equal(preferredLocale('EN-gb'), 'en');
});
