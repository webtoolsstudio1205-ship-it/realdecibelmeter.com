/**
 * Pure acoustic calculators used by the browser toolkit.
 *
 * Every function is dependency-free and unit-tested in calculators.test.ts.
 * These are mathematical / screening helpers, not certified measurement
 * instruments. Physical assumptions (free field, incoherent sources, energy
 * averaging) are stated in the UI and tool documentation.
 */

export interface ExposureSegment {
  levelDb: number;
  durationSec: number;
}

export interface ExposureStandard {
  id: 'niosh-3' | 'occupational-5';
  label: string;
  criterionDb: number;
  exchangeRateDb: number;
}

export const EXPOSURE_STANDARDS: ExposureStandard[] = [
  { id: 'niosh-3', label: '85 dBA / 3 dB exchange (common hearing-conservation model)', criterionDb: 85, exchangeRateDb: 3 },
  { id: 'occupational-5', label: '90 dBA / 5 dB exchange (occupational screening model)', criterionDb: 90, exchangeRateDb: 5 },
];

export function clampNumber(value: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, value));
}

/** Parse a comma / newline / space separated list of finite numbers. */
export function parseNumberList(raw: string): number[] {
  return raw
    .split(/[\s,;]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n));
}

// ---------------------------------------------------------------------------
// SPL / inverse-square propagation
// ---------------------------------------------------------------------------

/**
 * Free-field level at a distance from a point source.
 * L(r) = L(r0) - 20 log10(r / r0) + 10 log10(sourceCount)
 * sourceCount models identical incoherent sources at the same distance.
 */
export function splAtDistance(opts: {
  sourceLevelDb: number;
  referenceDistanceM?: number;
  distanceM: number;
  sourceCount?: number;
}): { levelDb: number; attenuationDb: number; sourceGainDb: number } {
  const r0 = opts.referenceDistanceM ?? 1;
  const r = opts.distanceM;
  const n = opts.sourceCount ?? 1;
  if (!(r > 0) || !(r0 > 0)) throw new Error('Distances must be greater than zero.');
  if (!(n >= 1)) throw new Error('Source count must be at least 1.');
  const attenuationDb = 20 * Math.log10(r / r0);
  const sourceGainDb = n > 1 ? 10 * Math.log10(n) : 0;
  return {
    levelDb: opts.sourceLevelDb - attenuationDb + sourceGainDb,
    attenuationDb,
    sourceGainDb,
  };
}

// ---------------------------------------------------------------------------
// Energy averaging and addition
// ---------------------------------------------------------------------------

/** Energy (power) average of decibel levels: 10 log10(mean(10^(Li/10))). */
export function averageDecibels(levels: number[]): number {
  const valid = levels.filter((n) => Number.isFinite(n));
  if (valid.length === 0) return Number.NaN;
  const meanPower = valid.reduce((sum, level) => sum + Math.pow(10, level / 10), 0) / valid.length;
  return meanPower > 0 ? 10 * Math.log10(meanPower) : Number.NEGATIVE_INFINITY;
}

/** Arithmetic mean, shown only to contrast with the energy average. */
export function arithmeticMean(levels: number[]): number {
  const valid = levels.filter((n) => Number.isFinite(n));
  if (valid.length === 0) return Number.NaN;
  return valid.reduce((sum, n) => sum + n, 0) / valid.length;
}

/**
 * Add incoherent decibel levels: 10 log10(sum(10^(Li/10))).
 * Equal levels add ~3.01 dB for two sources.
 */
export function addDecibels(levels: number[]): number {
  const valid = levels.filter((n) => Number.isFinite(n));
  if (valid.length === 0) return Number.NaN;
  const totalPower = valid.reduce((sum, level) => sum + Math.pow(10, level / 10), 0);
  return totalPower > 0 ? 10 * Math.log10(totalPower) : Number.NEGATIVE_INFINITY;
}

// ---------------------------------------------------------------------------
// Level difference / comparison / background subtraction
// ---------------------------------------------------------------------------

