#!/usr/bin/env node
// IndexNow submission for realdecibelmeter.com.
// Sends every canonical URL in the built sitemap to Bing (and other IndexNow
// participants) so newly built pages such as the 25 /tools/* URLs get crawled
// without waiting for organic discovery.
//
// Usage (run after `npm run deploy` so the live key file and pages are ready):
//   npm run indexnow                      submit all URLs from dist/sitemap-0.xml
//   npm run indexnow -- --live            read https://realdecibelmeter.com/sitemap-0.xml
//   npm run indexnow -- --dry-run         list what would be sent, no network POST
//   npm run indexnow -- --url /tools/     submit one path or URL
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HOST = 'realdecibelmeter.com';
export const SITE = `https://${HOST}`;
export const INDEXNOW_KEY = 'c5de663415778c7932b2135e59239c20';
export const KEY_FILE = `${INDEXNOW_KEY}.txt`;
export const ENDPOINT = 'https://api.indexnow.org/indexnow';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const useLiveSitemap = args.includes('--live');
const singleIndex = args.indexOf('--url');
const singleArg = singleIndex >= 0 ? args[singleIndex + 1] : null;

/** @param {string} xml */
export function extractLocs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replaceAll('&amp;', '&'));
}

async function loadUrls() {
  if (singleArg) {
    const url = /^https?:\/\//i.test(singleArg)
      ? singleArg
      : `${SITE}${singleArg.startsWith('/') ? '' : '/'}${singleArg}`;
    return [url];
  }

  if (useLiveSitemap) {
    const response = await fetch(`${SITE}/sitemap-0.xml`, { headers: { 'user-agent': 'realdecibelmeter-indexnow/1.0' } });
    if (!response.ok) throw new Error(`Could not fetch live sitemap: HTTP ${response.status}`);
    return extractLocs(await response.text());
  }

  const sitemapPath = path.join(root, 'dist', 'sitemap-0.xml');
  if (!existsSync(sitemapPath)) {
    throw new Error('dist/sitemap-0.xml not found — run `npm run build` first (or pass --live / --url).');
  }
  const keyPath = path.join(root, 'dist', KEY_FILE);
  if (!existsSync(keyPath)) {
    throw new Error(`dist/${KEY_FILE} not found — build output is missing the IndexNow key file.`);
  }
  const builtKey = readFileSync(keyPath, 'utf8').trim();
  if (builtKey !== INDEXNOW_KEY) {
    throw new Error(`dist/${KEY_FILE} content does not match INDEXNOW_KEY.`);
  }
  return extractLocs(readFileSync(sitemapPath, 'utf8'));
}

async function main() {
  const urls = [...new Set(await loadUrls())];
  if (urls.length === 0) throw new Error('No URLs found to submit.');
  const toolUrls = urls.filter((u) => new URL(u).pathname.startsWith('/tools/'));

  console.log(`IndexNow: ${urls.length} URLs (${toolUrls.length} under /tools/) for ${HOST}`);
  if (dryRun) {
    console.log(urls.join('\n'));
    return;
  }

  const maxUrlsPerRequest = 10000;
  for (let i = 0; i < urls.length; i += maxUrlsPerRequest) {
    const urlList = urls.slice(i, i + maxUrlsPerRequest);
    const body = {
      host: HOST,
      key: INDEXNOW_KEY,
      keyLocation: `${SITE}/${KEY_FILE}`,
      urlList,
    };
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(body, null, 2),
    });
    const text = (await response.text()).trim();
    if (!response.ok) {
      throw new Error(`IndexNow rejected batch (${urlList.length} URLs): HTTP ${response.status} ${text}`);
    }
    console.log(`IndexNow accepted ${urlList.length} URLs: HTTP ${response.status}${text ? ` ${text}` : ''}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`IndexNow submission failed: ${error.message}`);
    process.exitCode = 1;
  });
}
