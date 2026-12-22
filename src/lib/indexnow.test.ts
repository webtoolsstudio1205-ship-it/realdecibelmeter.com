import { describe, expect, it } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

const root = process.cwd();
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');

const KEY = 'c5de663415778c7932b2135e59239c20';

describe('IndexNow setup', () => {
  it('publishes the key file at the site root with the exact key', () => {
    const keyFile = read(`public/${KEY}.txt`).trim();
    expect(keyFile).toBe(KEY);
    expect(KEY).toMatch(/^[a-f0-9]{32}$/);
  });

  it('ships a submission script wired to IndexNow with keyLocation and urlList', () => {
    const script = read('scripts/indexnow.mjs');
    expect(script).toContain('https://api.indexnow.org/indexnow');
    expect(script).toContain(KEY);
    expect(script).toContain('keyLocation');
    expect(script).toContain('urlList');
    expect(script).toContain('dist/sitemap-0.xml');
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.scripts.indexnow).toBe('node scripts/indexnow.mjs');
  });

  it('sitemap priority config includes the tools hub and every launch tool URL', () => {
    const cfg = read('astro.config.mjs');
    const slugs = [
      'online-decibel-meter', 'real-time-sound-level-meter', 'noise-level-meter',
      'microphone-decibel-meter', 'ambient-noise-meter', 'spl-calculator',
      'average-decibel-calculator', 'decibel-addition-calculator',
      'decibel-difference-calculator', 'decibel-to-percentage-converter',
      'db-to-dbm-converter', 'db-to-dbfs-converter', 'sound-exposure-calculator',
      'noise-dose-calculator', 'noise-level-comparison-tool',
      'sound-level-history-tracker', 'peak-sound-level-meter',
      'min-max-sound-level-meter', 'sound-level-graph-generator',
      'noise-monitoring-timer', 'online-microphone-tester',
      'microphone-volume-tester', 'microphone-sensitivity-tester',
      'microphone-frequency-response-analyzer', 'microphone-input-level-monitor',
    ];
    expect(cfg).toContain("'/tools/'");
    for (const slug of slugs) expect(cfg).toContain(`'/tools/${slug}/'`);
  });
});
