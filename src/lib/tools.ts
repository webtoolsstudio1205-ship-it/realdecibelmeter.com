/**
 * Central registry for the 100-tool browser audio toolkit.
 *
 * The first 25 tools are the fully implemented launch set at /tools/<slug>/.
 * Seven additional pre-existing working pages are also marked live. The
 * remaining tools are listed as planned so /tools and the header search cover
 * the complete roadmap without linking to missing URLs.
 */

export type ToolCategoryId =
  | 'decibel-meters'
  | 'microphone-tools'
  | 'speaker-headphone-tools'
  | 'frequency-generators'
  | 'audio-analyzers'
  | 'acoustic-calculators';

export interface ToolCategory {
  id: ToolCategoryId;
  name: string;
  blurb: string;
  href: string;
}

export interface Tool {
  n: number;
  slug: string;
  name: string;
  category: ToolCategoryId;
  summary: string;
  keywords: string[];
  live: boolean;
  /** Present only for live tools; never point a card at a missing route. */
  href?: string;
  /** True for the 25 launch tools built at /tools/<slug>/. */
  launch?: boolean;
  /** Existing standalone page preserved from the original site. */
  existing?: boolean;
  popular?: boolean;
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: 'decibel-meters',
    name: 'Decibel Meters',
    blurb: 'Live sound-level meters, peak and min/max tracking, ambient noise and monitoring timers.',
    href: '/tools/#decibel-meters',
  },
  {
    id: 'microphone-tools',
    name: 'Microphone Tools',
    blurb: 'Test, measure and diagnose microphones: input level, volume, sensitivity and frequency response.',
    href: '/tools/#microphone-tools',
  },
  {
    id: 'speaker-headphone-tools',
    name: 'Speaker & Headphone Tools',
    blurb: 'Channel checks, sweeps, polarity and stereo-balance tests for speakers and headphones.',
    href: '/tools/#speaker-headphone-tools',
  },
  {
    id: 'frequency-generators',
    name: 'Frequency Generators',
    blurb: 'Tones, sweeps and colored noise generators for testing audio equipment and hearing.',
    href: '/tools/#frequency-generators',
  },
  {
    id: 'audio-analyzers',
    name: 'Audio Analyzers',
    blurb: 'Spectrum, waveform and comparison tools that turn audio into clear visual evidence.',
    href: '/tools/#audio-analyzers',
  },
  {
    id: 'acoustic-calculators',
    name: 'Acoustic Calculators',
    blurb: 'SPL, decibel math, exposure, dBFS and practical calculators with transparent formulas.',
    href: '/tools/#acoustic-calculators',
  },
];

export const LAUNCH_TOOL_SLUGS = [
  'online-decibel-meter',
  'real-time-sound-level-meter',
  'noise-level-meter',
  'microphone-decibel-meter',
  'ambient-noise-meter',
  'spl-calculator',
  'average-decibel-calculator',
  'decibel-addition-calculator',
  'decibel-difference-calculator',
  'decibel-to-percentage-converter',
  'db-to-dbm-converter',
  'db-to-dbfs-converter',
  'sound-exposure-calculator',
  'noise-dose-calculator',
  'noise-level-comparison-tool',
  'sound-level-history-tracker',
  'peak-sound-level-meter',
  'min-max-sound-level-meter',
  'sound-level-graph-generator',
  'noise-monitoring-timer',
  'online-microphone-tester',
  'microphone-volume-tester',
  'microphone-sensitivity-tester',
  'microphone-frequency-response-analyzer',
  'microphone-input-level-monitor',
] as const;

export type LaunchToolSlug = (typeof LAUNCH_TOOL_SLUGS)[number];

const launch = (
  n: number,
  slug: LaunchToolSlug,
  name: string,
  category: ToolCategoryId,
  summary: string,
  keywords: string[],
  popular = false,
): Tool => ({
  n,
  slug,
  name,
  category,
  summary,
  keywords,
  live: true,
  launch: true,
  href: `/tools/${slug}/`,
  popular,
});

const existing = (
  n: number,
  slug: string,
  name: string,
  category: ToolCategoryId,
  href: string,
  summary: string,
  keywords: string[],
  popular = false,
): Tool => ({ n, slug, name, category, summary, keywords, live: true, existing: true, href, popular });

const planned = (
  n: number,
  slug: string,
  name: string,
  category: ToolCategoryId,
  summary: string,
  keywords: string[],
): Tool => ({ n, slug, name, category, summary, keywords, live: false });