export interface LevelComparison {
  differenceDb: number;
  energyRatio: number;
  amplitudeRatio: number;
  louder: 'A' | 'B' | 'equal';
  equivalentSources: number;
  perceivedLoudnessFactor: number;
}

export function compareLevels(levelA: number, levelB: number): LevelComparison {
  const differenceDb = levelA - levelB;
  const energyRatio = Math.pow(10, differenceDb / 10);
  const amplitudeRatio = Math.pow(10, differenceDb / 20);
  // Rule of thumb only: +10 dB is often described as roughly twice as loud.
  const perceivedLoudnessFactor = Math.pow(2, differenceDb / 10);
  return {
    differenceDb,
    energyRatio,
    amplitudeRatio,
    louder: Math.abs(differenceDb) < 1e-9 ? 'equal' : differenceDb > 0 ? 'A' : 'B',
    equivalentSources: energyRatio,
    perceivedLoudnessFactor,
  };
}

/**
 * Estimate a signal level when a background noise level is present.
 * L_signal = 10 log10(10^(L_total/10) - 10^(L_background/10)).
 * Returns null when the total is not at least the background.
 */
export function subtractBackgroundNoise(totalDb: number, backgroundDb: number): number | null {
  if (!Number.isFinite(totalDb) || !Number.isFinite(backgroundDb)) return null;
  const totalPower = Math.pow(10, totalDb / 10);
  const backgroundPower = Math.pow(10, backgroundDb / 10);
  const signalPower = totalPower - backgroundPower;
  if (!(signalPower > 0)) return null;
  return 10 * Math.log10(signalPower);
}

// ---------------------------------------------------------------------------
// Decibel to percentage (explicitly a mathematical ratio, not loudness)
// ---------------------------------------------------------------------------

export type PercentageMode = 'amplitude' | 'power';

/**
 * Convert a dB value to a linear percentage relative to a 0 dB reference.
 * amplitude: 10^(dB/20) * 100 (voltage / amplitude ratio)
 * power:     10^(dB/10) * 100 (energy / power ratio)
 *
 * This is NOT a percentage of perceived loudness and NOT a physical "percent
 * of sound". A 0 dB reference must always be stated.
 */
export function decibelToPercentage(db: number, mode: PercentageMode = 'amplitude'): number {
  const ratio = mode === 'power' ? Math.pow(10, db / 10) : Math.pow(10, db / 20);
  return ratio * 100;
}

// ---------------------------------------------------------------------------
// dB / dBm / dBW / dBFS
// ---------------------------------------------------------------------------

/** dB relative to a reference dBm: P(dBm) = dB + referenceDbm. */
export function dbToDbm(db: number, referenceDbm = 30): number {
  return db + referenceDbm;
}

export function dbmToMilliwatts(dbm: number): number {
  return Math.pow(10, dbm / 10);
}

export function dbmToWatts(dbm: number): number {
  return dbmToMilliwatts(dbm) / 1000;
}

/** dB relative to full scale for a linear amplitude ratio (0..1). */
export function amplitudeToDbfs(amplitude: number): number {
  if (!(amplitude > 0)) return Number.NEGATIVE_INFINITY;
  return 20 * Math.log10(amplitude);
}

export function dbfsToAmplitude(dbfs: number): number {
  return Math.pow(10, dbfs / 20);
}

/** A full-scale sine has RMS = 1/sqrt(2), i.e. -3.0103 dBFS RMS. */
export function sineRmsDbfsFromPeakDbfs(peakDbfs: number): number {
  return peakDbfs - 20 * Math.log10(Math.SQRT2);
}

/** dB change relative to a reference dBFS value. dBFS is already a dB scale. */
export function relativeDbToDbfs(changeDb: number, referenceDbfs = 0): number {
  return referenceDbfs + changeDb;
}

// ---------------------------------------------------------------------------
// Exposure / noise dose
// ---------------------------------------------------------------------------

/**
 * Allowable exposure duration in seconds for a steady level.
 * T_allow = 8 h * 2^((criterion - L) / exchangeRate)
 */
