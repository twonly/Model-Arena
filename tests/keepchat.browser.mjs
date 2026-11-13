// node tests/keepchat.browser.mjs [base URL]
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright';

const base = process.argv[2] || 'http://127.0.0.1:3127';
const output = 'output/keepchat-publication';
// Script-disabled iframes can stall Playwright's font wait; this page uses system fonts.
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY = '1';
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await context.route('**/*', route => new URL(route.request().url()).origin === new URL(base).origin ? route.continue() : route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const lang of ['zh-CN', 'en']) {
    const response = await page.goto(`${base}/${lang}/tools/keepchat`, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200);
    assert.match(await response.text(), /SoftwareApplication/);
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), `https://www.tokrace.com/${lang}/tools/keepchat`);
    assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'index, follow');
    assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'), 'https://www.tokrace.com/keepchat/og.png');
    assert.equal(await page.locator('link[hreflang="en"]').count(), 1);
    assert.equal(await page.locator('link[hreflang="zh-CN"]').count(), 1);
    assert.match(await page.locator('a[href="#long-conversations"]').innerText(), /1\.0\.5/);
    assert.match(await page.locator('#long-conversations').innerText(), lang === 'en' ? /ChatGPT unloads offscreen messages/ : /ChatGPT 长对话自动卸载/);
    assert.equal(await page.locator('a[href="https://github.com/twonly/keepchat/releases/download/v1.0.5/keepchat-1.0.5.zip"]').count(), 1);
    assert.equal(await page.locator('a[href="https://chromewebstore.google.com/detail/jnonapmhmcmlmbolfbagcpgjifjchgia"]').count(), 1);
    const appSchema = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes => nodes.flatMap(n => JSON.parse(n.textContent)['@graph'] ?? []).find(n => n['@type'] === 'SoftwareApplication' && n.name === 'KeepChat · 留存'));
    assert.equal(appSchema.softwareVersion, '1.0.5');
    await page.locator('#demo').scrollIntoViewIfNeeded();
    const frame = page.frameLocator('#demo iframe');
    await frame.locator('section[aria-label="6. ChatGPT"]').waitFor({ state: 'attached' });
    assert.equal(await frame.locator('section[aria-label]').count(), 6);
    assert.equal(await frame.locator('table').count(), 1);
    assert.equal(await frame.locator('img').count(), 1);
    await frame.locator('img').evaluate(img => img.decode());
    assert.ok(await frame.locator('img').evaluate(img => img.naturalWidth > 1000));
    const mobile = page.getByRole('button', { name: lang === 'en' ? 'Mobile' : '手机', exact: true });
    await mobile.click();
    assert.equal(await mobile.getAttribute('aria-pressed'), 'true');
    await page.waitForFunction(() => document.querySelector('#demo iframe').getBoundingClientRect().width <= 390);
    assert.ok((await page.locator('#demo iframe').boundingBox()).width <= 390);
    await page.getByRole('button', { name: lang === 'en' ? 'Missing home' : '想家', exact: true }).click();
    assert.match(await page.locator('[aria-live="polite"]').innerText(), lang === 'en' ? /little blue planet/ : /蓝色的小星球/);
    await page.locator('details summary').first().click();
    assert.equal(await page.locator('details').first().getAttribute('open'), '');
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${lang}: page overflow at ${width}`);
      assert.ok(await frame.locator('html').evaluate(el => el.scrollWidth <= innerWidth + 1), `${lang}: archive overflow at ${width}`);
      assert.ok(await frame.locator('td').first().evaluate(el => el.getBoundingClientRect().width > 80), 'table columns remain readable');
      await page.screenshot({ path: `${output}/${lang}-${width}.png`, fullPage: true });
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    console.log(`PASS ${lang}: server SEO, preview, image, table, controls, FAQ, 1440/390/320 layouts`);
  }
  const sample = await context.request.get(`${base}/keepchat/moon-ramen.html`);
  assert.equal(sample.status(), 200);
  const body = await sample.body();
  const local = await readFile('public/keepchat/moon-ramen.html');
  assert.equal(createHash('sha256').update(body).digest('hex'), createHash('sha256').update(local).digest('hex'));
  assert.doesNotMatch(body.toString(), /https?:\/\/|<script\b|<iframe\b|\son\w+\s*=|@[a-z0-9-]+\.(?:com|org|net)\b/i);
  for (const file of ['moon-ramen.webp', 'og.png', 'icon.png']) assert.equal((await context.request.get(`${base}/keepchat/${file}`)).status(), 200);
  const sitemap = await (await context.request.get(`${base}/sitemap.xml`)).text();
  for (const lang of ['zh-CN', 'en']) assert.ok(sitemap.includes(`https://www.tokrace.com/${lang}/tools/keepchat`));
  assert.deepEqual(errors, []);
  console.log('PASS offline archive hash/privacy/resources, public assets, sitemap, no browser exceptions');
} finally { await browser.close(); }