export const TOOLS: Tool[] = [
  // --- Decibel Meters (1-18) ------------------------------------------------
  launch(1, 'online-decibel-meter', 'Online Decibel Meter', 'decibel-meters',
    'Live browser sound-level meter with A/C/Z weighting, estimated dBA, calibration and history.',
    ['decibel meter', 'sound level meter', 'dba', 'online'], true),
  launch(2, 'real-time-sound-level-meter', 'Real-Time Sound Level Meter', 'decibel-meters',
    'Fast-updating sound level display with animated meter, min/max/average and pause control.',
    ['real time', 'spl', 'live meter', 'sound level'], true),
  launch(3, 'noise-level-meter', 'Noise Level Meter', 'decibel-meters',
    'Measure environmental noise with a clear estimated dBA reading and rolling level graph.',
    ['noise meter', 'noise level', 'environmental noise', 'dba']),
  launch(4, 'microphone-decibel-meter', 'Microphone Decibel Meter', 'decibel-meters',
    'Turn your microphone into a metered sound-level estimator with raw dBFS diagnostics.',
    ['microphone', 'decibel', 'dbfs', 'sound meter']),
  launch(5, 'ambient-noise-meter', 'Ambient Noise Meter', 'decibel-meters',
    'Check room and background noise with current, average, minimum and maximum readings.',
    ['ambient noise', 'background noise', 'room noise', 'meter']),
  launch(6, 'sound-level-history-tracker', 'Sound Level History Tracker', 'decibel-meters',
    'Log timestamped sound level readings during a session and export the history as CSV.',
    ['history', 'tracker', 'sound log', 'csv']),
  launch(7, 'peak-sound-level-meter', 'Peak Sound Level Meter', 'decibel-meters',
    'Track instantaneous peak sound levels alongside a live current-level readout.',
    ['peak', 'sound level', 'max', 'meter']),
  launch(8, 'min-max-sound-level-meter', 'Min/Max Sound Level Meter', 'decibel-meters',
    'Watch minimum and maximum sound levels while an energy average accumulates.',
    ['min max', 'sound level', 'range', 'meter']),
  launch(9, 'sound-level-graph-generator', 'Sound Level Graph Generator', 'decibel-meters',
    'Generate a live rolling sound-level graph and download it as a PNG image.',
    ['graph', 'chart', 'sound level', 'png']),
  launch(10, 'noise-monitoring-timer', 'Noise Monitoring Timer', 'decibel-meters',
    'Run a timed noise monitoring session from 10 seconds up to 30 minutes and auto-stop.',
    ['timer', 'noise monitoring', 'timed', 'meter']),
  existing(11, 'background-noise-test', 'Background Noise Test', 'decibel-meters', '/background-noise-test/',
    'A focused background-noise workflow with calibration-aware results.',
    ['background noise', 'room test', 'noise']),
  existing(12, 'microphone-noise-floor-test', 'Microphone Noise Floor Test', 'decibel-meters', '/microphone-noise-floor-test/',
    'Run a focused 30-second raw dBFS microphone noise-floor diagnostic.',
    ['noise floor', 'microphone', 'dbfs', 'diagnostic']),
  planned(13, 'classroom-noise-meter', 'Classroom Noise Meter', 'decibel-meters',
    'A classroom-friendly noise monitor with large color bands for teachers.',
    ['classroom', 'noise meter', 'school']),
  planned(14, 'neighborhood-noise-logger', 'Neighborhood Noise Logger', 'decibel-meters',
    'Log intermittent neighborhood noise events with timestamps and levels.',
    ['neighborhood', 'noise logger', 'complaint']),
  planned(15, 'traffic-noise-meter', 'Traffic Noise Meter', 'decibel-meters',
    'Screen road and traffic noise levels over short measurement windows.',
    ['traffic', 'noise', 'road']),
  planned(16, 'construction-noise-meter', 'Construction Noise Meter', 'decibel-meters',
    'Track construction and power-tool noise with peaks and duration.',
    ['construction', 'noise', 'tools']),
  planned(17, 'long-term-noise-monitor', 'Long-Term Noise Monitor', 'decibel-meters',
    'A persistent multi-hour noise monitoring view with summary statistics.',
    ['long term', 'noise monitor', 'logging']),
  planned(18, 'sound-level-alarm', 'Sound Level Alarm', 'decibel-meters',
    'Trigger a visual and optional audible warning above a chosen sound threshold.',
    ['alarm', 'threshold', 'sound level']),

  // --- Microphone Tools (19-35) --------------------------------------------
  launch(19, 'online-microphone-tester', 'Online Microphone Tester', 'microphone-tools',
    'Check microphone permission, live waveform, input level and record a local test clip.',
    ['microphone test', 'mic tester', 'waveform', 'record'], true),
  launch(20, 'microphone-volume-tester', 'Microphone Volume Tester', 'microphone-tools',
    'See microphone input level in dBFS and percentage with peak hold and clip warning.',
    ['microphone volume', 'input level', 'dbfs', 'gain']),
  launch(21, 'microphone-sensitivity-tester', 'Microphone Sensitivity Tester', 'microphone-tools',
    'Estimate relative microphone sensitivity with a 1 kHz loopback test and manual mV/Pa math.',
    ['sensitivity', 'mv/pa', 'dbv/pa', 'microphone']),
  launch(22, 'microphone-frequency-response-analyzer', 'Microphone Frequency Response Analyzer', 'microphone-tools',
    'Visualize live microphone spectrum or run a sweep response test normalized at 1 kHz.',
    ['frequency response', 'spectrum', 'sweep', 'microphone'], true),
  launch(23, 'microphone-input-level-monitor', 'Microphone Input Level Monitor', 'microphone-tools',
    'Monitor raw microphone input level, peaks, clipping and a rolling level history.',
    ['input level', 'monitor', 'dbfs', 'clipping']),
  planned(24, 'microphone-gain-calculator', 'Microphone Gain Calculator', 'microphone-tools',
    'Work out gain staging between microphone output and preamp input.',
    ['gain', 'calculator', 'mic preamp']),
  planned(25, 'microphone-polar-pattern-simulator', 'Microphone Polar Pattern Simulator', 'microphone-tools',
    'Compare cardioid, omni, figure-8 and supercardioid pickup patterns.',
    ['polar pattern', 'cardioid', 'omni']),
  planned(26, 'microphone-impedance-calculator', 'Microphone Impedance Calculator', 'microphone-tools',
    'Check impedance bridging and loading between a microphone and preamp.',
    ['impedance', 'ohms', 'microphone']),
  planned(27, 'microphone-preamp-gain-calculator', 'Microphone Preamp Gain Calculator', 'microphone-tools',
    'Estimate the preamp gain needed to reach a target recording level.',
    ['preamp', 'gain', 'recording']),
  planned(28, 'microphone-self-noise-estimator', 'Microphone Self-Noise Estimator', 'microphone-tools',
    'Estimate microphone equivalent noise from a quiet-room measurement.',
    ['self noise', 'equivalent noise', 'microphone']),
  planned(29, 'microphone-distortion-tester', 'Microphone Distortion Tester', 'microphone-tools',
    'Screen for harmonic distortion using a controlled test tone.',
    ['distortion', 'thd', 'microphone']),
  planned(30, 'microphone-clipping-detector', 'Microphone Clipping Detector', 'microphone-tools',
    'Detect visible digital clipping and overload in a live microphone signal.',
    ['clipping', 'overload', 'microphone']),
  planned(31, 'microphone-calibration-assistant', 'Microphone Calibration Assistant', 'microphone-tools',
    'A guided workflow for matching a microphone to a trusted sound-level reference.',
    ['calibration', 'assistant', 'spl']),
  planned(32, 'stereo-microphone-balance-tester', 'Stereo Microphone Balance Tester', 'microphone-tools',
    'Compare left and right channels of a stereo microphone pair.',
    ['stereo', 'balance', 'microphone']),
  planned(33, 'microphone-wind-noise-test', 'Microphone Wind Noise Test', 'microphone-tools',
    'Inspect low-frequency rumble and wind handling on a microphone.',
    ['wind noise', 'rumble', 'microphone']),
  planned(34, 'microphone-distance-calculator', 'Microphone Distance Calculator', 'microphone-tools',
    'Estimate how distance changes level and proximity effect for a microphone.',
    ['distance', 'proximity', 'microphone']),
  planned(35, 'microphone-comparison-tool', 'Microphone Comparison Tool', 'microphone-tools',
    'Compare the measured response and noise of two microphones side by side.',
    ['compare', 'microphone', 'response']),

  // --- Speaker & Headphone Tools (36-51) -----------------------------------
  existing(36, 'speaker-test', 'Speaker Channel & Polarity Test', 'speaker-headphone-tools', '/speaker-test/',
    'Check left/right channels, polarity and rattles with a frequency sweep.',
    ['speaker test', 'channel', 'polarity', 'sweep'], true),
  planned(37, 'stereo-balance-test', 'Stereo Balance Test', 'speaker-headphone-tools',
    'Check whether left and right speakers or headphones are balanced.',
    ['stereo', 'balance', 'test']),
  planned(38, 'left-right-channel-checker', 'Left/Right Channel Checker', 'speaker-headphone-tools',
    'Identify left and right channels and confirm correct wiring.',
    ['left right', 'channel', 'speaker']),
  planned(39, 'speaker-phase-test', 'Speaker Phase Test', 'speaker-headphone-tools',
    'Check relative phase between two speakers with a test signal.',
    ['phase', 'speaker', 'polarity']),
  planned(40, 'headphone-channel-test', 'Headphone Channel Test', 'speaker-headphone-tools',
    'Confirm both headphone drivers work and are on the correct side.',
    ['headphone', 'channel', 'test']),
  planned(41, 'headphone-frequency-sweep', 'Headphone Frequency Sweep', 'speaker-headphone-tools',
    'Play a smooth sweep to check headphone drivers across the audible band.',
    ['headphone', 'sweep', 'frequency']),
  planned(42, 'speaker-frequency-sweep', 'Speaker Frequency Sweep', 'speaker-headphone-tools',
    'Run a speaker sweep to find resonance and rattle points.',
    ['speaker', 'sweep', 'rattle']),
  planned(43, 'subwoofer-test-tone', 'Subwoofer Test Tone', 'speaker-headphone-tools',
    'Play low-frequency test tones to check subwoofer output and room response.',
    ['subwoofer', 'bass', 'test tone']),
  planned(44, 'speaker-rattle-finder', 'Speaker Rattle Finder', 'speaker-headphone-tools',
    'Step through low frequencies to isolate cabinet or trim rattles.',
    ['rattle', 'speaker', 'diagnostic']),
  planned(45, 'speaker-level-matching-calculator', 'Speaker Level Matching Calculator', 'speaker-headphone-tools',
    'Calculate level differences and balance stereo speakers.',
    ['level matching', 'stereo', 'speaker']),
  planned(46, 'headphone-sound-leakage-test', 'Headphone Sound Leakage Test', 'speaker-headphone-tools',
    'Estimate how much sound leaks from headphones at a listening level.',
    ['leakage', 'headphone', 'test']),
  planned(47, 'speaker-impedance-calculator', 'Speaker Impedance Calculator', 'speaker-headphone-tools',
    'Combine speaker impedances and check amplifier load compatibility.',
    ['impedance', 'speaker', 'amplifier']),
  planned(48, 'amplifier-power-calculator', 'Amplifier Power Calculator', 'speaker-headphone-tools',
    'Estimate power delivered into a speaker load from voltage or current.',
    ['amplifier', 'power', 'watt']),
  planned(49, 'speaker-crossover-calculator', 'Speaker Crossover Calculator', 'speaker-headphone-tools',
    'Calculate first- and second-order crossover component values.',
    ['crossover', 'speaker', 'filter']),
  planned(50, 'room-mode-calculator', 'Room Mode Calculator', 'speaker-headphone-tools',
    'Estimate axial room resonances from room dimensions.',
    ['room mode', 'resonance', 'acoustics']),
  planned(51, 'listening-position-calculator', 'Listening Position Calculator', 'speaker-headphone-tools',
    'Find a practical stereo listening triangle from speaker spacing.',
    ['listening position', 'stereo', 'speaker']),

  // --- Frequency Generators (52-65) ----------------------------------------
  existing(52, 'tone-generator', 'Online Tone Generator', 'frequency-generators', '/tone-generator/',
    'Play sine, triangle, square and sawtooth tones from 20 Hz to 20 kHz with a safe volume cap.',
    ['tone generator', 'frequency generator', 'sine', 'sweep'], true),
  planned(53, 'sine-wave-generator', 'Sine Wave Generator', 'frequency-generators',
    'Play a pure sine tone at a chosen frequency and safe output level.',
    ['sine', 'tone', 'generator']),
  planned(54, 'square-wave-generator', 'Square Wave Generator', 'frequency-generators',
    'Generate a square wave for amplifier and speaker checks.',
    ['square wave', 'generator', 'tone']),
  planned(55, 'triangle-wave-generator', 'Triangle Wave Generator', 'frequency-generators',
    'Generate a triangle wave for audio tests.',
    ['triangle wave', 'generator', 'tone']),
  planned(56, 'sawtooth-wave-generator', 'Sawtooth Wave Generator', 'frequency-generators',
    'Generate a sawtooth wave for synth and speaker testing.',
    ['sawtooth', 'generator', 'tone']),
  planned(57, 'white-noise-generator', 'White Noise Generator', 'frequency-generators',
    'Play white noise with equal energy per hertz for audio testing.',
    ['white noise', 'generator', 'masking']),
  planned(58, 'pink-noise-generator', 'Pink Noise Generator', 'frequency-generators',
    'Play pink noise with equal energy per octave for room testing.',
    ['pink noise', 'generator', 'room']),
  planned(59, 'brown-noise-generator', 'Brown Noise Generator', 'frequency-generators',
    'Play deep brown noise with a low-frequency tilt.',
    ['brown noise', 'generator', 'low frequency']),
  planned(60, 'frequency-sweep-generator', 'Frequency Sweep Generator', 'frequency-generators',
    'Run linear or logarithmic sine sweeps across a chosen range.',
    ['sweep', 'generator', 'log sweep']),
  planned(61, 'binaural-beats-generator', 'Binaural Beats Generator', 'frequency-generators',
    'Generate two slightly different tones for stereo binaural listening.',
    ['binaural', 'beats', 'stereo']),
  planned(62, 'bass-test-tone-generator', 'Bass Test Tone Generator', 'frequency-generators',
    'Play low bass tones to test speakers, subwoofers and headphones.',
    ['bass', 'subwoofer', 'test tone']),
  planned(63, '432-hz-tone-generator', '432 Hz Tone Generator', 'frequency-generators',
    'Play a 432 Hz reference tone with adjustable fifth and octave.',
    ['432 hz', 'tuning', 'tone']),
  planned(64, '528-hz-tone-generator', '528 Hz Tone Generator', 'frequency-generators',
    'Play a 528 Hz reference tone at a safe level.',
    ['528 hz', 'tuning', 'tone']),
  planned(65, 'multi-tone-generator', 'Multi-Tone Generator', 'frequency-generators',
    'Mix several sine tones to test intermodulation and speaker response.',
    ['multi tone', 'generator', 'harmonics']),

  // --- Audio Analyzers (66-82) ---------------------------------------------
  launch(66, 'noise-level-comparison-tool', 'Noise Level Comparison Tool', 'audio-analyzers',
    'Compare two sound levels with clear energy, amplitude and approximate loudness ratios.',
    ['compare noise', 'decibel difference', 'louder', 'ratio'], true),
  existing(67, 'frequency-analyzer', 'Real-Time Frequency Analyzer', 'audio-analyzers', '/frequency-analyzer/',
    'Read the live spectrum and identify bass, mid and high-frequency content.',
    ['frequency analyzer', 'spectrum', 'fft', 'audio'], true),
  existing(68, 'hearing-age-test', 'Hearing Age Test', 'audio-analyzers', '/hearing-age-test/',
    'Find your highest audible pitch with a screening tone test.',
    ['hearing test', 'age', 'high frequency']),
  planned(69, 'octave-band-analyzer', 'Octave Band Analyzer', 'audio-analyzers',
    'Display audio energy in standard octave bands for acoustic screening.',
    ['octave band', 'analyzer', 'acoustics']),
  planned(70, 'third-octave-band-analyzer', '1/3 Octave Band Analyzer', 'audio-analyzers',
    'A finer one-third-octave spectrum view for room and noise analysis.',
    ['1/3 octave', 'spectrum', 'analyzer']),
  planned(71, 'thd-distortion-analyzer', 'THD Distortion Analyzer', 'audio-analyzers',
    'Estimate total harmonic distortion from a captured tone.',
    ['thd', 'distortion', 'analyzer']),
  planned(72, 'harmonic-analyzer', 'Harmonic Analyzer', 'audio-analyzers',
    'Identify harmonic peaks above a fundamental test tone.',
    ['harmonic', 'analyzer', 'distortion']),
  planned(73, 'audio-oscilloscope', 'Audio Oscilloscope', 'audio-analyzers',
    'View a live time-domain waveform from your microphone input.',
    ['oscilloscope', 'waveform', 'audio']),
  planned(74, 'waveform-visualizer', 'Waveform Visualizer', 'audio-analyzers',
    'A clean real-time waveform display for microphones and audio signals.',
    ['waveform', 'visualizer', 'audio']),
  planned(75, 'lissajous-stereo-analyzer', 'Lissajous Stereo Analyzer', 'audio-analyzers',
    'Compare left and right channels with a Lissajous phase display.',
    ['lissajous', 'stereo', 'phase']),
  planned(76, 'lufs-loudness-meter', 'Loudness Meter (LUFS)', 'audio-analyzers',
    'Measure integrated and short-term perceived loudness for audio playback.',
    ['lufs', 'loudness', 'meter']),
  planned(77, 'true-peak-meter', 'True Peak Meter', 'audio-analyzers',
    'Estimate inter-sample peaks and digital clipping headroom.',
    ['true peak', 'meter', 'clipping']),
  planned(78, 'crest-factor-analyzer', 'Crest Factor Analyzer', 'audio-analyzers',
    'Compare peak and RMS levels to understand signal dynamics.',
    ['crest factor', 'peak', 'rms']),
  planned(79, 'signal-to-noise-ratio-analyzer', 'Signal-to-Noise Ratio Analyzer', 'audio-analyzers',
    'Estimate signal-to-noise ratio between an active signal and background noise.',
    ['snr', 'signal to noise', 'analyzer']),
  planned(80, 'phase-analyzer', 'Phase Analyzer', 'audio-analyzers',
    'Inspect phase relationships between audio channels.',
    ['phase', 'analyzer', 'stereo']),
  planned(81, 'reverb-time-analyzer', 'Reverb Time Analyzer', 'audio-analyzers',
    'Estimate decay time from an impulse or clap recording.',
    ['reverb', 'rt60', 'decay']),
  planned(82, 'audio-clipping-analyzer', 'Audio Clipping Analyzer', 'audio-analyzers',
    'Detect clipped samples and overload in captured audio.',
    ['clipping', 'overload', 'analyzer']),

  // --- Acoustic Calculators (83-100) ---------------------------------------
  launch(83, 'spl-calculator', 'SPL Calculator', 'acoustic-calculators',
    'Estimate sound pressure level at a distance using inverse-square attenuation.',
    ['spl calculator', 'inverse square', 'distance', 'sound pressure'], true),
  launch(84, 'average-decibel-calculator', 'Average Decibel Calculator', 'acoustic-calculators',
    'Calculate the energy average of several decibel readings instead of a simple mean.',
    ['average decibel', 'leq', 'energy average', 'calculator']),
  launch(85, 'decibel-addition-calculator', 'Decibel Addition Calculator', 'acoustic-calculators',
    'Add multiple decibel levels using logarithmic energy addition.',
    ['decibel addition', 'add db', 'sum decibels', 'calculator']),
  launch(86, 'decibel-difference-calculator', 'Decibel Difference Calculator', 'acoustic-calculators',
    'Compare two levels and subtract background noise from a total reading.',
    ['decibel difference', 'db difference', 'background subtraction']),
  launch(87, 'decibel-to-percentage-converter', 'Decibel to Percentage Converter', 'acoustic-calculators',
    'Convert dB to amplitude or power percentages with a clear non-physical mapping note.',
    ['db to percent', 'decibel percentage', 'amplitude ratio', 'converter']),
  launch(88, 'db-to-dbm-converter', 'dB to dBm Converter', 'acoustic-calculators',
    'Convert dB relative to a reference level into dBm, milliwatts and watts.',
    ['db to dbm', 'dbm converter', 'dbw', 'power']),
  launch(89, 'db-to-dbfs-converter', 'dB to dBFS Converter', 'acoustic-calculators',
    'Convert dB changes, linear amplitude and dBFS with digital full-scale notes.',
    ['db to dbfs', 'dbfs converter', 'digital level', 'full scale']),
  launch(90, 'sound-exposure-calculator', 'Sound Exposure Calculator', 'acoustic-calculators',
    'Combine multiple exposure blocks into daily noise dose and 8-hour TWA.',
    ['sound exposure', 'noise dose', 'twa', 'hearing']),
  launch(91, 'noise-dose-calculator', 'Noise Dose Calculator', 'acoustic-calculators',
    'Calculate daily noise dose and projected 8-hour dose from a level and duration.',
    ['noise dose', 'dose percent', 'hearing conservation', 'calculator']),
  existing(92, 'noise-exposure-calculator', 'Noise Exposure Calculator', 'acoustic-calculators', '/noise-exposure-calculator/',
    'Daily noise dose from an average level and duration, using 3 dB exchange math.',
    ['noise exposure', 'dose', 'calculator']),
  planned(93, 'inverse-square-law-calculator', 'Inverse Square Law Calculator', 'acoustic-calculators',
    'Calculate level change when doubling or halving distance from a point source.',
    ['inverse square', 'distance', 'sound']),
  planned(94, 'wavelength-calculator', 'Wavelength Calculator', 'acoustic-calculators',
    'Calculate acoustic wavelength from frequency and the speed of sound.',
    ['wavelength', 'frequency', 'speed of sound']),
  planned(95, 'reverberation-time-calculator', 'Reverberation Time Calculator', 'acoustic-calculators',
    'Estimate RT60 from room volume and total absorption.',
    ['rt60', 'reverb', 'sabine']),
  planned(96, 'absorption-coefficient-calculator', 'Absorption Coefficient Calculator', 'acoustic-calculators',
    'Derive absorption coefficients from material area and reverberation measurements.',
    ['absorption', 'coefficient', 'acoustics']),
  planned(97, 'sound-transmission-loss-calculator', 'Sound Transmission Loss Calculator', 'acoustic-calculators',
    'Calculate transmission loss in dB from incident and transmitted levels.',
    ['transmission loss', 'soundproofing', 'db']),
  planned(98, 'stc-rating-calculator', 'STC Rating Calculator', 'acoustic-calculators',
    'Estimate a single-number sound transmission class from band measurements.',
    ['stc', 'rating', 'soundproofing']),
  planned(99, 'hearing-protection-nrr-calculator', 'Hearing Protection NRR Calculator', 'acoustic-calculators',
    'Estimate protected exposure level from hearing-protection attenuation ratings.',
    ['nrr', 'hearing protection', 'earplugs']),
  planned(100, 'acoustic-panel-coverage-calculator', 'Acoustic Panel Coverage Calculator', 'acoustic-calculators',
    'Estimate how much wall or ceiling absorption area a room needs.',
    ['acoustic panels', 'coverage', 'absorption']),
];

