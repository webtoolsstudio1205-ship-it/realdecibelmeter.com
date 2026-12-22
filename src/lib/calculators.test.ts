import { describe, expect, it } from 'vitest';
import {
  addDecibels,
  allowableSeconds,
  amplitudeToDbfs,
  arithmeticMean,
  averageDecibels,
  combinedExposure,
  compareLevels,
  dbfsToAmplitude,
  dbmToMilliwatts,
  dbmToWatts,
  dbToDbm,
  decibelToPercentage,
  formatDurationSeconds,
  noiseDose,
  parseNumberList,
  relativeDbToDbfs,
  sineRmsDbfsFromPeakDbfs,
  splAtDistance,
  subtractBackgroundNoise,
} from './calculators.js';

describe('SPL calculator', () => {
  it('applies inverse-square attenuation and incoherent source gain', () => {
    const r = splAtDistance({ sourceLevelDb: 90, distanceM: 2, sourceCount: 1 });
    expect(r.attenuationDb).toBeCloseTo(6.0206, 4);
    expect(r.levelDb).toBeCloseTo(83.9794, 4);
    const two = splAtDistance({ sourceLevelDb: 90, distanceM: 2, sourceCount: 2 });
    expect(two.sourceGainDb).toBeCloseTo(3.0103, 4);
    expect(two.levelDb).toBeCloseTo(86.9897, 4);
  });

  it('rejects non-positive distances and source counts', () => {
    expect(() => splAtDistance({ sourceLevelDb: 90, distanceM: 0 })).toThrow();
    expect(() => splAtDistance({ sourceLevelDb: 90, distanceM: 2, sourceCount: 0 })).toThrow();
  });
});

describe('energy average and addition', () => {
  it('equal 40 and 60 dB average to 57.0329 dB', () => {
    expect(averageDecibels([40, 60])).toBeCloseTo(57.0329, 3);
    expect(arithmeticMean([40, 60])).toBe(50);
  });

  it('two equal sources add 3.01 dB', () => {
    expect(addDecibels([60, 60])).toBeCloseTo(63.0103, 3);
    expect(addDecibels([60, 66])).toBeCloseTo(66.9732, 3);
  });

  it('parses mixed separators and ignores invalid tokens', () => {
    expect(parseNumberList('60, 70\n80; nope 90')).toEqual([60, 70, 80, 90]);
  });
});

describe('difference and comparison', () => {
  it('computes ratio, louder source and equivalent source count', () => {
    const c = compareLevels(80, 70);
    expect(c.differenceDb).toBe(10);
    expect(c.energyRatio).toBeCloseTo(10, 9);
    expect(c.amplitudeRatio).toBeCloseTo(Math.sqrt(10), 9);
    expect(c.louder).toBe('A');
    expect(c.equivalentSources).toBeCloseTo(10, 9);
    expect(c.perceivedLoudnessFactor).toBeCloseTo(2, 9);
    expect(compareLevels(50, 50).louder).toBe('equal');
  });

  it('subtracts background noise only when total exceeds background', () => {
    expect(subtractBackgroundNoise(60, 60)).toBeNull();
    expect(subtractBackgroundNoise(60, 70)).toBeNull();
    expect(subtractBackgroundNoise(60, 50)).toBeCloseTo(59.5424, 3);
  });
});

describe('percentage mapping (non-physical)', () => {
  it('uses amplitude and power ratios relative to a 0 dB reference', () => {
    expect(decibelToPercentage(0, 'amplitude')).toBe(100);
    expect(decibelToPercentage(6.0206, 'amplitude')).toBeCloseTo(200, 2);
    expect(decibelToPercentage(3.0103, 'power')).toBeCloseTo(200, 2);
    expect(decibelToPercentage(10, 'power')).toBeCloseTo(1000, 6);
  });
});

describe('dB / dBm / dBFS', () => {
  it('converts dB relative to a reference dBm', () => {
    expect(dbToDbm(0, 30)).toBe(30); // 0 dBW = 30 dBm
    expect(dbToDbm(10, 0)).toBe(10); // 10 dB above 1 mW = 10 dBm
    expect(dbmToMilliwatts(30)).toBeCloseTo(1000, 6);
    expect(dbmToWatts(30)).toBeCloseTo(1, 9);
    expect(dbmToMilliwatts(0)).toBeCloseTo(1, 9);
  });

  it('converts amplitude to dBFS and back', () => {
    expect(amplitudeToDbfs(1)).toBeCloseTo(0, 9);
    expect(amplitudeToDbfs(0.5)).toBeCloseTo(-6.0206, 4);
    expect(dbfsToAmplitude(-6.0206)).toBeCloseTo(0.5, 4);
    expect(sineRmsDbfsFromPeakDbfs(0)).toBeCloseTo(-3.0103, 4);
    expect(relativeDbToDbfs(-6, 0)).toBe(-6);
    expect(relativeDbToDbfs(3, -12)).toBe(-9);
  });
});

describe('exposure and noise dose', () => {
  it('85 dBA / 8 h = 100% dose and 85 dBA TWA', () => {
    expect(allowableSeconds(85, 85, 3)).toBeCloseTo(8 * 3600, 6);
    const r = combinedExposure([{ levelDb: 85, durationSec: 8 * 3600 }]);
    expect(r.dosePct).toBeCloseTo(100, 6);
    expect(r.twaDb).toBeCloseTo(85, 6);
    expect(r.band).toBe('elevated');
  });

  it('3 dB exchange halves allowable time; 5 dB model uses 90 dBA criterion', () => {
    expect(allowableSeconds(88, 85, 3)).toBeCloseTo(4 * 3600, 6);
    expect(allowableSeconds(90, 90, 5)).toBeCloseTo(8 * 3600, 6);
    expect(allowableSeconds(95, 90, 5)).toBeCloseTo(4 * 3600, 6);
  });

  it('combines segments by summing dose and reports TWA', () => {
    const r = combinedExposure([
      { levelDb: 85, durationSec: 4 * 3600 },
      { levelDb: 88, durationSec: 2 * 3600 },
    ]);
    expect(r.dosePct).toBeCloseTo(100, 6);
    expect(r.twaDb).toBeCloseTo(85, 6);
    expect(r.durationSec).toBe(6 * 3600);
  });

  it('noise dose reports projected 8 h dose', () => {
    const d = noiseDose({ levelDb: 88, durationSec: 4 * 3600 });
    expect(d.dosePct).toBeCloseTo(100, 6);
    expect(d.projected8hDosePct).toBeCloseTo(200, 6);
    expect(d.twaDb).toBeCloseTo(85, 6);
    expect(d.band).toBe('elevated');
    const osha = noiseDose({ levelDb: 95, durationSec: 4 * 3600, criterionDb: 90, exchangeRateDb: 5 });
    expect(osha.dosePct).toBeCloseTo(100, 6);
    expect(osha.twaDb).toBeCloseTo(90, 6);
  });

  it('formats durations', () => {
    expect(formatDurationSeconds(45)).toBe('45 s');
    expect(formatDurationSeconds(90)).toBe('1 min 30 s');
    expect(formatDurationSeconds(3600)).toBe('1 h');
  });
});
