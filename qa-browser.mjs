import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';

const BASE = 'http://localhost:4321';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const toolsSrc = readFileSync('src/lib/tools.ts', 'utf8');
const slugs = [...toolsSrc.match(/export const LAUNCH_TOOL_SLUGS = \[([\s\S]*?)\] as const;/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
if (slugs.length !== 25) throw new Error(`Expected 25 slugs, got ${slugs.length}`);

const results = [];
const issues = [];
const pass = (name, detail = '') => results.push({ ok: true, name, detail });
const fail = (name, detail) => { results.push({ ok: false, name, detail }); issues.push(`${name}: ${detail}`); };
const assert = (cond, name, detail = '') => cond ? pass(name, detail) : fail(name, detail);

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-gpu',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    '--autoplay-policy=no-user-gesture-required',
    '--mute-audio',
  ],
});

async function newTrackedPage({ viewport = { width: 1280, height: 900 }, denyMic = false, notFound = false } = {}) {
  const page = await browser.newPage();
  await page.setViewport(viewport);
  const errors = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (!/favicon|net::ERR_|Failed to load resource/.test(text)) errors.push(`console: ${text}`);
    }
  });
  await page.evaluateOnNewDocument((deny, missing) => {
    window.__qaStreams = [];
    if (deny || missing) {
      const md = navigator.mediaDevices;
      if (md) {
        md.getUserMedia = () => Promise.reject(new DOMException(missing ? 'Requested device not found' : 'Permission denied', missing ? 'NotFoundError' : 'NotAllowedError'));
      }
    } else if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      const orig = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia = async (constraints) => {
        const stream = await orig(constraints);
        window.__qaStreams.push(stream);
        return stream;
      };
    }
  }, denyMic, notFound);
  return { page, errors };
}

async function goto(page, route) {
  const res = await page.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 30000 });
  return res ? res.status() : 0;
}

async function liveTracks(page) {
  return page.evaluate(() => {
    const streams = window.__qaStreams || [];
    const tracks = streams.flatMap((s) => s.getTracks());
    return tracks.map((t) => t.readyState);
  });
}

async function assertStreamsEnded(page, name) {
  await new Promise((r) => setTimeout(r, 250));
  const states = await liveTracks(page);
  assert(states.length > 0 && states.every((s) => s === 'ended'), `${name} releases streams`, JSON.stringify(states));
}

// ---------------------------------------------------------------------------
// 1. All pages smoke + responsive overflow
// ---------------------------------------------------------------------------
const allRoutes = ['/', '/tools/', ...slugs.map((s) => `/tools/${s}/`)];
{
  const { page, errors } = await newTrackedPage({ viewport: { width: 1280, height: 900 } });
  for (const route of allRoutes) {
    try {
      const status = await goto(page, route);
      await new Promise((r) => setTimeout(r, 150));
      const info = await page.evaluate(() => ({
        h1: document.querySelectorAll('h1').length,
        title: document.title,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        roots: document.querySelectorAll('[data-mt-root],[data-ct-root],[data-mtest-root],[data-ml-root],[data-msens-root],[data-mresp-root]').length,
      }));
      const isTool = route.startsWith('/tools/') && route !== '/tools/';
      assert(status === 200, `status ${route}`, String(status));
      assert(info.h1 === 1, `h1 ${route}`, String(info.h1));
      assert(info.overflow <= 1, `desktop overflow ${route}`, String(info.overflow));
      if (isTool) assert(info.roots === 1, `tool root ${route}`, String(info.roots));
    } catch (e) {
      fail(`smoke ${route}`, e.message);
    }
  }
  assert(errors.length === 0, 'desktop smoke console errors', errors.join(' | '));
  await page.close();
}

// Mobile overflow for all pages
{
  const { page, errors } = await newTrackedPage({ viewport: { width: 390, height: 844 } });
  for (const route of allRoutes) {
    try {
      await goto(page, route);
      await new Promise((r) => setTimeout(r, 100));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert(overflow <= 1, `mobile overflow ${route}`, String(overflow));
    } catch (e) {
      fail(`mobile ${route}`, e.message);
    }
  }
  assert(errors.length === 0, 'mobile smoke console errors', errors.join(' | '));
  await page.close();
}

