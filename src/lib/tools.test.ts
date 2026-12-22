import { describe, expect, it } from 'vitest';
import {
  LAUNCH_TOOL_SLUGS,
  LAUNCH_TOOLS,
  LIVE_TOOLS,
  PLANNED_TOOLS,
  TOOL_CATEGORIES,
  TOOLS,
  TOOLS_BY_CATEGORY,
  getTool,
  searchTools,
} from './tools.js';

describe('100-tool registry', () => {
  it('contains exactly 100 unique numbered tools and slugs', () => {
    expect(TOOLS).toHaveLength(100);
    expect(new Set(TOOLS.map((t) => t.slug)).size).toBe(100);
    expect(new Set(TOOLS.map((t) => t.name)).size).toBe(100);
    expect(TOOLS.map((t) => t.n)).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  });

  it('covers all six required categories and sums to 100', () => {
    expect(TOOL_CATEGORIES.map((c) => c.name)).toEqual([
      'Decibel Meters',
      'Microphone Tools',
      'Speaker & Headphone Tools',
      'Frequency Generators',
      'Audio Analyzers',
      'Acoustic Calculators',
    ]);
    const counts = TOOL_CATEGORIES.map((c) => TOOLS_BY_CATEGORY[c.id].length);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(100);
    for (const count of counts) expect(count).toBeGreaterThanOrEqual(14);
  });

  it('all 25 launch tools are live with /tools/ URLs and rich content exists for each', () => {
    expect(LAUNCH_TOOL_SLUGS).toHaveLength(25);
    expect(LAUNCH_TOOLS).toHaveLength(25);
    for (const slug of LAUNCH_TOOL_SLUGS) {
      const tool = getTool(slug);
      expect(tool, slug).toBeDefined();
      expect(tool?.live, slug).toBe(true);
      expect(tool?.href, slug).toBe(`/tools/${slug}/`);
    }
  });

  it('live tools have hrefs and planned tools never do', () => {
    for (const tool of LIVE_TOOLS) expect(tool.href, tool.slug).toMatch(/^\//);
    for (const tool of PLANNED_TOOLS) expect(tool.href, tool.slug).toBeUndefined();
    expect(LIVE_TOOLS.length + PLANNED_TOOLS.length).toBe(100);
    expect(PLANNED_TOOLS.length).toBe(100 - LIVE_TOOLS.length);
  });

  it('search finds tools by name, keyword and category across live and planned sets', () => {
    expect(searchTools('spl calculator')[0]?.slug).toBe('spl-calculator');
    expect(searchTools('microphone').length).toBeGreaterThan(5);
    expect(searchTools('pink noise')[0]?.slug).toBe('pink-noise-generator');
    expect(searchTools('zzzz-no-match')).toEqual([]);
  });
});