export const TOOLS_BY_CATEGORY: Record<ToolCategoryId, Tool[]> = TOOL_CATEGORIES.reduce(
  (acc, category) => {
    acc[category.id] = TOOLS.filter((tool) => tool.category === category.id);
    return acc;
  },
  {} as Record<ToolCategoryId, Tool[]>,
);

export const LIVE_TOOLS = TOOLS.filter((tool) => tool.live);
export const PLANNED_TOOLS = TOOLS.filter((tool) => !tool.live);
export const LAUNCH_TOOLS = TOOLS.filter((tool) => tool.launch);
export const POPULAR_TOOLS = TOOLS.filter((tool) => tool.popular && tool.live);

export function categoryById(id: ToolCategoryId): ToolCategory {
  return TOOL_CATEGORIES.find((c) => c.id === id) ?? TOOL_CATEGORIES[0] as ToolCategory;
}

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(id: ToolCategoryId): Tool[] {
  return TOOLS_BY_CATEGORY[id] ?? [];
}

/** Search across all 100 tools (live and planned). Case-insensitive. */
export function searchTools(query: string): Tool[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  return TOOLS.map((tool) => {
    const haystack = `${tool.name} ${tool.summary} ${tool.keywords.join(' ')} ${tool.category}`.toLowerCase();
    const score = terms.reduce((sum, term) => {
      if (tool.name.toLowerCase().startsWith(term)) return sum + 5;
      if (tool.name.toLowerCase().includes(term)) return sum + 4;
      if (tool.keywords.some((k) => k.includes(term))) return sum + 2;
      if (haystack.includes(term)) return sum + 1;
      return sum;
    }, 0);
    return { tool, score };
  })
    .filter((entry) => terms.every((term) => `${entry.tool.name} ${entry.tool.summary} ${entry.tool.keywords.join(' ')} ${entry.tool.category}`.toLowerCase().includes(term)))
    .sort((a, b) => b.score - a.score || Number(b.tool.live) - Number(a.tool.live) || a.tool.n - b.tool.n)
    .map((entry) => entry.tool);
}