export function allowableSeconds(levelDb: number, criterionDb = 85, exchangeRateDb = 3): number {
  if (!Number.isFinite(levelDb) || !(exchangeRateDb > 0)) return Number.NaN;
  return 8 * 3600 * Math.pow(2, (criterionDb - levelDb) / exchangeRateDb);
}

export interface ExposureResult {
  dosePct: number;
  twaDb: number | null;
  allowableSec: number;
  durationSec: number;
  leqDb: number | null;
  band: 'low' | 'moderate' | 'elevated' | 'over';
}

/**
 * Combined dose over one or more segments using a chosen criterion level and
 * exchange rate. Each segment's dose is its time divided by the allowable
 * time at that level. TWA is the 8-hour-equivalent level:
 * TWA = criterion + exchangeRate * log2(dose / 100).
 */
export function combinedExposure(
  segments: ExposureSegment[],
  criterionDb = 85,
  exchangeRateDb = 3,
): ExposureResult {
  const valid = segments.filter(
    (s) => Number.isFinite(s.levelDb) && Number.isFinite(s.durationSec) && s.durationSec >= 0,
  );
  const totalDuration = valid.reduce((sum, s) => sum + s.durationSec, 0);
  if (valid.length === 0 || totalDuration <= 0) {
    return {
      dosePct: 0,
      twaDb: null,
      allowableSec: Number.NaN,
      durationSec: totalDuration,
      leqDb: null,
      band: 'low',
    };
  }
  let dosePct = 0;
  let energy = 0;
  for (const s of valid) {
    const allow = allowableSeconds(s.levelDb, criterionDb, exchangeRateDb);
    if (!(allow > 0) || !Number.isFinite(allow)) continue;
    dosePct += (s.durationSec / allow) * 100;
    energy += s.durationSec * Math.pow(10, s.levelDb / 10);
  }
  const leqDb = energy > 0 ? 10 * Math.log10(energy / totalDuration) : null;
  const twaDb = dosePct > 0
    ? criterionDb + exchangeRateDb * Math.log2(dosePct / 100)
    : null;
  // Allowable time shown for a single continuous exposure at the equivalent
  // level would be confusing; report the energy-average allowance instead.
  const allowableSec = leqDb != null && Number.isFinite(leqDb)
    ? allowableSeconds(leqDb, criterionDb, exchangeRateDb)
    : Number.NaN;
  return {
    dosePct,
    twaDb,
    allowableSec,
    durationSec: totalDuration,
    leqDb,
    band: exposureBand(dosePct),
  };
}

export function exposureBand(dosePct: number): ExposureResult['band'] {
  if (!Number.isFinite(dosePct) || dosePct < 50) return 'low';
  if (dosePct < 100) return 'moderate';
  if (dosePct < 200) return 'elevated';
  return 'over';
}

/** Single-block noise dose with projected 8-hour dose. */
export function noiseDose(opts: {
  levelDb: number;
  durationSec: number;
  criterionDb?: number;
  exchangeRateDb?: number;
}): ExposureResult & { projected8hDosePct: number } {
  const criterion = opts.criterionDb ?? 85;
  const exchange = opts.exchangeRateDb ?? 3;
  const res = combinedExposure(
    [{ levelDb: opts.levelDb, durationSec: opts.durationSec }],
    criterion,
    exchange,
  );
  const allow = allowableSeconds(opts.levelDb, criterion, exchange);
  const projected8hDosePct = Number.isFinite(allow) && allow > 0
    ? ((8 * 3600) / allow) * 100
    : Number.NaN;
  return { ...res, projected8hDosePct };
}

/** Format a duration in seconds for compact calculator output. */
export function formatDurationSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '--';
  if (seconds >= 86400) return `${(seconds / 86400).toFixed(1)} days`;
  if (seconds >= 3600) {
    const h = Math.floor(seconds / 3600);
    const m = Math.round((seconds % 3600) / 60);
    return m > 0 ? `${h} h ${m} min` : `${h} h`;
  }
  if (seconds >= 60) {
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    return s > 0 ? `${m} min ${s} s` : `${m} min`;
  }
  return `${Math.round(seconds)} s`;
}
