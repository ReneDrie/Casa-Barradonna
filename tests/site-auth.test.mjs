import assert from 'node:assert/strict';
import test from 'node:test';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const entry = fileURLToPath(new URL('../functions/_middleware.ts', import.meta.url));
const result = await build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'esm', write: false });
const { onRequest, isPublicPath } = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`);

const env = { SITE_USERNAME: 'casa', SITE_PASSWORD: 'tegels-2027' };
const basic = (user, pass) => `Basic ${Buffer.from(`${user}:${pass}`, 'utf8').toString('base64')}`;
const passed = new Response('page', { status: 200 });

async function visit(path, { authorization, environment = env, origin = 'https://casabarradonna.com' } = {}) {
  const headers = authorization ? { authorization } : {};
  let reachedSite = false;
  const response = await onRequest({
    request: new Request(`${origin}${path}`, { headers }),
    env: environment,
    next: async () => { reachedSite = true; return passed; },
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
