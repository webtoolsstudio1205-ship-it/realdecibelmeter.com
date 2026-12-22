import { describe, expect, it } from 'vitest';
import { LAUNCH_TOOL_SLUGS, getTool } from './tools.js';
import { TOOL_DETAILS, getToolDetail } from './tool-details.js';

const details = Object.values(TOOL_DETAILS);

describe('launch tool editorial details', () => {
  it('has one detail entry for every launch tool and no extras', () => {
    expect(Object.keys(TOOL_DETAILS).sort()).toEqual([...LAUNCH_TOOL_SLUGS].sort());
    expect(details).toHaveLength(25);
    for (const slug of LAUNCH_TOOL_SLUGS) {
      const detail = getToolDetail(slug);
      expect(detail, slug).toBeDefined();
      expect(detail?.slug, slug).toBe(slug);
    }
  });

  it('uses unique titles, descriptions, H1s, intros and short answers', () => {
    const unique = (values: string[]) => new Set(values.map((v) => v.trim().toLowerCase()));
    for (const key of ['metaTitle', 'metaDescription', 'h1', 'intro', 'shortAnswer', 'kicker'] as const) {
      expect(unique(details.map((d) => d[key])).size, key).toBe(details.length);
    }
  });

  it('keeps SEO titles and meta descriptions within useful lengths', () => {
    for (const detail of details) {
      expect(detail.metaTitle.length, `${detail.slug} title`).toBeGreaterThanOrEqual(35);
      expect(detail.metaTitle.length, `${detail.slug} title`).toBeLessThanOrEqual(80);
      expect(detail.metaDescription.length, `${detail.slug} description`).toBeGreaterThanOrEqual(120);
      expect(detail.metaDescription.length, `${detail.slug} description`).toBeLessThanOrEqual(170);
    }
  });

  it('never ships thin content: every tool has facts, steps, explanation, formulas, limits and FAQs', () => {
    for (const d of details) {
      expect(d.keyFacts.length, `${d.slug} keyFacts`).toBeGreaterThanOrEqual(3);
      expect(d.steps.length, `${d.slug} steps`).toBeGreaterThanOrEqual(3);
      expect(d.howItWorks.length, `${d.slug} howItWorks`).toBeGreaterThanOrEqual(2);
      expect(d.formulas.length, `${d.slug} formulas`).toBeGreaterThanOrEqual(1);
      expect(d.limitations.length, `${d.slug} limitations`).toBeGreaterThanOrEqual(2);
      expect(d.faq.length, `${d.slug} faq`).toBeGreaterThanOrEqual(3);
      expect(d.related.length, `${d.slug} related`).toBeGreaterThanOrEqual(3);
      for (const step of d.steps) {
        expect(step.name.trim().length, `${d.slug} step name`).toBeGreaterThan(2);
        expect(step.text.trim().length, `${d.slug} step text`).toBeGreaterThan(20);
      }
      for (const faq of d.faq) {
        expect(faq.q.trim().length, `${d.slug} faq q`).toBeGreaterThan(8);
        expect(faq.a.trim().length, `${d.slug} faq a`).toBeGreaterThan(30);
      }
    }
  });

  it('maps each tool to the UI kind and variant that the page renders', () => {
    for (const d of details) {
      if (d.ui === 'meter') expect(d.variant, d.slug).toBe(d.slug);
      if (d.ui === 'calculator') expect(d.variant, d.slug).toBe(d.slug);
    }
    expect(getToolDetail('online-microphone-tester')?.ui).toBe('mic-tester');
    expect(getToolDetail('microphone-volume-tester')?.ui).toBe('mic-level');
    expect(getToolDetail('microphone-input-level-monitor')?.ui).toBe('mic-level');
    expect(getToolDetail('microphone-sensitivity-tester')?.ui).toBe('mic-sensitivity');
    expect(getToolDetail('microphone-frequency-response-analyzer')?.ui).toBe('mic-response');
  });

  it('related entries either resolve to a live registry tool or a known guide page', () => {
    const guideSlugs = new Set([
      'microphone-noise-floor-test',
      'background-noise-test',
      'frequency-analyzer',
      'noise-exposure-calculator',
      'inverse-square-law-sound',
      'how-decibels-add-up',
      'db-vs-dba',
      'dbfs-vs-db-spl',
      'decibel-chart',
    ]);
    for (const d of details) {
      for (const rel of d.related) {
        const tool = getTool(rel);
        expect(Boolean(tool?.live) || guideSlugs.has(rel), `${d.slug} -> ${rel}`).toBe(true);
        expect(rel, `${d.slug} self-link`).not.toBe(d.slug);
      }
      expect(new Set(d.related).size, `${d.slug} duplicate related`).toBe(d.related.length);
    }
  });
});