// ---------------------------------------------------------------------------
// 2. Homepage nav, search menu, mobile menu
// ---------------------------------------------------------------------------
{
  const { page, errors } = await newTrackedPage();
  await goto(page, '/');
  const home = await page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent?.trim(),
    ctas: [...document.querySelectorAll('a')].map((a) => a.textContent.trim()),
    sections: document.querySelectorAll('main section').length,
  }));
  assert(home.h1 === 'Free Online Decibel Meter & Audio Testing Tools', 'home H1', home.h1);
  assert(home.ctas.includes('Start Measuring Sound'), 'home CTA start');
  assert(home.ctas.some((t) => t.includes('Explore All Audio Tools')), 'home CTA explore');
  assert(home.sections >= 12, 'home sections', String(home.sections));

  // Mega menu
  await page.click('#tools-menu-btn');
  let mega = await page.evaluate(() => {
    const el = document.getElementById('tools-mega');
    return { hidden: el.hasAttribute('hidden'), links: [...el.querySelectorAll('a')].map((a) => a.getAttribute('href')) };
  });
  assert(!mega.hidden, 'mega menu opens');
  const cats = ['/tools/#decibel-meters', '/tools/#microphone-tools', '/tools/#speaker-headphone-tools', '/tools/#frequency-generators', '/tools/#audio-analyzers', '/tools/#acoustic-calculators'];
  assert(cats.every((c) => mega.links.includes(c)), 'mega menu has 6 categories', JSON.stringify(mega.links));
  await page.keyboard.press('Escape');
  mega = await page.evaluate(() => document.getElementById('tools-mega').hasAttribute('hidden'));
  assert(mega, 'mega menu closes on Escape');

  // Search dialog desktop
  await page.click('#tool-search-open');
  await page.waitForSelector('#tool-search-overlay:not([hidden])');
  await page.type('#tool-search-input', 'dose');
  await page.waitForFunction(() => document.querySelectorAll('#tool-search-results .search-result').length > 0);
  const dose = await page.evaluate(() => ({
    labels: [...document.querySelectorAll('#tool-search-results .search-result')].map((r) => ({ text: r.textContent, href: r.getAttribute('href'), cls: r.className })),
    header: document.querySelector('#tool-search-results .search-group-label')?.textContent,
  }));
  assert(dose.labels.some((r) => r.href === '/tools/noise-dose-calculator/'), 'search finds noise dose calculator', JSON.stringify(dose.labels.slice(0, 3)));
  assert(dose.labels.every((r) => r.href), 'search live results link', JSON.stringify(dose.labels));
  await page.evaluate(() => { const i = document.getElementById('tool-search-input'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); });
  const popular = await page.evaluate(() => document.querySelectorAll('#tool-search-results .search-result').length);
  assert(popular > 0 && popular <= 8, 'empty search shows popular live tools', String(popular));
  await page.type('#tool-search-input', 'zzzznomatch');
  await page.waitForSelector('#tool-search-results .search-empty');
  const emptyShown = await page.evaluate(() => !!document.querySelector('#tool-search-results .search-empty'));
  assert(emptyShown, 'search shows empty state');
  await page.keyboard.press('Escape');
  const overlayHidden = await page.evaluate(() => document.getElementById('tool-search-overlay').hasAttribute('hidden'));
  assert(overlayHidden, 'search closes on Escape');

  // slash shortcut
  await page.keyboard.press('/');
  await page.waitForSelector('#tool-search-overlay:not([hidden])');
  await page.keyboard.press('Escape');

  // Mobile menu + search
  await page.setViewport({ width: 390, height: 844 });
  await page.click('#menu-btn');
  const mobileMenu = await page.evaluate(() => ({
    open: !document.getElementById('mobile-menu').classList.contains('hidden'),
    cats: [...document.querySelectorAll('#mobile-menu a')].map((a) => a.getAttribute('href')),
  }));
  assert(mobileMenu.open, 'mobile menu opens');
  assert(cats.every((c) => mobileMenu.cats.includes(c)), 'mobile menu has category links');
  const mobileSearchVisible = await page.evaluate(() => {
    const b = document.getElementById('tool-search-open-mobile');
    return b && b.offsetParent !== null;
  });
  assert(!!mobileSearchVisible, 'mobile search button visible');
  await page.evaluate(() => document.querySelector('[data-tool-search-open]').click());
  await page.waitForSelector('#tool-search-overlay:not([hidden])');
  await page.keyboard.press('Escape');
  assert(errors.length === 0, 'home console errors', errors.join(' | '));
  await page.close();
}

// ---------------------------------------------------------------------------
// 3. Tools index search/filter
// ---------------------------------------------------------------------------
{
  const { page, errors } = await newTrackedPage();
  await goto(page, '/tools/');
  const initial = await page.evaluate(() => ({
    mainCards: [...document.querySelectorAll('[data-tool-card]')].filter((c) => !document.querySelector('#popular-tools-title').closest('section').contains(c)).length,
    sections: document.querySelectorAll('[data-category-section]').length,
    chips: document.querySelectorAll('[data-filter]').length,
  }));
  assert(initial.mainCards === 100, 'tools index has 100 main cards', String(initial.mainCards));
  assert(initial.sections === 6, 'tools index has 6 sections', String(initial.sections));
  assert(initial.chips === 7, 'tools index has filter chips', String(initial.chips));
  await page.type('#tools-search', 'microphone');
  await new Promise((r) => setTimeout(r, 100));
  const filtered = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('[data-tool-card]')].filter((c) => !c.hidden);
    return { count: cards.length, allMatch: cards.every((c) => (c.dataset.search || '').includes('microphone')), status: document.getElementById('tools-search-status').textContent };
  });
  assert(filtered.count > 0 && filtered.allMatch, 'tools index search filters', `${filtered.count}`);
  assert(/match/.test(filtered.status), 'tools index search status', filtered.status);
  await page.click('#tools-search-clear');
  await page.click('[data-filter="microphone-tools"]');
  await new Promise((r) => setTimeout(r, 100));
  const catFilter = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('[data-category-section] [data-tool-card]')].filter((c) => !c.hidden);
    const hiddenSections = [...document.querySelectorAll('[data-category-section]')].filter((s) => s.hidden).length;
    return { count: cards.length, allMic: cards.every((c) => c.dataset.category === 'microphone-tools'), hiddenSections };
  });
  assert(catFilter.count === 17 && catFilter.allMic, 'tools index category filter', JSON.stringify(catFilter));
  assert(catFilter.hiddenSections === 5, 'tools index hides other categories', String(catFilter.hiddenSections));
  assert(errors.length === 0, 'tools index console errors', errors.join(' | '));
  await page.close();
}

// ---------------------------------------------------------------------------
// 4. Calculator interactions
// ---------------------------------------------------------------------------
const numFrom = (text) => {
  const m = String(text || '').replace(/,/g, '').match(/[-+]?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : NaN;
};
const near = (value, expected, tol = 0.06) => Number.isFinite(value) && Math.abs(value - expected) <= tol;

const calcChecks = [
  { slug: 'spl-calculator', run: async (p) => {
    await p.click('#ct-spl-calc');
    const t = await p.$eval('#ct-spl-res-level', (el) => el.textContent);
    return /dB/.test(t) && near(numFrom(t), 80);
  } },
  { slug: 'average-decibel-calculator', run: async (p) => {
    await p.click('#ct-avg-calc');
    const t = await p.$eval('#ct-avg-leq', (el) => el.textContent);
    return /dB/.test(t) && near(numFrom(t), 57.03);
  } },
  { slug: 'decibel-addition-calculator', run: async (p) => {
    await p.click('#ct-add-calc');
    const t = await p.$eval('#ct-add-total', (el) => el.textContent);
    const boost = await p.$eval('#ct-add-boost', (el) => el.textContent);
    return /dB/.test(t) && near(numFrom(t), 66.02) && near(numFrom(boost), 3.02);
  } },
  { slug: 'decibel-difference-calculator', run: async (p) => {
    await p.click('#ct-diff-calc');
    const diff = await p.$eval('#ct-diff-result', (el) => el.textContent);
    const energy = await p.$eval('#ct-diff-energy', (el) => el.textContent);
    return /dB/.test(diff) && near(numFrom(diff), 10) && near(numFrom(energy), 10);
  } },
  { slug: 'decibel-to-percentage-converter', run: async (p) => {
    await p.click('#ct-pct-calc');
    const v = await p.$eval('#ct-pct-value', (el) => el.textContent);
    const r = await p.$eval('#ct-pct-ratio', (el) => el.textContent);
    return /%/.test(v) && near(numFrom(v), 50.12) && near(numFrom(r), 0.5012, 0.001);
  } },
  { slug: 'db-to-dbm-converter', run: async (p) => {
    await p.click('#ct-dbm-calc');
    const t = await p.$eval('#ct-dbm-result', (el) => el.textContent);
    const mw = await p.$eval('#ct-dbm-mw', (el) => el.textContent);
    return /dBm/.test(t) && near(numFrom(t), 40) && near(numFrom(mw), 10000, 5);
  } },
  { slug: 'db-to-dbfs-converter', run: async (p) => {
    await p.click('#ct-dbfs-calc');
    const t = await p.$eval('#ct-dbfs-result', (el) => el.textContent);
    return /-?\d/.test(t);
  } },
  { slug: 'sound-exposure-calculator', run: async (p) => {
    const before = await p.evaluate(() => document.querySelectorAll('#ct-exp-rows .ct-exp-row, #ct-exp-rows > div').length);
    await p.click('#ct-exp-add');
    const after = await p.evaluate(() => document.querySelectorAll('#ct-exp-rows .ct-exp-row, #ct-exp-rows > div').length);
    await p.click('#ct-exp-calc');
    const dose = await p.$eval('#ct-exp-dose', (el) => el.textContent);
    const band = await p.$eval('#ct-exp-band', (el) => el.textContent);
    return after > before && /\d/.test(dose) && band.length > 0;
  } },
  { slug: 'noise-dose-calculator', run: async (p) => {
    await p.click('#ct-dose-calc');
    const dose = await p.$eval('#ct-dose-dose', (el) => el.textContent);
    const twa = await p.$eval('#ct-dose-twa', (el) => el.textContent);
    return /%/.test(dose) && near(numFrom(dose), 100) && near(numFrom(twa), 85);
  } },
  { slug: 'noise-level-comparison-tool', run: async (p) => {
    await p.click('#ct-cmp-calc');
    const louder = await p.$eval('#ct-cmp-louder', (el) => el.textContent);
    const diff = await p.$eval('#ct-cmp-diff', (el) => el.textContent);
    const energy = await p.$eval('#ct-cmp-energy', (el) => el.textContent);
    return /A is louder/.test(louder) && /dB/.test(diff) && near(numFrom(diff), 10) && near(numFrom(energy), 10);
  } },
];

for (const check of calcChecks) {
  const { page, errors } = await newTrackedPage();
  try {
    await goto(page, `/tools/${check.slug}/`);
    const ok = await check.run(page);
    assert(ok, `calculator ${check.slug}`, 'result mismatch');
    // invalid input validation check for SPL
    if (check.slug === 'spl-calculator') {
      await page.$eval('#ct-spl-dist', (el) => { el.value = '0'; });
      await page.click('#ct-spl-calc');
      const msg = await page.$eval('#ct-spl-msg', (el) => el.textContent);
      assert(msg.length > 0, 'spl validation message', msg);
    }
    assert(errors.length === 0, `calculator console ${check.slug}`, errors.join(' | '));
  } catch (e) {
    fail(`calculator ${check.slug}`, e.message);
  }
  await page.close();
}

// ---------------------------------------------------------------------------
// 5. Meter tools lifecycle with fake microphone
// ---------------------------------------------------------------------------
const meterSlugs = slugs.slice(0, 5);
for (const slug of meterSlugs) {
  const { page, errors } = await newTrackedPage();
  try {
    await goto(page, `/tools/${slug}/`);
    await page.click('#mt-start');
    await page.waitForFunction(() => {
      const el = document.getElementById('mt-state-text');
      return el && !/Idle|Starting|Requesting/i.test(el.textContent || '');
    }, { timeout: 10000 });
    await new Promise((r) => setTimeout(r, 900));
    const live = await page.evaluate(() => ({
      state: document.getElementById('mt-state-text')?.textContent,
      s1: document.getElementById('mt-s1')?.textContent,
      d1: document.getElementById('mt-d1')?.textContent,
      stopVisible: !document.getElementById('mt-stop').hasAttribute('hidden'),
      startHidden: document.getElementById('mt-start').hasAttribute('hidden'),
    }));
    assert(/[-0-9]/.test(live.s1 || ''), `meter ${slug} live level`, JSON.stringify(live));
    assert(/dBA|dBZ|dBC/.test(live.s1 || ''), `meter ${slug} labeled weighting`, live.s1);
    assert(/-?\d/.test(live.d1 || ''), `meter ${slug} raw dBFS diagnostic`, live.d1);
    assert(live.stopVisible && live.startHidden, `meter ${slug} controls swap`, JSON.stringify(live));
    await page.click('#mt-stop');
    await page.waitForFunction(() => !document.getElementById('mt-start').hasAttribute('hidden'), { timeout: 5000 });
    await assertStreamsEnded(page, `meter ${slug}`);
    // Calibration invalid apply should show message
    await page.click('#mt-cal-panel summary');
    await page.click('#mt-ref-apply');
    const calMsg = await page.$eval('#mt-cal-msg', (el) => el.textContent);
    assert((calMsg || '').length > 0, `meter ${slug} calibration validation`, calMsg);
    assert(errors.length === 0, `meter console ${slug}`, errors.join(' | '));
  } catch (e) {
    fail(`meter ${slug}`, e.message);
  }
  await page.close();
}

// ---------------------------------------------------------------------------
// 6. Mic tools lifecycle + specific features
// ---------------------------------------------------------------------------
{
  const { page, errors } = await newTrackedPage();
  try {
    await goto(page, '/tools/online-microphone-tester/');
    await page.click('#mtest-start');
    await page.waitForFunction(() => !document.getElementById('mtest-stop').hasAttribute('hidden'), { timeout: 10000 });
    await new Promise((r) => setTimeout(r, 600));
    const level = await page.$eval('#mtest-level-text', (el) => el.textContent);
    const perm = await page.$eval('#mtest-perm', (el) => el.textContent);
    assert(/-?\d+(\.\d+)?\s*dBFS/.test(level || ''), 'mic tester live level', level);
    assert(/granted|active|allowed/i.test(perm || ''), 'mic tester permission state', perm);
    await page.click('#mtest-record');
    await new Promise((r) => setTimeout(r, 1300));
    await page.click('#mtest-record-stop');
    await page.waitForFunction(() => !document.getElementById('mtest-playback').hasAttribute('hidden'), { timeout: 5000 });
    const clip = await page.evaluate(() => ({
      src: document.getElementById('mtest-audio')?.getAttribute('src') || '',
      info: document.getElementById('mtest-clip-info')?.textContent || '',
      controls: document.getElementById('mtest-audio')?.controls,
    }));
    assert(clip.src.startsWith('blob:') && clip.controls, 'mic tester local clip playback', JSON.stringify(clip));
    await page.click('#mtest-stop');
    await page.waitForFunction(() => !document.getElementById('mtest-start').hasAttribute('hidden'), { timeout: 5000 });
    const playbackAfter = await page.evaluate(() => ({
      hidden: document.getElementById('mtest-playback').hasAttribute('hidden'),
      src: document.getElementById('mtest-audio')?.getAttribute('src') || '',
    }));
    assert(playbackAfter.hidden && !playbackAfter.src, 'mic tester discards clip on stop', JSON.stringify(playbackAfter));
    await assertStreamsEnded(page, 'mic tester');
    assert(errors.length === 0, 'mic tester console', errors.join(' | '));
  } catch (e) {
    fail('mic tester lifecycle', e.message);
  }
  await page.close();
}

for (const slug of ['microphone-volume-tester', 'microphone-input-level-monitor']) {
  const { page, errors } = await newTrackedPage();
  try {
    await goto(page, `/tools/${slug}/`);
    await page.click('#ml-start');
    await page.waitForFunction(() => !document.getElementById('ml-stop').hasAttribute('hidden'), { timeout: 10000 });
    await new Promise((r) => setTimeout(r, 700));
    const live = await page.evaluate(() => ({
      big: document.getElementById('ml-big')?.textContent,
      note: document.getElementById('ml-live-note')?.textContent,
      peak: document.getElementById('ml-peak-hold')?.textContent,
      clip: document.getElementById('ml-clip-badge')?.textContent,
      canvas: !!document.getElementById('ml-graph'),
    }));
    assert(/-?\d+(\.\d+)?/.test(live.big || ''), `${slug} live dBFS`, live.big);
    assert(/not.*(SPL|sound pressure)/i.test(live.note || ''), `${slug} dBFS disclaimer`, live.note);
    assert(/-?\d/.test(live.peak || ''), `${slug} peak hold`, live.peak);
    if (slug.includes('input-level')) assert(live.canvas, 'input monitor graph exists');
    await page.click('#ml-reset');
    await page.click('#ml-stop');
    await page.waitForFunction(() => !document.getElementById('ml-start').hasAttribute('hidden'), { timeout: 5000 });
    await assertStreamsEnded(page, slug);
    assert(errors.length === 0, `${slug} console`, errors.join(' | '));
  } catch (e) {
    fail(`${slug} lifecycle`, e.message);
  }
  await page.close();
}

{
  const { page, errors } = await newTrackedPage();
  try {
    await goto(page, '/tools/microphone-sensitivity-tester/');
    // Manual sensitivity calc: 94 dB, 10 mV => 10 mV/Pa, -40 dBV/Pa
    await page.click('#msens-calc');
    const manual = await page.evaluate(() => ({
      mvpa: document.getElementById('msens-res-mvpa')?.textContent,
      dbvpa: document.getElementById('msens-res-dbvpa')?.textContent,
      vpa: document.getElementById('msens-res-vpa')?.textContent,
      msg: document.getElementById('msens-calc-msg')?.textContent,
    }));
    assert(/10(\.0+)?\s*mV\/Pa/.test(manual.mvpa || ''), 'sensitivity mV/Pa math', JSON.stringify(manual));
    assert(/-40(\.0+)?\s*dBV\/Pa/.test(manual.dbvpa || ''), 'sensitivity dBV/Pa math', JSON.stringify(manual));
    assert(/0\.01/.test(manual.vpa || ''), 'sensitivity V/Pa math', manual.vpa);
    // Loopback start/stop
    await page.click('#msens-start');
    await page.waitForFunction(() => !document.getElementById('msens-stop').hasAttribute('hidden'), { timeout: 10000 });
    await new Promise((r) => setTimeout(r, 800));
    const band = await page.$eval('#msens-band', (el) => el.textContent);
    assert(/-?\d+(\.\d+)?/.test(band || ''), 'sensitivity loopback reading', band);
    await page.click('#msens-stop');
    await page.waitForFunction(() => !document.getElementById('msens-start').hasAttribute('hidden'), { timeout: 5000 });
    await assertStreamsEnded(page, 'mic sensitivity');
    assert(errors.length === 0, 'mic sensitivity console', errors.join(' | '));
  } catch (e) {
    fail('mic sensitivity lifecycle', e.message);
  }
  await page.close();
}

{
  const { page, errors } = await newTrackedPage();
  try {
    await goto(page, '/tools/microphone-frequency-response-analyzer/');
    await page.click('#mresp-start');
    await page.waitForFunction(() => !document.getElementById('mresp-stop').hasAttribute('hidden'), { timeout: 10000 });
    await new Promise((r) => setTimeout(r, 900));
    const live = await page.evaluate(() => ({
      r1: document.getElementById('mresp-r1')?.textContent,
      r2: document.getElementById('mresp-r2')?.textContent,
      state: document.getElementById('mresp-state-text')?.textContent,
    }));
    assert(/-?\d/.test(live.r2 || ''), 'mic response live peak level', JSON.stringify(live));
    await page.click('#mresp-stop');
    await page.waitForFunction(() => !document.getElementById('mresp-start').hasAttribute('hidden'), { timeout: 5000 });
    await assertStreamsEnded(page, 'mic response live');
    // Switch to sweep mode and confirm UI updates button label / info
    await page.click('input[name="mresp-mode"][value="sweep"]');
    await new Promise((r) => setTimeout(r, 150));
    const sweepUi = await page.evaluate(() => ({
      btn: document.getElementById('mresp-start')?.textContent,
      info: document.getElementById('mresp-mode-info')?.textContent,
    }));
    assert(/sweep/i.test(sweepUi.btn || '') && /sweep/i.test(sweepUi.info || ''), 'mic response sweep mode UI', JSON.stringify(sweepUi));
    assert(errors.length === 0, 'mic response console', errors.join(' | '));
  } catch (e) {
    fail('mic response lifecycle', e.message);
  }
  await page.close();
}

// ---------------------------------------------------------------------------
// 7. Permission denied / missing device graceful recovery
// ---------------------------------------------------------------------------
{
  const { page, errors } = await newTrackedPage({ denyMic: true });
  try {
    await goto(page, '/tools/online-decibel-meter/');
    await page.click('#mt-start');
    await page.waitForFunction(() => !document.getElementById('mt-error').classList.contains('hidden'), { timeout: 8000 });
    const err = await page.evaluate(() => ({
      title: document.getElementById('mt-error-title')?.textContent,
      msg: document.getElementById('mt-error-msg')?.textContent,
      fix: document.getElementById('mt-error-fix')?.textContent,
      startVisible: !document.getElementById('mt-start').hasAttribute('hidden'),
    }));
    assert((err.title || '').length > 0 && (err.fix || '').length > 0 && err.startVisible, 'meter denied permission error UI', JSON.stringify(err));
    await page.click('#mt-dismiss');
    const hidden = await page.evaluate(() => document.getElementById('mt-error').classList.contains('hidden'));
    assert(hidden, 'meter error dismiss');
    assert(errors.length === 0, 'meter denied console errors', errors.join(' | '));
  } catch (e) { fail('meter denied flow', e.message); }
  await page.close();
}
{
  const { page, errors } = await newTrackedPage({ notFound: true });
  try {
    await goto(page, '/tools/online-microphone-tester/');
    await page.click('#mtest-start');
    await page.waitForFunction(() => !document.getElementById('mtest-error').hasAttribute('hidden'), { timeout: 8000 });
    const err = await page.evaluate(() => ({
      title: document.getElementById('mtest-error-title')?.textContent,
      fix: document.getElementById('mtest-error-fix')?.textContent,
      startVisible: !document.getElementById('mtest-start').hasAttribute('hidden'),
    }));
    assert(!!err.title && !!err.fix && err.startVisible, 'mic tester missing device error UI', JSON.stringify(err));
    assert(errors.length === 0, 'mic tester missing device console errors', errors.join(' | '));
  } catch (e) { fail('mic tester denied flow', e.message); }
  await page.close();
}

await browser.close();

const failures = results.filter((r) => !r.ok);
console.log(`\nBrowser QA: ${results.length - failures.length}/${results.length} checks passed`);
for (const f of failures) console.log(`FAIL ${f.name} :: ${f.detail}`);
if (process.env.VERBOSE) for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name}${r.detail ? ' :: ' + r.detail : ''}`);
process.exit(failures.length ? 1 : 0);
