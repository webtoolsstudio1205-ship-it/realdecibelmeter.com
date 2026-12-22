/**
 * Editorial + UI metadata for the 25 launch tools at /tools/<slug>/.
 * Each entry carries unique SEO metadata, transparent formulas, limitations
 * and FAQ content. Every tool renders one H1 and one dedicated canonical URL.
 */

import type { LaunchToolSlug } from './tools.js';

export type RelatedToolSlug =
  | LaunchToolSlug
  | 'microphone-noise-floor-test'
  | 'background-noise-test'
  | 'frequency-analyzer'
  | 'noise-exposure-calculator'
  | 'inverse-square-law-sound'
  | 'how-decibels-add-up'
  | 'db-vs-dba'
  | 'dbfs-vs-db-spl'
  | 'decibel-chart';

export type ToolUiKind =
  | 'meter'
  | 'mic-tester'
  | 'mic-level'
  | 'mic-sensitivity'
  | 'mic-response'
  | 'calculator';

export interface ToolStep {
  name: string;
  text: string;
}

export interface ToolFormula {
  label: string;
  expression: string;
  note: string;
}

export interface ToolFaq {
  q: string;
  a: string;
}

export interface ToolHowItWorks {
  heading: string;
  body: string;
}

export interface ToolDetail {
  slug: LaunchToolSlug;
  ui: ToolUiKind;
  /** Variant passed to the UI component (meter/calculator slug or mode). */
  variant: string;
  kicker: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  shortAnswer: string;
  keyFacts: string[];
  steps: ToolStep[];
  howItWorks: ToolHowItWorks[];
  formulas: ToolFormula[];
  limitations: string[];
  faq: ToolFaq[];
  related: RelatedToolSlug[];
}

const TITLE_SUFFIX = ' | Real Decibel Meter';

const d = (input: Omit<ToolDetail, 'metaTitle'> & { title: string }): ToolDetail => {
  const { title, ...rest } = input;
  return { ...rest, metaTitle: `${title}${TITLE_SUFFIX}` };
};

export const TOOL_DETAILS: Record<LaunchToolSlug, ToolDetail> = {
  // -------------------------------------------------------------------------
  // Decibel meters (launch tools 1-10)
  // -------------------------------------------------------------------------
  'online-decibel-meter': d({
    slug: 'online-decibel-meter',
    ui: 'meter',
    variant: 'online-decibel-meter',
    kicker: 'Free browser sound level meter',
    h1: 'Online Decibel Meter',
    title: 'Free Online Decibel Meter with dBA Estimate',
    metaDescription:
      'Measure sound in your browser with a free online decibel meter. See estimated dBA, A/C/Z weighting, Fast/Slow response, history and optional calibration.',
    intro:
      'Turn your phone or laptop microphone into a live sound-level meter. This online decibel meter shows a clearly labelled estimated dBA reading immediately, with A/C/Z weighting, Fast or Slow response, a rolling graph, energy-average Leq and an optional reference calibration workflow.',
    shortAnswer:
      'Real Decibel Meter is a free browser decibel meter that converts microphone input into a live estimated dBA, dBC or dBZ reading. Without calibration it uses a nominal +100 dB bridge from dBFS and labels the value as an estimate; calibrating against a trusted meter applies a device-specific offset.',
    keyFacts: [
      'Audio is processed locally with the Web Audio API and is never uploaded or stored as a recording.',
      'Uncalibrated readings are nominal estimates derived from digital dBFS plus 100 dB, not instrument-grade SPL.',
      'Raw dBFS values remain available under Digital Diagnostics when you need the unadjusted digital level.',
    ],
    steps: [
      { name: 'Start the meter', text: 'Press Start measuring and allow microphone access when your browser asks.' },
      { name: 'Choose weighting and response', text: 'Use A-weighting for everyday noise comparisons, C or Z for bass or flat checks, and Fast or Slow ballistics.' },
      { name: 'Read the estimate and calibrate if needed', text: 'Treat the default reading as an estimate. For better agreement with a trusted meter, run the 30-second reference capture in the Calibration panel.' },
    ],
    howItWorks: [
      { heading: 'Digital capture', body: 'The microphone stream is captured in mono where the browser allows. Audio-processing toggles such as automatic gain control are requested off, and the signal stays inside the page.' },
      { heading: 'Weighted energy', body: 'Audio blocks are reduced to mean-square energy, filtered with the selected A, C or Z curve and smoothed by a 125 ms Fast or 1 s Slow time constant.' },
      { heading: 'Two transparent modes', body: 'Uncalibrated, the meter displays a nominal environmental estimate from the weighted dBFS value plus a fixed +100 dB offset. After a reference calibration, the stored device-specific offset replaces that default and is shown as a calibrated estimate.' },
    ],
    formulas: [
      { label: 'Level from mean-square energy', expression: 'L = 10 log10(ms)', note: 'Mean-square energy is computed from 128-sample audio blocks after weighting.' },
      { label: 'Nominal uncalibrated estimate', expression: 'L_est = L_dBFS + 100', note: 'A convenience bridge, not a calibration. It is always disclosed as an estimate.' },
      { label: 'Calibrated offset', expression: 'offset = L_reference - L_measured', note: 'Captured over 30 seconds against the reading of a trusted sound-level meter at the same position.' },
    ],
    limitations: [
      'Not a certified sound-level meter. Consumer microphones vary in sensitivity, frequency response and internal processing.',
      'The nominal +100 dB uncalibrated estimate can be several decibels away from environmental SPL and is intended for screening and relative comparison.',
      'Use a properly calibrated Type 1 or Type 2 meter for legal, workplace-compliance or hearing-safety decisions.',
    ],
    faq: [
      { q: 'Is this online decibel meter accurate without calibration?', a: 'It gives a useful screening estimate, but absolute accuracy is limited because every microphone has different gain. Uncalibrated readings use a nominal +100 dB offset from digital dBFS and are labelled as estimates. Calibrating against a trusted reference improves agreement for your specific device.' },
      { q: 'Does the meter upload or record my microphone audio?', a: 'No. Audio is processed locally in the browser with the Web Audio API. The meter displays levels and numeric summaries only; it does not send audio to a server and does not save recordings.' },
      { q: 'Why is the live number negative in Digital Diagnostics?', a: 'Those values are digital dBFS levels where 0 dBFS is the maximum the analog-to-digital converter can represent. Environmental sound levels are positive because they are referenced to 20 micropascals. The main display maps the digital level to a labelled estimate or a calibrated offset.' },
      { q: 'Which weighting should I choose?', a: 'Choose A-weighting (dBA) for everyday environmental and hearing-related comparisons. C-weighting keeps more low-frequency energy and is useful for bass-heavy sources or peak checks, while Z-weighting is flat across the audio band.' },
    ],
    related: ['real-time-sound-level-meter', 'noise-level-meter', 'spl-calculator', 'microphone-input-level-monitor'],
  }),

  'real-time-sound-level-meter': d({
    slug: 'real-time-sound-level-meter',
    ui: 'meter',
    variant: 'real-time-sound-level-meter',
    kicker: 'Fast-updating live meter',
    h1: 'Real-Time Sound Level Meter',
    title: 'Real-Time Sound Level Meter Online',
    metaDescription:
      'Watch a fast-updating real-time sound level meter in your browser with estimated dBA, Fast/Slow response, live graph and pause controls. No download.',
    intro:
      'Watch sound levels move in real time as you speak, close a door or quiet a room. This real-time sound level meter updates quickly with a large live readout, rolling graph, A/C/Z weighting and pause or resume controls for hands-free comparison.',
    shortAnswer:
      'This real-time sound level meter reads your microphone through the Web Audio API and updates the displayed estimated sound level several times per second. It shows a nominal or calibrated estimate, never raw digital dBFS as environmental dBA, and includes Fast and Slow response options.',
    keyFacts: [
      'Live updates use requestAnimationFrame for smooth numbers and graphs while the audio engine runs on 128-sample blocks.',
      'Pause freezes the session without losing your accumulated minimum, average or maximum.',
      'Estimated dBA is clearly separated from raw digital diagnostics.',
    ],
    steps: [
      { name: 'Press Start measuring', text: 'Allow microphone access. The meter moves from idle to live as soon as audio blocks arrive.' },
      { name: 'Pick Fast or Slow', text: 'Fast follows speech and short events; Slow smooths over one second so the number is easier to read.' },
      { name: 'Pause, resume or stop', text: 'Pause to hold the view, then resume or stop to release the microphone.' },
    ],
    howItWorks: [
      { heading: 'Continuous audio blocks', body: 'The microphone worklet posts weighted energy blocks continuously. The engine converts each block to decibels and applies the selected Fast or Slow exponential time constant.' },
      { heading: 'Animation without blocking audio', body: 'A requestAnimationFrame loop eases the displayed number and draws the meter bar, while statistics and graph points update only when the engine emits a new snapshot.' },
      { heading: 'Disclosed presentation', body: 'The large readout is an estimated dBA, dBC or dBZ value. A calibrated profile replaces the nominal offset when available; otherwise the estimate status remains visible.' },
    ],
    formulas: [
      { label: 'Exponential averaging', expression: 'ms_t = a * ms_(t-1) + (1 - a) * block_ms', note: 'The coefficient is derived from the 125 ms Fast or 1 s Slow time constant and the sample rate.' },
      { label: 'Sound level', expression: 'L = 10 log10(ms_t)', note: 'Shown as an estimated environmental unit after the nominal or calibrated mapping.' },
      { label: 'Update rate', expression: 'UI throttle = 80 ms', note: 'The meter is responsive without repainting every audio quantum.' },
    ],
    limitations: [
      'Fast response jumps quickly; use the energy average (Leq) for a representative level over a period.',
      'Real-time browser timers can be throttled in background tabs, so keep the page visible while measuring.',
      'The uncalibrated reading is a screening estimate and depends on microphone gain and placement.',
    ],
    faq: [
      { q: 'How often does the real-time meter update?', a: 'The audio engine processes 128-sample blocks, while the display and haptic-free visual meter are throttled to roughly 80 ms intervals and eased with requestAnimationFrame. That keeps the number readable without adding lag.' },
      { q: 'What is the difference between Fast and Slow response?', a: 'Fast uses a 125 ms time constant and tracks rapid changes such as speech or a door closing. Slow uses a 1 second time constant, producing a steadier reading that is easier to compare across rooms.' },
      { q: 'Can I pause a measurement?', a: 'Yes. Pause suspends the live meter and freezes the current session view. Resume continues the same session without clearing earlier statistics, and Stop releases the microphone.' },
    ],
    related: ['online-decibel-meter', 'peak-sound-level-meter', 'min-max-sound-level-meter', 'microphone-decibel-meter'],
  }),

  'noise-level-meter': d({
    slug: 'noise-level-meter',
    ui: 'meter',
    variant: 'noise-level-meter',
    kicker: 'Environmental noise screening',
    h1: 'Noise Level Meter',
    title: 'Online Noise Level Meter - Measure Noise in dBA',
    metaDescription:
      'Check environmental noise with an online noise level meter. See estimated dBA, rolling graph, average and peak readings, with calibration and accuracy notes.',
    intro:
      'Use this noise level meter to screen room noise, street sounds, appliances and office activity directly in your browser. It shows a clearly labelled estimated dBA, a rolling level graph and minimum, average and maximum readings so you can judge whether a space is steady or intermittent.',
    shortAnswer:
      'An online noise level meter estimates environmental noise from your microphone in A-weighted decibels. This tool shows a live estimated dBA value plus energy average, minimum, maximum and graph; calibrate against a reference meter before treating the reading as more than a screening estimate.',
    keyFacts: [
      'A-weighting de-emphasises low-frequency rumble the way human hearing does, making dBA the usual choice for noise complaints and room checks.',
      'Change weighting or response mid-session and the engine starts a fresh segment so unlike settings are never averaged together.',
      'Calibration profiles are stored only in your browser when storage is available, and can be reset at any time.',
    ],
    steps: [
      { name: 'Place the device steadily', text: 'Put the phone or laptop on a table with the microphone uncovered, away from vents and your hands.' },
      { name: 'Start and let it settle', text: 'Press Start, allow microphone access and wait a few seconds for the reading to stabilise.' },
      { name: 'Read the average, not just the spike', text: 'Use the energy average and graph over at least 30 seconds, and calibrate for device-specific agreement.' },
    ],
    howItWorks: [
      { heading: 'A-weighted noise capture', body: 'Microphone audio is filtered with the A-weighting curve and reduced to short-term energy blocks before Fast or Slow smoothing.' },
      { heading: 'Session statistics', body: 'The engine keeps the minimum, maximum, energy-average Leq and duration for the current configuration. Switching weighting or response starts a new segment with the same graph reset.' },
      { heading: 'Screening estimate vs calibrated', body: 'Uncalibrated values use the nominal +100 dB bridge and carry an estimate disclosure. A completed 30-second reference capture stores an offset for this microphone configuration.' },
    ],
    formulas: [
      { label: 'A-weighted level', expression: 'L_A = 10 log10(ms_A)', note: 'ms_A is mean-square energy after applying the A-weighting filter for the live sample rate.' },
      { label: 'Energy average', expression: 'Leq = 10 log10((1/T) * integral(ms(t) dt))', note: 'Loud moments contribute proportionally to their energy, not their count in a list.' },
      { label: 'Calibration offset', expression: 'L_cal = L_dBFS + (L_ref - L_measured)', note: 'The calibrated estimate still depends on measurement distance, microphone position and source steadiness.' },
    ],
    limitations: [
      'Noise-level complaints often require a calibrated instrument, a documented measurement position and a legally defined metric such as LAeq over a stated period.',
      'Phone and laptop microphones can apply their own compression or noise suppression; this tool requests those features off but cannot guarantee hardware behaviour.',
      'Low-frequency noise below roughly 100 Hz should be checked with C or Z weighting and a suitable calibrated meter.',
    ],
    faq: [
      { q: 'What is a normal noise level reading?', a: 'Quiet rooms commonly estimate in the 30-40 dBA range, normal conversation around 55-65 dBA, and busy traffic or appliances higher. Treat these as rough orientation bands because microphone calibration and distance strongly affect every reading.' },
      { q: 'Should I use dBA or dBC for noise?', a: 'Use dBA for general environmental noise because it reflects the ear\'s lower sensitivity to bass. Choose dBC when low-frequency rumble, machinery or bass energy is the concern, and remember that the two curves are not interchangeable.' },
      { q: 'Why does the value change when I switch weighting or response?', a: 'A, C and Z filters shape the spectrum differently, and Fast and Slow apply different averaging times. The meter starts a new segment when you change either setting so the statistics always describe one consistent method.' },
    ],
    related: ['ambient-noise-meter', 'online-decibel-meter', 'noise-monitoring-timer', 'sound-exposure-calculator'],
  }),

  'microphone-decibel-meter': d({
    slug: 'microphone-decibel-meter',
    ui: 'meter',
    variant: 'microphone-decibel-meter',
    kicker: 'Microphone level diagnostics',
    h1: 'Microphone Decibel Meter',
    title: 'Microphone Decibel Meter with Raw dBFS Diagnostics',
    metaDescription:
      'Turn your microphone into a decibel meter with estimated dBA plus clearly labelled raw dBFS diagnostics, input strength, clipping checks and calibration.',
    intro:
      'Inspect what your microphone is actually receiving. This microphone decibel meter combines an estimated environmental readout with a separate Digital Diagnostics panel showing raw dBFS current, peak, minimum and average levels so you can check signal health before trusting any dBA value.',
    shortAnswer:
      'This microphone decibel meter measures your microphone input locally and shows two things: a clearly labelled estimated dBA reading for everyday orientation, and raw digital dBFS diagnostics. Use dBFS to check clipping and input strength, and calibrate before treating the dBA estimate as environmental sound.',
    keyFacts: [
      'Raw dBFS values are negative because full scale is 0 dBFS; they are never labelled as environmental dBA.',
      'A peak reading near 0 dBFS indicates clipping, which distorts measurements; move the device further away or reduce input gain.',
      'The meter requests echo cancellation, noise suppression and automatic gain control off where the browser supports it.',
    ],
    steps: [
      { name: 'Start and inspect input', text: 'Press Start, allow microphone access and speak at a normal distance.' },
      { name: 'Watch the dBFS diagnostics', text: 'Open Digital Diagnostics to check current and peak dBFS. Aim for healthy headroom instead of clipping.' },
      { name: 'Calibrate for dBA', text: 'If you need environmental comparisons, run a 30-second reference capture against a trusted sound-level meter.' },
    ],
    howItWorks: [
      { heading: 'Mono capture with relaxed constraints', body: 'The meter asks for a mono stream with browser processing disabled. If a browser rejects those constraints, it falls back to device defaults and records which constraints were relaxed.' },
      { heading: 'Dual presentation', body: 'The public readout uses the standard estimate or calibrated mapping, while the diagnostics drawer reports the unmodified digital level from the weighted signal.' },
      { heading: 'Signal health checks', body: 'Clipping is flagged when sampled peaks approach full scale, and processing gaps are counted so interrupted audio is visible.' },
    ],
    formulas: [
      { label: 'Digital level', expression: 'L_dBFS = 20 log10(rms)', note: 'Full-scale amplitude is 1.0, so full-scale RMS is 0 dBFS and smaller signals are negative.' },
      { label: 'Estimated environmental level', expression: 'L_est = L_dBFS_weighted + 100', note: 'Weighted by A, C or Z before the nominal +100 dB mapping.' },
      { label: 'Input strength', expression: 'strength % = ((L_dBFS + 100) / 100) * 100', note: 'A visual aid mapped from -100..0 dBFS, not an environmental sound measurement.' },
    ],
    limitations: [
      'A clean, non-clipping microphone signal does not guarantee an accurate absolute SPL reading; microphone sensitivity and device gain remain unknown without calibration.',
      'Browser processing changes differ by operating system and hardware even when constraints request them off.',
      'Raw dBFS is a digital full-scale reference and cannot be converted to sound pressure level without a calibrated reference measurement.',
    ],
    faq: [
      { q: 'What dBFS level should I aim for?', a: 'For speech or environmental screening, keep peaks comfortably below 0 dBFS, roughly -12 to -3 dBFS, so occasional loud moments do not clip. If the peak sits at or near 0 dBFS, move back or lower the input level and restart the measurement.' },
      { q: 'Why is my dBFS reading negative?', a: 'dBFS means decibels relative to full scale. Zero is the largest value the digital input can represent, so ordinary signals are negative. A reading of -30 dBFS is well below full scale, not a negative sound level.' },
      { q: 'Can I convert this dBFS value to dBA?', a: 'Only with a calibration reference. The uncalibrated dBA number uses a fixed +100 dB bridge for orientation and is labelled as an estimate. A 30-second comparison against a trusted sound-level meter measures your specific microphone and setup so the offset becomes device-specific.' },
    ],
    related: ['microphone-input-level-monitor', 'microphone-volume-tester', 'online-decibel-meter', 'microphone-noise-floor-test'],
  }),

  'ambient-noise-meter': d({
    slug: 'ambient-noise-meter',
    ui: 'meter',
    variant: 'ambient-noise-meter',
    kicker: 'Room and background noise check',
    h1: 'Ambient Noise Meter',
    title: 'Ambient Noise Meter - Check Room Noise Online',
    metaDescription:
      'Measure ambient and background room noise in your browser with estimated dBA, minimum, average, maximum and a rolling graph. Calibration and limits explained.',
    intro:
      'Find out how quiet or noisy your surroundings really are. This ambient noise meter tracks room tone and background sound with estimated dBA, minimum, energy-average and maximum readings plus a rolling graph, so you can compare a bedroom, office or classroom over a defined period.',
    shortAnswer:
      'An ambient noise meter measures the steady background sound of a space rather than a single loud event. This browser tool shows estimated dBA plus minimum, energy average, maximum and a live graph; it is a screening estimate unless calibrated against a trusted reference meter.',
    keyFacts: [
      'Measure for at least 30 to 60 seconds to include cycling appliances, ventilation and occasional outside noise.',
      'The minimum reading helps identify the quiet floor of a room when steady sources switch off.',
      'Pause during setup, then leave the device untouched while the ambient sample accumulates.',
    ],
    steps: [
      { name: 'Set a stable position', text: 'Place the device on a table at roughly ear height with the microphone uncovered and avoid holding it.' },
      { name: 'Press Start and stay quiet', text: 'Allow microphone access and step away from the device for the measurement period.' },
      { name: 'Read the range and average', text: 'Use the minimum, average and maximum together with the graph to describe the room rather than one moment.' },
    ],
    howItWorks: [
      { heading: 'A-weighted background tracking', body: 'The A-weighting filter reduces low-frequency building rumble while preserving the speech and midrange content that dominates most room noise.' },
      { heading: 'Fast vs Slow and Leq', body: 'Fast or Slow smoothing controls the live number. The energy average integrates all accepted audio energy during the active session, excluding pauses.' },
      { heading: 'Estimate disclosure', body: 'The graph and statistics use the same nominal or calibrated mapping as the large readout. When no compatible calibration applies, every public value is labelled as an estimate.' },
    ],
    formulas: [
      { label: 'Energy average', expression: 'Leq = 10 log10(mean(10^(L_i / 10)))', note: 'Equal-duration intervals combine by energy, not by a simple arithmetic mean.' },
      { label: 'Estimate bridge', expression: 'L_est = L_dBFS_weighted + 100', note: 'Used only when no compatible calibration profile is active.' },
      { label: 'Range', expression: 'range = L_max - L_min', note: 'A small range indicates steady background noise; a large range reveals intermittent events.' },
    ],
    limitations: [
      'An ambient reading is only as representative as the measurement window and device placement. Wind, handling, vents and keyboards can dominate the result.',
      'Built-in microphone processing such as automatic gain control may lift quiet room tone on some devices.',
      'Uncalibrated values are relative screening estimates and should not be used for noise ordinances, workplace compliance or health decisions.',
    ],
    faq: [
      { q: 'What is a good ambient noise level for a bedroom or office?', a: 'Quiet bedrooms are often in the 30-40 dBA range and typical offices around 40-50 dBA, though these are orientation bands rather than guarantees. Compare readings from the same device and position, and use a calibrated meter if the exact number matters.' },
      { q: 'Why is my ambient reading higher than expected?', a: 'Nearby vents, computers, refrigerators, traffic through a window and even handling the device can raise the reading. Move the microphone away from airflow and place the device on a solid surface before taking a new sample.' },
      { q: 'How long should I measure ambient noise?', a: 'Run the meter for at least 30 to 60 seconds after it settles. Longer windows capture cycling appliances and intermittent outside noise, and the energy average plus graph show whether the room was steady or varied.' },
    ],
    related: ['noise-level-meter', 'background-noise-test', 'microphone-noise-floor-test', 'online-decibel-meter'],
  }),

  'sound-level-history-tracker': d({
    slug: 'sound-level-history-tracker',
    ui: 'meter',
    variant: 'sound-level-history-tracker',
    kicker: 'Timestamped sound level log',
    h1: 'Sound Level History Tracker',
    title: 'Sound Level History Tracker with CSV Export',
    metaDescription:
      'Log timestamped sound level readings during a browser measurement session, review the history table, and export your sound level log as a CSV file.',
    intro:
      'Keep a record of how loud a space was over time. The Sound Level History Tracker logs a timestamped reading once per second while the meter runs, shows the entries in a scrollable table and lets you export the complete log as a CSV file for your own records.',
    shortAnswer:
      'This sound level history tracker records one reading per second while your browser meter is running, including unit, calibration status and elapsed time. Review the table live and export the log as CSV; audio itself is never recorded or uploaded.',
    keyFacts: [
      'Every logged row carries a timestamp, elapsed time, reading, unit and mode (estimated or calibrated).',
      'CSV export is generated locally in your browser and downloaded directly to your device.',
      'History stays in page memory for this session only; clear the table or reload to remove it.',
    ],
    steps: [
      { name: 'Start the meter', text: 'Press Start measuring and allow microphone access. Logging begins automatically while the meter is running.' },
      { name: 'Watch entries accumulate', text: 'One row is added each second. Pause stops new rows; resume continues logging in the same table.' },
      { name: 'Export or clear', text: 'Choose Download CSV to save the log, or Clear log to start a fresh table for a new session.' },
    ],
    howItWorks: [
      { heading: 'One-second sampling', body: 'The tracker listens to engine snapshots and writes a row when at least one second of active measurement has elapsed since the previous row.' },
      { heading: 'Presentation-consistent values', body: 'Rows use the same public estimated or calibrated reading shown on the main display, together with the active unit, so exported values always match what you saw.' },
      { heading: 'Safe CSV generation', body: 'CSV cells are escaped and spreadsheet-formula prefixes are neutralised before a local Blob download is created.' },
    ],
    formulas: [
      { label: 'Sample interval', expression: 'row when duration_active - last_logged >= 1 s', note: 'Paused time does not add rows or count toward the active duration.' },
      { label: 'Energy average', expression: 'Leq = 10 log10(mean(10^(L_i / 10)))', note: 'Displayed live beside the history and useful for summarising the logged period.' },
      { label: 'Calibration mapping', expression: 'L_public = L_dBFS + offset', note: 'Offset is +100 dB by default for the disclosed estimate, or the calibrated profile offset when active.' },
    ],
    limitations: [
      'Rows are sampled snapshots, not a full-resolution acoustic recording; very short impulses between samples may be missed by the log.',
      'Clearing the table or closing the page discards the in-memory log, so export first if you need a permanent copy.',
      'Logged estimates carry the same microphone and calibration limitations as the live meter.',
    ],
    faq: [
      { q: 'How often is a reading added to the history?', a: 'The tracker writes one row per second of active measurement after the meter is running. Pausing does not add rows, and resuming continues with the same one-second cadence.' },
      { q: 'What columns does the CSV export contain?', a: 'Each row includes the timestamp, elapsed active seconds, reading, unit and mode, followed by a short session header with the weighting, response and calibration state so the export is self-describing.' },
      { q: 'Is my history saved between visits?', a: 'No. The log exists only in this browser tab for the current session. It is discarded on reload, and nothing is uploaded. Use Download CSV if you want to keep the readings.' },
    ],
    related: ['sound-level-graph-generator', 'noise-monitoring-timer', 'online-decibel-meter', 'peak-sound-level-meter'],
  }),

  'peak-sound-level-meter': d({
    slug: 'peak-sound-level-meter',
    ui: 'meter',
    variant: 'peak-sound-level-meter',
    kicker: 'Catch short loud events',
    h1: 'Peak Sound Level Meter',
    title: 'Peak Sound Level Meter - Track Peak Sound Online',
    metaDescription:
      'Track short loud events with a peak sound level meter in your browser. See a live estimate, session peak hold, raw digital peak in diagnostics and reset peak hold.',
    intro:
      'Some sounds matter because of one loud moment, not the average. This peak sound level meter keeps a live estimated reading and tracks the highest reading reached during the session, with a resettable peak hold and raw digital peak visible in the diagnostics panel.',
    shortAnswer:
      'A peak sound level meter records the highest level reached during a measurement, catching brief events such as a door slam, bark or impact. This browser version tracks a session peak hold from the live estimate and shows raw digital peak in dBFS diagnostics, clearly labelled as an estimate unless calibrated.',
    keyFacts: [
      'Peak hold keeps the highest public reading seen since the start of the session or the last reset.',
      'Raw sample peak in dBFS is tracked separately in Digital Diagnostics so clipping can be spotted.',
      'Energy average (Leq) is shown next to the peak so one event does not define the whole period.',
    ],
    steps: [
      { name: 'Start measuring', text: 'Press Start measuring and allow microphone access before the loud event occurs.' },
      { name: 'Trigger or wait for the event', text: 'Keep the device still. The peak hold updates automatically whenever a higher estimated level appears.' },
      { name: 'Review and reset', text: 'Read the peak hold against the average, check diagnostics for clipping, and press Reset peak hold before testing the next event.' },
    ],
    howItWorks: [
      { heading: 'Peak hold tracking', body: 'Each engine snapshot produces a public estimated or calibrated reading. If it exceeds the stored hold value, the hold updates immediately.' },
      { heading: 'Digital sample peak', body: 'Inside the audio worklet, the absolute sample peak for every block updates a separate dBFS peak value. This catches clipping even when a smoothed level looks moderate.' },
      { heading: 'Independent reset', body: 'Reset peak hold clears only this page\'s hold value while the measurement continues. Stopping and starting a new session also resets the hold.' },
    ],
    formulas: [
      { label: 'Peak hold', expression: 'P_hold = max(P_hold, L_public(t))', note: 'Tracked from the displayed public estimate or calibrated reading.' },
      { label: 'Digital peak', expression: 'peak_dBFS = 20 log10(max(|x[n]|))', note: 'Computed per block from the weighted digital samples.' },
      { label: 'Crest relationship', expression: 'crest = peak - RMS', note: 'A large peak relative to the average signals a short transient event.' },
    ],
    limitations: [
      'A browser meter cannot guarantee true acoustic impulse capture; sample timing, smoothing and the microphone hardware limit how short an event can be resolved.',
      'Fast response shows more transient detail than Slow, but neither replaces a dedicated sound-level meter with a verified peak detector for occupational noise assessment.',
      'Peak hold is an estimate unless a compatible calibration profile is active.',
    ],
    faq: [
      { q: 'What is the difference between peak hold and maximum?', a: 'Peak hold and maximum are closely related here: the hold is the highest public reading since the start or last reset. The maximum statistic covers the engine session, so resetting peak hold lets you isolate a later event without stopping the meter.' },
      { q: 'Can this measure impulse noise accurately?', a: 'It can screen loud events and reveal clipping, but consumer microphones and browsers are not verified impulse sound-level meters. For occupational or legal impulse-noise assessment, use a calibrated instrument with the required peak and time-weighting specification.' },
      { q: 'Why is the digital peak shown in dBFS instead of dBA?', a: 'Digital peak is calculated before environmental mapping and is inherently a full-scale digital value. Keeping it in dBFS avoids presenting an uncalibrated sample peak as if it were an environmental sound level.' },
    ],
    related: ['min-max-sound-level-meter', 'online-decibel-meter', 'microphone-input-level-monitor', 'sound-level-graph-generator'],
  }),

  'min-max-sound-level-meter': d({
    slug: 'min-max-sound-level-meter',
    ui: 'meter',
    variant: 'min-max-sound-level-meter',
    kicker: 'Range and energy average',
    h1: 'Min/Max Sound Level Meter',
    title: 'Min/Max Sound Level Meter - Track Level Range',
    metaDescription:
      'Watch minimum, maximum, current and energy-average sound levels during a browser measurement. See the range of a room or event clearly with a live graph.',
    intro:
      'See the full picture of a changing soundscape. This min/max sound level meter reports the quietest and loudest readings alongside the energy-average Leq and a live graph, making it easy to tell a steady room from one with intermittent peaks.',
    shortAnswer:
      'A min/max sound level meter tracks the lowest and highest readings during a measurement window while also showing current and energy-average levels. This browser tool uses labelled estimates unless calibrated and is suited to comparing room tone, appliance noise and intermittent events.',
    keyFacts: [
      'Minimum, maximum and energy average come from the engine session and never mix segments after a settings change.',
      'Pausing keeps the accumulated values intact; changing weighting or response starts a new segment.',
      'A wide min-max range points to intermittent events; a narrow range indicates steady sound.',
    ],
    steps: [
      { name: 'Start measuring', text: 'Allow microphone access and place the device on a stable surface for the whole measurement window.' },
      { name: 'Let the session run', text: 'Wait through at least one full cycle of any intermittent source, such as a fridge compressor or ventilation fan.' },
      { name: 'Compare min, average and max', text: 'Use the spread to describe the soundscape, and stop or reset before measuring a different position.' },
    ],
    howItWorks: [
      { heading: 'Running extremes', body: 'Every valid weighted block updates the session minimum and maximum in the audio engine, independent of Fast or Slow display smoothing.' },
      { heading: 'Energy integration', body: 'The same blocks accumulate total energy and duration for the Leq average, so loud events carry proportional weight.' },
      { heading: 'Segment integrity', body: 'Changing A/C/Z weighting or Fast/Slow response begins a new session segment, preventing minima from one configuration being compared with maxima from another.' },
    ],
    formulas: [
      { label: 'Minimum and maximum', expression: 'L_min = min(L_i), L_max = max(L_i)', note: 'Tracked over valid blocks in the active session.' },
      { label: 'Range', expression: 'range = L_max - L_min', note: 'Reported in the same unit as the public display.' },
      { label: 'Energy average', expression: 'Leq = 10 log10(sum(ms_i * n_i) / sum(n_i))', note: 'Uses energy weighting by sample count rather than a simple average of decibel values.' },
    ],
    limitations: [
      'Minimum and maximum describe only the measured window; a longer window may reveal quieter lulls or louder events.',
      'Uncalibrated values are estimates, and the range between minimum and maximum is more robust to unknown gain than the absolute reading because a constant offset cancels in the difference.',
      'Very short transients may be smoothed by the selected Fast or Slow response.',
    ],
    faq: [
      { q: 'What does a large difference between minimum and maximum mean?', a: 'A large spread means the sound changed substantially during the session, for example a quiet room interrupted by a door slam or a cycling appliance. Compare the average and graph to see whether the loud moment was brief or sustained.' },
      { q: 'Why did my min and max reset when I changed weighting?', a: 'A, C and Z weighting produce different numerical levels, so combining results from two weightings in one minimum or maximum would be misleading. The meter starts a fresh segment whenever the configuration changes.' },
      { q: 'Is minimum and maximum useful without calibration?', a: 'Yes for relative comparisons. An unknown calibration offset shifts both extremes by the same amount, so the range and changes over time remain meaningful even when the absolute estimate is uncertain.' },
    ],
    related: ['peak-sound-level-meter', 'ambient-noise-meter', 'online-decibel-meter', 'sound-level-history-tracker'],
  }),

  'sound-level-graph-generator': d({
    slug: 'sound-level-graph-generator',
    ui: 'meter',
    variant: 'sound-level-graph-generator',
    kicker: 'Rolling chart and PNG download',
    h1: 'Sound Level Graph Generator',
    title: 'Sound Level Graph Generator - Download Live Chart',
    metaDescription:
      'Generate a live rolling sound level graph in your browser and download the chart as a PNG image. Includes estimated dBA, calibrated mode and level statistics.',
    intro:
      'Turn a live measurement into a clean visual chart. The Sound Level Graph Generator plots a rolling window of estimated or calibrated levels, shows the scale and unit, and lets you download the current graph as a high-resolution PNG image for notes, reports or classroom evidence.',
    shortAnswer:
      'This sound level graph generator plots up to 240 recent readings on a 20-120 dBA-style scale and updates continuously while your microphone is active. Press Download PNG to save the current chart locally; the graph is an estimate unless a calibration profile is active.',
    keyFacts: [
      'The rolling graph holds 240 points, covering several minutes depending on update rate and the audio engine.',
      'Downloaded PNG images are rendered in your browser at device pixel ratio for crisp text and lines.',
      'The y-axis is fixed from 20 to 120 in the displayed environmental unit so charts are comparable.',
    ],
    steps: [
      { name: 'Start the graph', text: 'Press Start measuring and allow microphone access. The chart begins drawing valid points automatically.' },
      { name: 'Run for a representative period', text: 'Let the session cover the sound event or room condition you want to show, watching the average and range.' },
      { name: 'Download the PNG', text: 'Press Download PNG to save the current chart image with its scale, unit and session summary.' },
    ],
    howItWorks: [
      { heading: 'Ring-buffer history', body: 'The engine keeps a fixed 240-point ring buffer of weighted digital levels. The canvas maps each point through the same public estimate or calibration offset as the main readout.' },
      { heading: 'Canvas rendering', body: 'A requestAnimationFrame loop redraws the graph on a crisp device-pixel-ratio canvas with horizontal grid lines, time markers and a filled line trace.' },
      { heading: 'PNG export', body: 'Download PNG creates a fresh canvas with a dark background, title, scale, trace and footer, converts it to a Blob and saves it with a dated filename.' },
    ],
    formulas: [
      { label: 'Graph mapping', expression: 'y(L) = height * (1 - (L - 20) / 100)', note: 'L is the public estimated or calibrated reading in the selected unit.' },
      { label: 'Rolling window', expression: 'window = last 240 values', note: 'Older points fall out of the ring buffer as new ones arrive.' },
      { label: 'Nominal estimate', expression: 'L_est = L_dBFS + 100', note: 'Replaced by raw dBFS plus the stored offset when a compatible calibration is active.' },
    ],
    limitations: [
      'A chart of estimates is not a calibrated acoustic record; the image includes the estimated/calibrated status and unit so context is not lost.',
      'The rolling window only shows recent history, not the entire session. Export CSV with the history tracker if you need every sample.',
      'Background tab throttling and device sleep can leave gaps in the plotted trace.',
    ],
    faq: [
      { q: 'What format is the downloaded graph?', a: 'The download is a PNG image rendered locally in your browser. It includes the chart area, axis labels, current unit and a footer noting whether the trace is a nominal estimate or a calibrated estimate.' },
      { q: 'How many readings does the graph show?', a: 'The rolling graph holds up to 240 points. That covers a few minutes of recent history and keeps the chart readable without storing unbounded data in memory.' },
      { q: 'Does the PNG include raw dBFS?', a: 'The exported graph uses the same estimated or calibrated environmental unit shown on screen, not raw dBFS. Raw digital diagnostics remain visible in the live tool for signal-level troubleshooting.' },
    ],
    related: ['sound-level-history-tracker', 'online-decibel-meter', 'noise-monitoring-timer', 'min-max-sound-level-meter'],
  }),

  'noise-monitoring-timer': d({
    slug: 'noise-monitoring-timer',
    ui: 'meter',
    variant: 'noise-monitoring-timer',
    kicker: 'Timed measurement with auto-stop',
    h1: 'Noise Monitoring Timer',
    title: 'Noise Monitoring Timer - Timed Sound Measurement',
    metaDescription:
      'Run a timed noise measurement in your browser from 10 seconds to 30 minutes. The noise monitoring timer auto-stops, shows progress and reports estimated dBA.',
    intro:
      'Take the guesswork out of how long to measure. The Noise Monitoring Timer runs a timed noise session from 10 seconds up to 30 minutes, shows a live countdown and progress bar, and stops automatically when the selected window is complete so your sample length is consistent every time.',
    shortAnswer:
      'A noise monitoring timer runs the sound-level meter for a fixed duration and stops automatically. Choose 10 seconds to 30 minutes, start the meter, and read the resulting estimated dBA statistics; pause time does not count toward the timer.',
    keyFacts: [
      'Preset durations cover quick 10 or 30 second checks, 1, 5, 15 and 30 minute room or outdoor samples.',
      'The countdown is driven by active measurement duration, so pausing freezes both the timer and the average.',
      'The microphone is released automatically when the timer completes.',
    ],
    steps: [
      { name: 'Pick a duration', text: 'Choose a preset from 10 seconds to 30 minutes that covers the sound variation you want to capture.' },
      { name: 'Start and leave it running', text: 'Press Start timer and place the device steadily. The progress bar tracks active measurement time.' },
      { name: 'Read the summary at auto-stop', text: 'When the timer finishes, the meter stops itself and the completed status confirms the active duration.' },
    ],
    howItWorks: [
      { heading: 'Active-duration countdown', body: 'The timer compares the selected window with the engine\'s active duration statistic, which excludes paused time and starts once valid audio is processed.' },
      { heading: 'Automatic release', body: 'When active duration reaches the target, the script calls the engine stop routine so the microphone stream and audio context are released.' },
      { heading: 'Consistent samples', body: 'Using the same preset duration and device position makes comparisons between rooms or times of day much more repeatable.' },
    ],
    formulas: [
      { label: 'Remaining time', expression: 'remaining = max(0, target - duration_active)', note: 'Active duration comes from the engine session accumulator.' },
      { label: 'Progress', expression: 'progress = min(1, duration_active / target)', note: 'Shown as a percentage and progress bar.' },
      { label: 'Energy average', expression: 'Leq = 10 log10((1/T) * integral(ms dt))', note: 'Computed over the timed window and shown as an estimate or calibrated value.' },
    ],
    limitations: [
      'A short window may miss intermittent sources; choose 5 to 30 minutes when the sound varies over time.',
      'The timer counts active engine duration, so very early samples before the first valid audio block do not count.',
      'Timer accuracy depends on browser scheduling and screen sleep behaviour; keep the tab visible and the device awake for long sessions.',
    ],
    faq: [
      { q: 'What durations can I choose?', a: 'The presets are 10 seconds, 30 seconds, 1 minute, 5 minutes, 15 minutes and 30 minutes. Short windows suit spot checks, while 15 or 30 minute windows better capture cycling equipment, traffic or classroom activity.' },
      { q: 'Does pausing stop the countdown?', a: 'Yes. The timer uses active measurement duration rather than wall-clock time, so pausing freezes the countdown and resuming continues from the same point.' },
      { q: 'What happens when the timer ends?', a: 'The meter stops automatically, releasing the microphone, and the status changes to show that the timed session completed. The final current, minimum, average, maximum and duration remain visible for review.' },
    ],
    related: ['noise-level-meter', 'ambient-noise-meter', 'sound-level-history-tracker', 'sound-exposure-calculator'],
  }),

  // -------------------------------------------------------------------------
  // Microphone tools (launch tools 19-23)
  // -------------------------------------------------------------------------
  'online-microphone-tester': d({
    slug: 'online-microphone-tester',
    ui: 'mic-tester',
    variant: 'online-microphone-tester',
    kicker: 'Permission, waveform, recording and playback',
    h1: 'Online Microphone Tester',
    title: 'Online Microphone Tester - Check Mic & Record',
    metaDescription:
      'Test your microphone online: check permission, view a live waveform and input level, and record a short local clip for playback. No upload, no install.',
    intro:
      'Check whether your microphone works before a call, class or recording session. The Online Microphone Tester shows permission status, device name, a live waveform and input level, and can record a short local test clip that plays back directly in your browser without uploading anything.',
    shortAnswer:
      'An online microphone tester checks that your browser can access an input device, visualises the live waveform and level, and lets you record a short clip for local playback. This tester processes and stores the test clip only in page memory and releases the microphone when you stop.',
    keyFacts: [
      'Works with built-in, USB, Bluetooth and headset microphones that the browser exposes as audio inputs.',
      'The test clip is recorded in memory with MediaRecorder and is never sent to a server.',
      'Stop releases the microphone and pagehide cleanup releases it if you navigate away.',
    ],
    steps: [
      { name: 'Press Start mic test', text: 'Allow microphone permission when prompted. The device name, permission state and live waveform appear.' },
      { name: 'Speak or tap near the mic', text: 'Watch the waveform and input level move. A flat line usually means the wrong input device or a muted microphone.' },
      { name: 'Record and play back', text: 'Press Record clip, speak for a few seconds, then Stop recording and use the audio player to hear the local test.' },
    ],
    howItWorks: [
      { heading: 'Stream and waveform', body: 'getUserMedia opens a mono stream with browser processing requested off. An AnalyserNode samples time-domain data, and requestAnimationFrame draws the waveform on a canvas.' },
      { heading: 'Local recording', body: 'MediaRecorder captures the same stream into chunks in memory. When recording stops, the chunks become a Blob URL attached to an HTML audio element for playback.' },
      { heading: 'Cleanup', body: 'Stopping the test stops every media track, closes the AudioContext, cancels animation frames and revokes any Blob URL so the microphone indicator clears.' },
    ],
    formulas: [
      { label: 'RMS level', expression: 'L_dBFS = 20 log10(rms)', note: 'Computed from the time-domain waveform; displayed as a digital input level, not environmental SPL.' },
      { label: 'Peak sample', expression: 'peak = max(|x[n]|)', note: 'Near 1.0 means the input is close to clipping.' },
      { label: 'Input strength', expression: 'strength % = clamp(((L_dBFS + 100) / 100) * 100, 0, 100)', note: 'A visual indicator only.' },
    ],
    limitations: [
      'Browser permission is required every session and can be blocked permanently for the site until changed in address-bar site settings.',
      'Bluetooth headsets may switch to a lower-quality hands-free profile while the microphone is active.',
      'MediaRecorder support and container formats vary by browser; when recording is unavailable, live waveform testing still works.',
    ],
    faq: [
      { q: 'Why does my microphone show no signal?', a: 'Check that the correct input device is selected, that the mic is not muted by a hardware switch or keyboard key, and that the browser has permission. On laptops, also check the operating system privacy setting that lets browsers access the microphone.' },
      { q: 'Where is my recorded test clip stored?', a: 'The clip exists only as temporary page memory in your browser and is played back through a Blob URL. It is never uploaded, and it is discarded when you stop, start a new recording or leave the page.' },
      { q: 'Can I test a microphone if getUserMedia is unavailable?', a: 'No. Browser microphone capture requires a secure HTTPS page and a browser that supports getUserMedia. The tester detects unsupported or insecure contexts and explains the problem instead of failing silently.' },
    ],
    related: ['microphone-volume-tester', 'microphone-input-level-monitor', 'microphone-frequency-response-analyzer', 'microphone-sensitivity-tester'],
  }),

  'microphone-volume-tester': d({
    slug: 'microphone-volume-tester',
    ui: 'mic-level',
    variant: 'volume',
    kicker: 'Input level, peak hold and clipping',
    h1: 'Microphone Volume Tester',
    title: 'Microphone Volume Tester - Check Mic Input Level',
    metaDescription:
      'See microphone input level in dBFS and percentage with peak hold and clip warnings. Check microphone volume and gain staging locally in your browser.',
    intro:
      'Check how hot or quiet your microphone signal is before recording or joining a call. The Microphone Volume Tester displays live input level in dBFS and percentage, keeps a peak hold so you can speak normally and check the maximum, and warns you when the signal clips.',
    shortAnswer:
      'A microphone volume tester shows how much signal your microphone sends to the browser. This tool displays RMS input in dBFS, a 0-100% visual strength bar, peak hold and clipping warnings so you can adjust distance or system gain before recording.',
    keyFacts: [
      'Clipping at or near 0 dBFS causes distortion that cannot be fixed later, so aim for peaks below full scale.',
      'Peak hold stores the highest level since the test started or the last reset, even if you stop talking.',
      'The percentage bar is a visual mapping from -100..0 dBFS, not environmental loudness.',
    ],
    steps: [
      { name: 'Start the volume test', text: 'Press Start test and allow microphone access. Speak in a normal voice toward the microphone.' },
      { name: 'Watch level and peak hold', text: 'Use the percentage bar for a quick check and read dBFS and peak hold for actual headroom.' },
      { name: 'Adjust and retest', text: 'If peaks hit the red clip zone, move back or lower system input gain, reset peak hold and test again.' },
    ],
    howItWorks: [
      { heading: 'RMS and peak detection', body: 'Each frame samples the time-domain waveform, computes RMS for the live meter and tracks the largest absolute sample for peak and clip detection.' },
      { heading: 'Smoothed visual meter', body: 'The displayed level rises quickly and falls smoothly so speech peaks are readable without flicker, while peak hold retains the true highest value.' },
      { heading: 'Digital-only scale', body: 'All readings are digital dBFS and percentage of the visual scale. They are not mapped to environmental SPL because cable, device and preamp gain are unknown.' },
    ],
    formulas: [
      { label: 'RMS input level', expression: 'L_dBFS = 20 log10(rms)', note: 'Values below the -100 dBFS floor are shown as silence/floor.' },
      { label: 'Peak level', expression: 'peak_dBFS = 20 log10(max(|x[n]|))', note: 'A peak of -0.5 dBFS or higher triggers the clipping warning.' },
      { label: 'Input percentage', expression: 'pct = clamp(((L_dBFS + 100) / 100) * 100, 0, 100)', note: 'Linear mapping from -100..0 dBFS for visual feedback.' },
    ],
    limitations: [
      'The tester measures the signal after operating-system and browser processing, so it reflects what the browser receives rather than the raw microphone capsule.',
      'A high percentage is not automatically good; overly hot input clips and overly low input raises noise when boosted later.',
      'It does not measure speaker output volume or environmental sound pressure level.',
    ],
    faq: [
      { q: 'What is a good microphone input level?', a: 'For normal speech, aim for RMS around -24 to -12 dBFS with peaks staying below about -3 dBFS. That leaves headroom for louder moments while keeping the signal well above the noise floor.' },
      { q: 'What does the clip warning mean?', a: 'It means the input reached close to full scale, where the analog-to-digital converter runs out of range and flattens the waveform. Move further from the microphone or reduce input gain, then reset peak hold and retest.' },
      { q: 'Why does the percentage stay at zero?', a: 'If the microphone is muted, the wrong device is selected, or input gain is extremely low, the RMS level can fall below -80 or -100 dBFS. Check hardware mute controls and the browser\'s selected microphone, then test with the microphone tester.' },
    ],
    related: ['microphone-input-level-monitor', 'online-microphone-tester', 'microphone-sensitivity-tester', 'microphone-decibel-meter'],
  }),

  'microphone-sensitivity-tester': d({
    slug: 'microphone-sensitivity-tester',
    ui: 'mic-sensitivity',
    variant: 'microphone-sensitivity-tester',
    kicker: 'Relative loopback test and sensitivity math',
    h1: 'Microphone Sensitivity Tester',
    title: 'Microphone Sensitivity Tester - Loopback & mV/Pa',
    metaDescription:
      'Estimate relative microphone sensitivity with a local 1 kHz loopback test and convert measured output to mV/Pa and dBV/Pa with transparent formulas.',
    intro:
      'Compare how sensitive two microphones are and convert a measured output into sensitivity units. The Microphone Sensitivity Tester combines a local 1 kHz loopback check — playing a quiet tone through your speaker while capturing your microphone — with a manual calculator that converts output voltage at a known SPL into mV/Pa and dBV/Pa.',
    shortAnswer:
      'A microphone sensitivity tester checks how much electrical output a microphone produces for a given sound. This browser tool provides a relative 1 kHz loopback level in dBFS and a manual converter from measured output voltage at a known SPL to mV/Pa and dBV/Pa; absolute sensitivity still requires a known acoustic reference.',
    keyFacts: [
      'The loopback test is relative: speaker level, room acoustics and browser gain affect the captured dBFS value, so compare devices under the same setup.',
      'Absolute sensitivity in mV/Pa requires a known sound pressure level, typically 94 dB SPL (1 Pa) at 1 kHz.',
      'Every capture and tone is generated locally and stops when you press Stop or leave the page.',
    ],
    steps: [
      { name: 'Run the relative loopback test', text: 'Set system volume low, press Start 1 kHz loopback, allow microphone access and keep the device still while speaker and microphone interact.' },
      { name: 'Compare or repeat', text: 'Read the captured 1 kHz band level in dBFS. Use the same volume, distance and orientation when comparing another microphone, and record a baseline if helpful.' },
      { name: 'Calculate sensitivity from a known SPL', text: 'In the manual calculator, enter the reference SPL and measured output voltage in millivolts to convert to mV/Pa and dBV/Pa.' },
    ],
    howItWorks: [
      { heading: 'Quiet loopback tone', body: 'An oscillator plays a 1 kHz sine at a low fixed gain through the device output. The microphone captures the room or coupling path and an AnalyserNode reports the energy around 1 kHz.' },
      { heading: 'Relative dBFS result', body: 'The 1 kHz band level and broadband RMS are displayed in dBFS. Because output level and coupling are uncontrolled, the result is only meaningful relative to another run in the same setup.' },
      { heading: 'Manual sensitivity conversion', body: 'For a measured output voltage at a known SPL, the calculator normalises to 1 pascal at 94 dB SPL, then converts millivolts per pascal to dBV per pascal.' },
    ],
    formulas: [
      { label: 'Normalise to 1 Pa (94 dB SPL)', expression: 'S_mV = V_mV * 10^((94 - L_ref) / 20)', note: 'L_ref is the reference sound pressure level in dB SPL at the microphone.' },
      { label: 'dBV per pascal', expression: 'S_dBV = 20 log10(S_mV / 1000)', note: '0 dBV/Pa equals 1 V per pascal, a high sensitivity typical of condenser microphones.' },
      { label: 'Example', expression: '10 mV at 94 dB SPL = 10 mV/Pa = -40 dBV/Pa', note: 'At 104 dB SPL, 10 mV would correspond to about 3.16 mV/Pa.' },
    ],
    limitations: [
      'The loopback test does not measure true sensitivity because speaker output, distance, room reflections and automatic gain control are unknown.',
      'Manual sensitivity figures are only as accurate as the stated reference SPL and measured output voltage; browser input level in dBFS is not a substitute for a measured voltage.',
      'Microphone sensitivity is frequency-dependent. A single 1 kHz value does not describe the whole frequency response.',
    ],
    faq: [
      { q: 'What is microphone sensitivity?', a: 'Sensitivity describes the output voltage a microphone produces for a known sound pressure, usually measured at 1 kHz and referenced to 94 dB SPL (1 pascal). It is commonly written in mV/Pa or dBV/Pa and helps match microphones to preamps.' },
      { q: 'Can a browser measure true mV/Pa sensitivity?', a: 'No. A browser sees a digital level after the microphone, preamp and operating-system gain chain, so it cannot know the analog output voltage or exact sound pressure. This tool gives a relative loopback comparison and a manual unit conversion for values you already measured.' },
      { q: 'Why does the loopback test warn about feedback or volume?', a: 'A speaker and microphone in the same room form an acoustic loop, and loud output can cause feedback or overload the input. The test uses a quiet 1 kHz tone, but you should still start with low system volume and stop if the clip indicator appears.' },
    ],
    related: ['microphone-frequency-response-analyzer', 'microphone-volume-tester', 'online-microphone-tester', 'microphone-input-level-monitor'],
  }),

  'microphone-frequency-response-analyzer': d({
    slug: 'microphone-frequency-response-analyzer',
    ui: 'mic-response',
    variant: 'microphone-frequency-response-analyzer',
    kicker: 'Live spectrum and sweep-response test',
    h1: 'Microphone Frequency Response Analyzer',
    title: 'Microphone Frequency Response Analyzer Online',
    metaDescription:
      'Visualise a live microphone spectrum or run a local sine-sweep response test normalised at 1 kHz. See 100 Hz to 10 kHz microphone response in your browser.',
    intro:
      'See which frequencies your microphone captures strongly or weakly. The Microphone Frequency Response Analyzer offers a live logarithmic spectrum view from 30 Hz to 16 kHz and a local 100 Hz to 10 kHz sine-sweep test that plots the captured response normalised at 1 kHz.',
    shortAnswer:
      'A microphone frequency response analyzer shows how a microphone responds across pitch. This browser tool draws a live spectrum from your microphone and runs a local speaker-to-microphone sweep test, plotting relative response from 100 Hz to 10 kHz normalised at 1 kHz; room and speaker colouration remain part of the result.',
    keyFacts: [
      'Live spectrum mode draws a smoothed logarithmic frequency curve from 30 Hz to 16 kHz.',
      'Sweep mode plays a quiet 100 Hz to 10 kHz exponential sine sweep and averages captured energy in 25 bands.',
      'The sweep curve is normalised at 1 kHz, so it shows relative shape rather than absolute sensitivity.',
    ],
    steps: [
      { name: 'Choose a mode', text: 'Use Live spectrum for a quick look at incoming sound, or Sweep response to test the combined speaker-room-microphone path.' },
      { name: 'Start and allow microphone access', text: 'Keep system volume low for sweep mode. The tool plays a short logarithmic sweep and captures it through the microphone.' },
      { name: 'Read the curve and peak', text: 'In sweep mode, review the normalised response around the 0 dB line at 1 kHz; in live mode, watch the peak-frequency readout change with the sound.' },
    ],
    howItWorks: [
      { heading: 'FFT analysis', body: 'An AnalyserNode with a 4096-point FFT exposes frequency-bin levels. Live mode maps bins onto a logarithmic frequency axis and draws the smoothed curve on a canvas.' },
      { heading: 'Sweep excitation', body: 'An oscillator sweeps exponentially from 100 Hz to 10 kHz over several seconds at low gain. As the sweep passes each of 25 log-spaced bands, the analyser energy for that band is accumulated.' },
      { heading: 'Normalisation', body: 'When the sweep ends, average band power is converted to decibels and the 1 kHz band (band 12) is subtracted from every band, producing a relative response curve in dB.' },
    ],
    formulas: [
      { label: 'Band centre frequencies', expression: 'f_i = 100 * 10^(i / 12), i = 0..24', note: 'Band 12 is 1000 Hz; adjacent bands are roughly a semitone apart, about 1.5 Hz per step in log terms.' },
      { label: 'Relative response', expression: 'R_i = 10 log10(P_i / P_1000)', note: 'P_i is averaged captured band power during the sweep pass.' },
      { label: 'Live spectrum magnitude', expression: 'dB_bin = analyser.getFloatFrequencyData()[k]', note: 'Smoothed over time for a readable curve; dBFS-referenced digital FFT magnitudes.' },
    ],
    limitations: [
      'A sweep test measures the whole path: speaker, room, distance, microphone and browser audio processing. It is not an anechoic laboratory microphone calibration.',
      'Built-in speakers often roll off below 200 Hz and above several kilohertz, which can dominate the measured curve.',
      'Normalisation at 1 kHz hides absolute sensitivity and overall gain. Use a dedicated measurement microphone and acoustic reference for specification-grade response data.',
    ],
    faq: [
      { q: 'What does the 1 kHz normalisation mean?', a: 'All sweep levels are divided by the captured level at 1 kHz, so the 1 kHz point reads 0 dB. The curve describes how other frequencies compare with 1 kHz rather than the microphone\'s absolute output voltage.' },
      { q: 'Why does my microphone curve drop at low and high frequencies?', a: 'Small speakers roll off at the extremes, rooms absorb high frequencies, and laptop or phone microphones often have their own band-limiting filters. The measured curve reflects all of these together, which is why a controlled speaker and quiet room improve repeatability.' },
      { q: 'Is the live spectrum chart the microphone\'s frequency response?', a: 'Not exactly. The live chart shows the spectrum of whatever sound is reaching the microphone right now, shaped by the source and room. It is ideal for spotting noise sources and tonal content, while the sweep mode actively excites frequencies to estimate relative response.' },
    ],
    related: ['microphone-sensitivity-tester', 'online-microphone-tester', 'frequency-analyzer', 'microphone-input-level-monitor'],
  }),

  'microphone-input-level-monitor': d({
    slug: 'microphone-input-level-monitor',
    ui: 'mic-level',
    variant: 'monitor',
    kicker: 'Raw input, peak history and clipping',
    h1: 'Microphone Input Level Monitor',
    title: 'Microphone Input Level Monitor - dBFS & Peaks',
    metaDescription:
      'Monitor raw microphone input level in dBFS with a rolling history graph, peak hold, clipping detection and input strength. Runs locally in your browser.',
    intro:
      'Keep an eye on your microphone signal over time. The Microphone Input Level Monitor shows live raw input in dBFS, a rolling level graph, peak hold and clip warnings so you can diagnose dropouts, overload, background noise or gain-staging problems before a recording.',
    shortAnswer:
      'A microphone input level monitor displays the digital signal arriving from your microphone in dBFS over time. This browser monitor adds a rolling graph, peak hold, clip detection and a visual percentage bar, and it labels everything as raw digital input rather than environmental sound level.',
    keyFacts: [
      'The rolling graph keeps recent input levels so momentary dropouts and sudden peaks are visible.',
      'Clip detection flags peaks at or above -0.5 dBFS, alerting you to overload before it ruins a recording.',
      'Raw input is measured from the time-domain waveform after browser and operating-system processing.',
    ],
    steps: [
      { name: 'Start monitoring', text: 'Press Start monitor and allow microphone access. The device label and permission state are shown.' },
      { name: 'Watch the graph and peaks', text: 'Speak, play or stay quiet for a few seconds and watch both the live dBFS number and the rolling trace.' },
      { name: 'Reset or stop', text: 'Use Reset peak between takes, and press Stop when finished so the microphone stream is released.' },
    ],
    howItWorks: [
      { heading: 'Time-domain measurement', body: 'Each animation frame reads a block of time-domain samples, computes RMS and peak amplitude, and converts them to dBFS.' },
      { heading: 'Rolling trace', body: 'A bounded history array stores recent RMS values and is drawn on a canvas with a -80 to 0 dBFS scale, grid lines and peak marker.' },
      { heading: 'Clipping logic', body: 'If the largest absolute sample reaches close to full scale, a clip warning highlights and a clip counter increments.' },
    ],
    formulas: [
      { label: 'RMS input level', expression: 'L_dBFS = 20 log10(rms)', note: 'A floor of -100 dBFS is used when the input is effectively silent.' },
      { label: 'Peak and clipping', expression: 'peak_dBFS = 20 log10(max(|x[n]|))', note: 'A peak of -0.5 dBFS or above is treated as clipping risk.' },
      { label: 'Visual strength', expression: 'pct = ((L_dBFS + 100) / 100) * 100', note: 'Clamped to 0-100% for the strength bar.' },
    ],
    limitations: [
      'The monitor reports the digital signal the browser receives, which already includes operating-system gain and any audio enhancements that could not be disabled.',
      'It does not measure sound pressure level, speaker output or audio quality; a clean level can still contain distortion or noise.',
      'Some Bluetooth devices change profile or add latency when the microphone stream opens, which can affect level and timing.',
    ],
    faq: [
      { q: 'What is the difference between RMS level and peak level?', a: 'RMS level reflects average signal energy over a short window and tracks perceived loudness better. Peak level is the largest instantaneous sample and shows headroom. Monitoring both helps you keep peaks below clipping while keeping RMS high enough above noise.' },
      { q: 'Why does the graph show a flat line during silence?', a: 'The graph maps -80 to 0 dBFS and floors quieter values, so very low noise or silence sits on the bottom line. If you expect signal, check the selected device, hardware mute and input gain.' },
      { q: 'Does this monitor save my audio?', a: 'No. It only computes numeric RMS, peak and visual history in page memory. Audio samples are not recorded, stored or uploaded, and the microphone is released when you stop.' },
    ],
    related: ['microphone-volume-tester', 'online-microphone-tester', 'microphone-decibel-meter', 'microphone-noise-floor-test'],
  }),

  // -------------------------------------------------------------------------
  // Acoustic calculators (launch tools 83-91 + analyzer 66)
  // -------------------------------------------------------------------------
  'spl-calculator': d({
    slug: 'spl-calculator',
    ui: 'calculator',
    variant: 'spl-calculator',
    kicker: 'Inverse-square distance calculator',
    h1: 'SPL Calculator',
    title: 'SPL Calculator - Sound Pressure Level vs Distance',
    metaDescription:
      'Calculate sound pressure level at a distance using inverse-square attenuation. Enter source level, reference distance, target distance and source count.',
    intro:
      'Estimate how sound level falls off with distance from a point source. Enter a known level at a reference distance, choose a target distance and optionally add identical sources to calculate free-field SPL attenuation using the inverse-square law.',
    shortAnswer:
      'An SPL calculator applies the inverse-square law: each doubling of distance from a point source in a free field reduces sound pressure level by about 6 dB. This calculator computes L(r) = L(r0) - 20 log10(r / r0) and can add multiple identical incoherent sources.',
    keyFacts: [
      'Doubling distance reduces level by 20 log10(2) ≈ 6.02 dB for a point source in a free field.',
      'Multiple identical incoherent sources add 10 log10(N) dB, so two equal sources add about 3.01 dB.',
      'Reference distance matters: a level specified at 1 m gives different predictions than the same level at 10 m.',
    ],
    steps: [
      { name: 'Enter the known level', text: 'Type the sound pressure level and the distance at which it was measured, usually 1 metre for manufacturer data.' },
      { name: 'Set the target distance', text: 'Enter the listening or measurement distance in metres. Optionally increase source count for identical sources at that distance.' },
      { name: 'Calculate', text: 'Press Calculate to see the estimated level, geometric attenuation and source-gain contribution.' },
    ],
    howItWorks: [
      { heading: 'Spherical spreading', body: 'Sound energy from a point source spreads over a sphere whose area grows with distance squared, reducing intensity by 6 dB per doubling of distance.' },
      { heading: 'Source count', body: 'Identical incoherent sources at the same location add their energies, giving a 10 log10(N) boost. Correlated sources can add differently.' },
      { heading: 'Free-field assumption', body: 'The calculation ignores walls, reflections, air absorption and directivity. Real rooms often decay more slowly near reflective boundaries.' },
    ],
    formulas: [
      { label: 'Distance attenuation', expression: 'L(r) = L(r0) - 20 log10(r / r0)', note: 'Valid for a point source in a free field away from reflecting surfaces.' },
      { label: 'Multiple identical sources', expression: 'L_total = L(r) + 10 log10(N)', note: 'Assumes incoherent sources and equal distance from the listener.' },
      { label: 'Inverse-square intensity', expression: 'I2 / I1 = (r1 / r2)^2', note: 'Pressure level changes by 20 log10 of the distance ratio.' },
    ],
    limitations: [
      'Not valid for line sources such as long highways or pipelines, where level can fall by about 3 dB per doubling of distance.',
      'Reflections, absorption and wind make real outdoor and indoor propagation differ from the free-field model.',
      'Do not use the result for hearing-safety compliance without measured source data and a calibrated sound-level meter.',
    ],
    faq: [
      { q: 'How much does sound drop when distance doubles?', a: 'For a point source in a free field, doubling distance reduces the sound pressure level by 20 log10(2), about 6.02 dB. Halving distance raises it by the same amount, ignoring reflections and absorption.' },
      { q: 'What reference distance should I use?', a: 'Use the distance at which the source level was specified or measured. Loudspeaker data is often given at 1 metre, while environmental measurements may be quoted at 10, 15 or 100 metres.' },
      { q: 'How do I add two identical sources?', a: 'Set the source count to 2. Two identical incoherent sources at the same distance add 10 log10(2), about 3.01 dB, over one source. Four sources add about 6.02 dB.' },
    ],
    related: ['decibel-addition-calculator', 'decibel-difference-calculator', 'inverse-square-law-sound', 'online-decibel-meter'],
  }),

  'average-decibel-calculator': d({
    slug: 'average-decibel-calculator',
    ui: 'calculator',
    variant: 'average-decibel-calculator',
    kicker: 'Energy average instead of arithmetic mean',
    h1: 'Average Decibel Calculator',
    title: 'Average Decibel Calculator - Energy Average Leq',
    metaDescription:
      'Calculate the energy average of several decibel readings using 10 log10(mean(10^(L/10))). Compare it with the arithmetic mean and understand the difference.',
    intro:
      'Adding decibel numbers and dividing by the count gives the wrong average. Enter several sound-level readings and this Average Decibel Calculator computes the energy average (Leq), shows the arithmetic mean for comparison and explains why louder readings dominate the result.',
    shortAnswer:
      'To average decibels, convert each level to linear energy, average the energies, then convert back: Leq = 10 log10(mean(10^(L_i/10))). For equal-duration readings of 40 dB and 60 dB the energy average is about 57.0 dB, not the arithmetic mean of 50 dB.',
    keyFacts: [
      'The energy average is always greater than or equal to the arithmetic mean when readings differ.',
      'Equal-duration samples can be averaged directly; unequal durations require time weighting like the sound exposure calculator.',
      'Results are in the same dB unit as the inputs, such as dBA or dB SPL.',
    ],
    steps: [
      { name: 'Enter your readings', text: 'Type or paste two or more decibel values separated by commas, spaces or new lines.' },
      { name: 'Press calculate', text: 'The calculator converts each reading to energy, averages the energy and converts back to decibels.' },
      { name: 'Compare the two averages', text: 'Check the arithmetic mean shown alongside to see how much the louder values shift the true energy average.' },
    ],
    howItWorks: [
      { heading: 'Convert to energy', body: 'Each decibel value L becomes 10^(L/10), a linear energy ratio relative to the reference.' },
      { heading: 'Average in linear domain', body: 'The linear energies are summed and divided by the count of valid readings.' },
      { heading: 'Convert back', body: 'The mean energy is transformed back with 10 log10, producing the energy-equivalent level for equal-duration samples.' },
    ],
    formulas: [
      { label: 'Energy average', expression: 'Leq = 10 log10((1/N) * sum(10^(L_i / 10)))', note: 'Use when each reading represents an equal time interval.' },
      { label: 'Arithmetic mean', expression: 'mean = (1/N) * sum(L_i)', note: 'Shown for comparison only; it under-weights loud intervals.' },
      { label: 'Worked example', expression: '10 log10((10^4 + 10^6) / 2) = 57.03 dB', note: 'Inputs 40 dB and 60 dB; arithmetic mean is 50 dB.' },
    ],
    limitations: [
      'Assumes every reading covers the same duration. For mixed durations, use energy weighting by time or the sound exposure calculator.',
      'Invalid or blank entries are ignored; extreme values can exceed practical acoustic ranges.',
      'The calculator performs math only and does not verify whether your readings are calibrated or from the same weighting.',
    ],
    faq: [
      { q: 'Why not just average decibels normally?', a: 'Decibels are logarithmic. A 60 dB interval has 100 times the energy of a 40 dB interval, so it must dominate the average. Averaging 40 and 60 arithmetically gives 50, while the energy-equivalent level is about 57 dB.' },
      { q: 'What is the difference between Leq and an average reading?', a: 'Leq is the steady level that would deliver the same total energy over the measurement period. For equal-duration samples, the energy average of their levels equals the Leq.' },
      { q: 'Can I average dBA and dBC readings together?', a: 'No. Different weightings and different calibration states describe different quantities. Average only readings taken with the same weighting, response, device configuration and measurement position.' },
    ],
    related: ['decibel-addition-calculator', 'sound-exposure-calculator', 'noise-dose-calculator', 'online-decibel-meter'],
  }),

  'decibel-addition-calculator': d({
    slug: 'decibel-addition-calculator',
    ui: 'calculator',
    variant: 'decibel-addition-calculator',
    kicker: 'Logarithmic energy addition',
    h1: 'Decibel Addition Calculator',
    title: 'Decibel Addition Calculator - Add dB Levels',
    metaDescription:
      'Add multiple decibel levels with logarithmic energy addition. Enter sound levels to get the combined dB total, gain over the loudest source and equal-source shortcuts.',
    intro:
      'Combine multiple sound sources correctly. Enter any number of decibel levels and this Decibel Addition Calculator sums their linear energies to return the combined level, the increase over the loudest single source and how each source contributes to the total.',
    shortAnswer:
      'Decibel levels add logarithmically: L_total = 10 log10(sum(10^(L_i/10))). Two equal sources add about 3.01 dB, not double the decibels; a quieter source contributes little once it is 10 dB or more below the loudest one.',
    keyFacts: [
      'Two equal sources produce +3.01 dB; ten equal sources produce +10 dB.',
      'The total can never be lower than the loudest individual source.',
      'This formula assumes incoherent sources adding at the same measurement point.',
    ],
    steps: [
      { name: 'Enter the source levels', text: 'Type decibel values separated by commas, spaces or new lines. All values should share the same weighting and reference.' },
      { name: 'Press calculate', text: 'Each level is converted to energy, summed and converted back to decibels.' },
      { name: 'Review the breakdown', text: 'Check the total, the boost over the loudest source and the contribution share of the largest source.' },
    ],
    howItWorks: [
      { heading: 'Linearise each source', body: 'Every level L_i becomes an energy value 10^(L_i/10) relative to the 0 dB reference.' },
      { heading: 'Sum energies', body: 'The energies add linearly because powers from independent sources combine.' },
      { heading: 'Return to decibels', body: 'The sum is converted back with 10 log10 to produce the combined level.' },
    ],
    formulas: [
      { label: 'Combined level', expression: 'L_total = 10 log10(sum(10^(L_i / 10)))', note: 'Assumes incoherent sources measured at the same position.' },
      { label: 'Equal sources shortcut', expression: 'L_total = L_single + 10 log10(N)', note: 'Two equal sources add 3.01 dB; four add 6.02 dB.' },
      { label: 'Gain over loudest', expression: 'delta = L_total - max(L_i)', note: 'Always zero or positive for valid levels.' },
    ],
    limitations: [
      'Assumes sources are uncorrelated. Two coherent sources can add up to 6 dB depending on phase and spacing.',
      'Only combine levels with the same unit and measurement conditions; mixing dBA, dBZ or uncalibrated dBFS values is invalid.',
      'Reflections, distance differences and directivity are not modelled; measure the combined result directly when practical.',
    ],
    faq: [
      { q: 'What is 60 dB plus 60 dB?', a: 'Two equal 60 dB sources combine to 60 + 10 log10(2) = 63.01 dB. The sound energy doubles, which is a 3 dB increase, not 120 dB.' },
      { q: 'What happens when adding a very quiet source?', a: 'A source 10 dB below the loudest adds 10 log10(1 + 0.1) ≈ 0.41 dB. A source 20 dB below adds only about 0.04 dB, which is negligible in practice.' },
      { q: 'Can I add sound levels from different weightings?', a: 'No. Convert or re-measure with one weighting first. Adding a dBC reading to dBA readings combines incompatible frequency-weighted energies and produces a meaningless total.' },
    ],
    related: ['average-decibel-calculator', 'spl-calculator', 'decibel-difference-calculator', 'how-decibels-add-up'],
  }),

  'decibel-difference-calculator': d({
    slug: 'decibel-difference-calculator',
    ui: 'calculator',
    variant: 'decibel-difference-calculator',
    kicker: 'Level difference and background subtraction',
    h1: 'Decibel Difference Calculator',
    title: 'Decibel Difference Calculator & Background Noise',
    metaDescription:
      'Compare two decibel levels to get difference, energy ratio, amplitude ratio and approximate loudness, or subtract background noise from a total reading.',
    intro:
      'Compare two sound levels in decibels and translate the gap into energy and amplitude ratios. The Decibel Difference Calculator also includes a background-noise subtraction mode that estimates a signal level from total and background readings using energy subtraction.',
    shortAnswer:
      'The difference between two decibel levels is simply A - B, while the energy ratio is 10^((A-B)/10). This calculator shows the difference, energy and amplitude ratios, a rule-of-thumb loudness factor, and an energy-subtraction tool for removing background noise from a total reading.',
    keyFacts: [
      'A 10 dB difference means ten times the energy and roughly twice the perceived loudness as a rule of thumb.',
      'A 3 dB difference means about twice the energy for equal sources.',
      'Background subtraction requires the total to be louder than the background; close levels give unstable estimates.',
    ],
    steps: [
      { name: 'Compare two levels', text: 'Enter level A and level B in the same unit. Press Calculate comparison to see the difference, ratios and which is louder.' },
      { name: 'Or subtract background', text: 'In the second panel, enter the measured total level and the background level without the source.' },
      { name: 'Read the result and caution', text: 'If the gap is small the subtraction is uncertain; treat an estimate near the background level as a rough upper bound.' },
    ],
    howItWorks: [
      { heading: 'Difference and ratios', body: 'The decibel difference is linear in dB, while power ratio uses 10^(diff/10) and amplitude ratio uses 10^(diff/20).' },
      { heading: 'Background subtraction', body: 'The total and background energies are converted to linear power and the background is removed before converting back to decibels.' },
      { heading: 'Loudness caveat', body: 'The familiar 10 dB ≈ 2x loudness rule is an approximation that depends on frequency, bandwidth and duration.' },
    ],
    formulas: [
      { label: 'Level difference', expression: 'delta = L_A - L_B', note: 'Positive means A is louder; negative means B is louder.' },
      { label: 'Energy and amplitude ratios', expression: 'ratio_energy = 10^(delta/10), ratio_amplitude = 10^(delta/20)', note: 'Only meaningful for levels with the same reference and weighting.' },
      { label: 'Background subtraction', expression: 'L_signal = 10 log10(10^(L_total/10) - 10^(L_background/10))', note: 'Fails when the total is equal to or below the background.' },
    ],
    limitations: [
      'The perceived loudness factor is a rough heuristic and is not a psychoacoustic model.',
      'Background subtraction is very sensitive when total and background differ by less than about 3 dB.',
      'The calculator does not account for different measurement locations, durations or weightings.',
    ],
    faq: [
      { q: 'How do I subtract background noise from a reading?', a: 'Enter the measured total level and the background level measured without the source. The calculator converts both to energy, subtracts background energy and converts the remainder back to decibels. If the difference is under 3 dB, the result is highly uncertain.' },
      { q: 'Is a 10 dB increase twice as loud?', a: 'Roughly, as a common rule of thumb for broadband sounds. It is not a fixed law: perceived loudness also depends on frequency, bandwidth and duration. The calculator labels the factor as an approximation.' },
      { q: 'What does a negative difference mean?', a: 'A negative A - B difference means level B is higher than level A. The tool states which level is louder and reports the magnitude of the gap so the direction is unambiguous.' },
    ],
    related: ['decibel-addition-calculator', 'noise-level-comparison-tool', 'average-decibel-calculator', 'spl-calculator'],
  }),

  'decibel-to-percentage-converter': d({
    slug: 'decibel-to-percentage-converter',
    ui: 'calculator',
    variant: 'decibel-to-percentage-converter',
    kicker: 'Ratio converter with non-physical mapping warning',
    h1: 'Decibel to Percentage Converter',
    title: 'Decibel to Percentage Converter - dB Ratio',
    metaDescription:
      'Convert decibels to amplitude or power percentages with a clear explanation that this is a relative ratio, not a physical percent of loudness or sound.',
    intro:
      'Convert a decibel value into a linear percentage relative to a stated 0 dB reference. Choose amplitude/voltage or power/energy, enter dB and get the ratio and percentage, with an explicit warning that decibels do not map to a physical percentage of loudness.',
    shortAnswer:
      'Decibels convert to a linear ratio as 10^(dB/20) for amplitude or 10^(dB/10) for power, then multiply by 100 for a percentage relative to the 0 dB reference. This is a mathematical ratio only: there is no physical scale where 0 dB means 0% loudness and 100 dB means 100% loudness.',
    keyFacts: [
      '0 dB always maps to 100% because it is the reference level, not the maximum possible sound.',
      '-6 dB is about 50.1% amplitude but about 25.1% power.',
      '+10 dB is 10x power, while +20 dB is 10x amplitude.',
    ],
    steps: [
      { name: 'Choose the quantity', text: 'Pick amplitude/voltage if the dB value describes a voltage or linear amplitude ratio, or power/energy for power ratios.' },
      { name: 'Enter the dB value', text: 'Type the decibel value relative to the chosen 0 dB reference and press Convert.' },
      { name: 'Read the ratio and warning', text: 'Use the linear ratio and percentage as relative engineering quantities, never as a percentage of perceived loudness.' },
    ],
    howItWorks: [
      { heading: 'Amplitude definition', body: 'For amplitude quantities, dB = 20 log10(ratio), so ratio = 10^(dB/20).' },
      { heading: 'Power definition', body: 'For power or energy quantities, dB = 10 log10(ratio), so ratio = 10^(dB/10).' },
      { heading: 'Why the mapping is non-physical', body: 'Percentage here simply scales a linear ratio against its 0 dB reference. Human loudness and sound pressure have no natural 0-to-100% scale.' },
    ],
    formulas: [
      { label: 'Amplitude percentage', expression: 'pct = 10^(dB / 20) * 100', note: '0 dB = 100%, -6 dB ≈ 50.1%, +6 dB ≈ 199.5%.' },
      { label: 'Power percentage', expression: 'pct = 10^(dB / 10) * 100', note: '0 dB = 100%, -3 dB ≈ 50.1%, -10 dB = 10%.' },
      { label: 'Inverse (ratio to dB)', expression: 'dB = 10 log10(ratio) or 20 log10(ratio)', note: 'Use the matching definition for power or amplitude.' },
    ],
    limitations: [
      'The percentage is relative to an arbitrary 0 dB reference and is not a physical percentage of sound, volume or loudness.',
      'Very large positive dB values produce enormous ratios that may exceed JavaScript number formatting; the display switches to scientific notation.',
      'Mixing amplitude and power definitions gives answers that differ by a factor of two in decibels.',
    ],
    faq: [
      { q: 'Is decibel to percentage a physical conversion?', a: 'No. It is a mathematical ratio against the 0 dB reference. For example, -6 dB is about 50% of amplitude but 25% of power, and perceived loudness does not follow a 0-100% scale at all.' },
      { q: 'Why does 0 dB equal 100%?', a: 'The chosen 0 dB reference has a ratio of exactly 1. Multiplying that ratio by 100 gives 100%. It means "equal to the reference", not "maximum sound".' },
      { q: 'When do I use amplitude versus power mode?', a: 'Use amplitude mode for voltage, pressure or linear signal amplitude ratios. Use power mode for energy, power or intensity ratios. The decibel definition differs by a factor of two between them.' },
    ],
    related: ['db-to-dbm-converter', 'db-to-dbfs-converter', 'decibel-difference-calculator', 'db-vs-dba'],
  }),

  'db-to-dbm-converter': d({
    slug: 'db-to-dbm-converter',
    ui: 'calculator',
    variant: 'db-to-dbm-converter',
    kicker: 'Relative dB to absolute power',
    h1: 'dB to dBm Converter',
    title: 'dB to dBm Converter - dB, dBm, mW and Watts',
    metaDescription:
      'Convert a dB value relative to a reference into dBm, milliwatts and watts. Enter dB and reference dBm to get absolute power with transparent formulas.',
    intro:
      'Convert a relative decibel change or gain into absolute power in dBm, milliwatts and watts. Enter a dB value and the reference level in dBm (the default 30 dBm equals 1 watt) to calculate the resulting power and dBW.',
    shortAnswer:
      'To convert dB to dBm, add the dB value to the reference power in dBm: P(dBm) = dB + P_ref(dBm). For example, 10 dB relative to 30 dBm (1 W) gives 40 dBm, or 10 W. dBm itself is power relative to 1 milliwatt, and 0 dBm equals 1 mW.',
    keyFacts: [
      '0 dBm = 1 mW, 30 dBm = 1 W, and 30 dBm equals 0 dBW.',
      'dB is a relative ratio; dBm is absolute power relative to 1 milliwatt, so a reference dBm is required.',
      '+10 dB multiplies power by 10; +3.01 dB doubles power.',
    ],
    steps: [
      { name: 'Enter the dB value', text: 'Type the relative change or gain in decibels, such as 10 for a 10 dB increase or -3 for a reduction.' },
      { name: 'Set the reference dBm', text: 'Keep 30 dBm for a 1 W reference, or enter the dBm level the dB value is relative to.' },
      { name: 'Convert', text: 'Press Convert to see dBm, dBW, milliwatts, watts and the linear power ratio.' },
    ],
    howItWorks: [
      { heading: 'Reference shift', body: 'A relative dB value shifts a reference power level by simple addition in the logarithmic domain.' },
      { heading: 'dBm to linear power', body: 'dBm is referenced to 1 milliwatt, so P(mW) = 10^(P_dBm / 10) and P(W) = P(mW) / 1000.' },
      { heading: 'dBW relation', body: 'dBW is power relative to 1 watt, so P(dBW) = P(dBm) - 30.' },
    ],
    formulas: [
      { label: 'dB to dBm', expression: 'P_dBm = P_ref_dBm + dB', note: 'P_ref_dBm is the reference power expressed in dBm.' },
      { label: 'dBm to milliwatts and watts', expression: 'P_mW = 10^(P_dBm / 10), P_W = P_mW / 1000', note: '0 dBm = 1 mW; 30 dBm = 1000 mW = 1 W.' },
      { label: 'dBW', expression: 'P_dBW = P_dBm - 30', note: '0 dBW = 30 dBm = 1 W.' },
    ],
    limitations: [
      'Entering dB without knowing the reference level makes the result ambiguous; dB alone only describes a ratio.',
      'This is a pure power conversion for electronic or acoustic power levels. It does not convert dB SPL directly to watts without source geometry.',
      'Extremely large dBm values can produce enormous or tiny floating-point results that may display in scientific notation.',
    ],
    faq: [
      { q: 'How do I convert dBm to watts?', a: 'First convert dBm to milliwatts with 10^(dBm/10), then divide by 1000. For example, 30 dBm gives 10^(3) = 1000 mW, which is 1 W.' },
      { q: 'Is dB the same as dBm?', a: 'No. dB is a relative ratio between two quantities, while dBm is an absolute power level referenced to 1 milliwatt. Converting dB to dBm requires a reference power in dBm.' },
      { q: 'Why is the default reference 30 dBm?', a: '30 dBm equals 1 watt, a convenient reference for many audio amplifier and RF power examples. You can change the reference to any dBm value to match your measurement.' },
    ],
    related: ['db-to-dbfs-converter', 'decibel-to-percentage-converter', 'average-decibel-calculator', 'online-decibel-meter'],
  }),

  'db-to-dbfs-converter': d({
    slug: 'db-to-dbfs-converter',
    ui: 'calculator',
    variant: 'db-to-dbfs-converter',
    kicker: 'Digital full-scale level converter',
    h1: 'dB to dBFS Converter',
    title: 'dB to dBFS Converter - Digital Full Scale Level',
    metaDescription:
      'Convert dB changes to dBFS, linear amplitude to dBFS, and sine peak to RMS dBFS. Clear formulas and digital full-scale notes for audio engineers.',
    intro:
      'Work confidently with digital audio levels. The dB to dBFS Converter handles three common tasks: applying a dB change to a reference dBFS level, converting linear amplitude to dBFS, and converting a full-scale sine peak level to its RMS dBFS value.',
    shortAnswer:
      'dBFS is a decibel level referenced to digital full scale, where 0 dBFS is the maximum representable amplitude. A dB change adds directly to a dBFS reference; linear amplitude becomes 20 log10(amplitude); and a full-scale sine with peak 0 dBFS has RMS level of about -3.01 dBFS.',
    keyFacts: [
      '0 dBFS is full scale; ordinary digital audio levels are negative.',
      'A full-scale sine has RMS amplitude 1/√2, which is -3.0103 dBFS RMS.',
      'Halving linear amplitude is about -6.02 dBFS.',
    ],
    steps: [
      { name: 'Choose the conversion mode', text: 'Pick relative dB change, linear amplitude, or sine peak to RMS depending on what you know.' },
      { name: 'Enter the value', text: 'Type the dB change, reference dBFS or linear amplitude as appropriate.' },
      { name: 'Convert', text: 'Press Convert to see the resulting dBFS level, linear amplitude and an interpretation note.' },
    ],
    howItWorks: [
      { heading: 'Relative changes', body: 'Because dBFS is already a decibel scale, a dB gain or cut is added directly to the reference dBFS level.' },
      { heading: 'Amplitude to dBFS', body: 'Linear full-scale-referenced amplitude is converted with 20 log10(amplitude); an amplitude of 1.0 equals 0 dBFS and 0.5 equals about -6.02 dBFS.' },
      { heading: 'Sine RMS relationship', body: 'For a pure sine wave, RMS is peak divided by the square root of two, so RMS dBFS is peak dBFS minus about 3.0103 dB.' },
    ],
    formulas: [
      { label: 'Relative dB change', expression: 'L_dBFS = L_ref_dBFS + delta_dB', note: 'Choose a reference dBFS level that the change is relative to.' },
      { label: 'Amplitude to dBFS', expression: 'L_dBFS = 20 log10(amplitude)', note: 'Amplitude is relative to full scale; 1.0 = 0 dBFS, 0.1 = -20 dBFS.' },
      { label: 'Sine peak to RMS', expression: 'L_RMS = L_peak - 20 log10(sqrt(2)) ≈ L_peak - 3.01 dB', note: 'Applies only to a pure sine wave, not arbitrary audio.' },
    ],
    limitations: [
      'dBFS is a digital full-scale reference and cannot be converted to dB SPL without a calibration measurement of the specific microphone and gain setup.',
      'The sine peak-to-RMS conversion applies to a steady sine wave; music and speech have varying crest factors.',
      'Values above 0 dBFS represent clipping or floating-point overs rather than physical headroom in fixed-point converters.',
    ],
    faq: [
      { q: 'What is the difference between dB and dBFS?', a: 'dB is a generic relative ratio, while dBFS is a specific decibel scale referenced to digital full scale. With dBFS, 0 dB is the maximum representable digital amplitude and normal signals are negative.' },
      { q: 'Why is a full-scale sine -3 dBFS?', a: 'A sine wave with peak amplitude 1.0 has RMS amplitude 1/√2 ≈ 0.7071. Converting that RMS amplitude gives 20 log10(0.7071) ≈ -3.01 dBFS. Peak level is 0 dBFS, RMS level is about -3.01 dBFS.' },
      { q: 'Can I convert dBFS to dBA?', a: 'Not from a formula alone. The conversion depends on microphone sensitivity, preamp gain and device processing. The browser meter uses a disclosed nominal offset for uncalibrated estimates and a measured offset after reference calibration.' },
    ],
    related: ['db-to-dbm-converter', 'microphone-decibel-meter', 'dbfs-vs-db-spl', 'microphone-input-level-monitor'],
  }),

  'sound-exposure-calculator': d({
    slug: 'sound-exposure-calculator',
    ui: 'calculator',
    variant: 'sound-exposure-calculator',
    kicker: 'Combined daily noise dose and TWA',
    h1: 'Sound Exposure Calculator',
    title: 'Sound Exposure Calculator - Daily Noise Dose & TWA',
    metaDescription:
      'Combine multiple sound exposure blocks into daily noise dose, 8-hour TWA and equivalent level. Choose a 3 dB or 5 dB exchange model and see the formulas.',
    intro:
      'Add up a day made of several noisy periods. Enter each sound level in dBA and its duration in minutes, choose an exchange model, and the Sound Exposure Calculator returns combined daily noise dose, 8-hour TWA, energy-equivalent Leq and the allowable time at that average.',
    shortAnswer:
      'Sound exposure combines segments by summing each segment\'s time divided by its allowable time. With a chosen criterion level and exchange rate, dose% = sum(t_i / T_allow(L_i)) × 100, and 8-hour TWA = criterion + exchangeRate × log2(dose / 100).',
    keyFacts: [
      'Every +3 dBA above the criterion halves allowable exposure time in the common 85 dBA / 3 dB model.',
      'Dose is additive across periods: 50% dose from a loud task plus 50% from another equals 100% of the daily allowance.',
      'This is an educational screening calculator, not a compliance determination or personal hearing-safety clearance.',
    ],
    steps: [
      { name: 'Choose a model', text: 'Use 85 dBA with a 3 dB exchange for a common hearing-conservation model, or 90 dBA with 5 dB for an occupational screening model.' },
      { name: 'Enter each exposure block', text: 'Type the level in dBA and duration in minutes for every task. Add rows with Add block or remove unwanted rows.' },
      { name: 'Calculate and interpret', text: 'Press Calculate to see dose percent, TWA, equivalent level, total duration and the exposure band.' },
    ],
    howItWorks: [
      { heading: 'Allowable time per block', body: 'Each level maps to an allowable daily duration that halves for every exchange-rate increase above the criterion.' },
      { heading: 'Dose accumulation', body: 'A block contributes its duration divided by its allowable duration. Contributions add across all blocks regardless of order.' },
      { heading: 'TWA and Leq', body: 'The TWA expresses the combined dose as a constant 8-hour-equivalent level, while Leq is the energy average over the actual total exposure time.' },
    ],
    formulas: [
      { label: 'Allowable time', expression: 'T_allow = 8 h * 2^((criterion - L) / exchange)', note: 'At 85 dBA with 3 dB exchange, T_allow is 8 h; at 88 dBA it is 4 h.' },
      { label: 'Daily dose', expression: 'dose% = sum(t_i / T_allow(L_i)) * 100', note: '100% equals the full allowable daily dose under the chosen model.' },
      { label: 'TWA and Leq', expression: 'TWA = criterion + exchange * log2(dose / 100); Leq = 10 log10(sum(t_i * 10^(L_i/10)) / sum(t_i))', note: 'TWA is normalised to 8 hours; Leq uses the actual total duration.' },
    ],
    limitations: [
      'Uses only the levels and durations you enter; impulsive noise, peak exposure and frequency content are not modelled beyond the stated dBA levels.',
      'Individual susceptibility, hearing protection, ototoxic exposures and medical history are not considered.',
      'For workplace compliance or health decisions, follow the applicable standard with a calibrated meter and qualified professional.',
    ],
    faq: [
      { q: 'What is noise dose?', a: 'Noise dose expresses a day\'s exposure as a percentage of the allowable daily dose under a chosen criterion level and exchange rate. A dose of 100% means the combined exposure equals the full allowable daily exposure under that model.' },
      { q: 'What is TWA?', a: 'Time-weighted average normalises your combined exposure to an 8-hour working day. If you spend 2 hours at 94 dBA in an 85 dBA / 3 dB model, the TWA is about 85 dBA because the dose reaches 100%.' },
      { q: 'Should I use a 3 dB or 5 dB exchange rate?', a: 'Use the model that matches the guidance you are comparing with. A 3 dB exchange is common in hearing-conservation recommendations; a 5 dB exchange is used in some occupational screening frameworks. The tool labels both as screening models and does not decide compliance.' },
    ],
    related: ['noise-dose-calculator', 'noise-exposure-calculator', 'average-decibel-calculator', 'noise-monitoring-timer'],
  }),

  'noise-dose-calculator': d({
    slug: 'noise-dose-calculator',
    ui: 'calculator',
    variant: 'noise-dose-calculator',
    kicker: 'Single-level dose and projected 8-hour dose',
    h1: 'Noise Dose Calculator',
    title: 'Noise Dose Calculator - Dose % and 8-Hour TWA',
    metaDescription:
      'Calculate daily noise dose percentage and projected 8-hour dose from a steady sound level and duration. Includes TWA, allowable time and transparent formulas.',
    intro:
      'Estimate daily noise dose for one steady sound level. Enter the average level in dBA and how long you are exposed, choose a criterion and exchange rate, and the Noise Dose Calculator returns dose percent, projected 8-hour dose, TWA and the allowable exposure time.',
    shortAnswer:
      'For a steady level L lasting t minutes, allowable time is T_allow = 8 h × 2^((criterion − L)/exchange). Daily noise dose is t / T_allow × 100%, and projected 8-hour dose scales that percentage to an 8-hour day.',
    keyFacts: [
      'At 85 dBA with a 3 dB exchange, 8 hours gives 100% dose; 4 hours gives 50%.',
      'At 88 dBA with a 3 dB exchange, allowable time drops to 4 hours.',
      'Projected 8-hour dose answers: how much of the daily allowance would an 8-hour day at this level represent?',
    ],
    steps: [
      { name: 'Enter the sound level', text: 'Type the steady average level in dBA, such as 88 or 95.' },
      { name: 'Enter the exposure duration', text: 'Type hours and minutes of exposure. Time is converted to seconds for the calculation.' },
      { name: 'Choose the model and calculate', text: 'Pick 85 dBA / 3 dB or 90 dBA / 5 dB, then press Calculate to see dose, TWA and allowable time.' },
    ],
    howItWorks: [
      { heading: 'Allowable time', body: 'The criterion level gets 8 hours of allowable exposure. Each exchange-rate increase cuts the allowable time in half.' },
      { heading: 'Dose percent', body: 'The actual duration divided by allowable duration gives the fraction of the daily dose, multiplied by 100.' },
      { heading: 'TWA and projection', body: 'TWA converts the dose into an 8-hour-equivalent level. Projected 8-hour dose scales the result to a full 8-hour exposure at the same level.' },
    ],
    formulas: [
      { label: 'Allowable time', expression: 'T_allow = 8 h * 2^((criterion - L) / exchange)', note: 'For 85 dBA / 3 dB: 85 dBA = 8 h, 88 dBA = 4 h, 91 dBA = 2 h.' },
      { label: 'Dose', expression: 'dose% = t / T_allow * 100', note: 't is the actual exposure duration.' },
      { label: 'Projected 8-hour dose and TWA', expression: 'dose8h% = 8 h / T_allow * 100; TWA = criterion + exchange * log2(dose / 100)', note: 'Projection assumes the same level for a full 8 hours.' },
    ],
    limitations: [
      'Assumes one steady level; use the Sound Exposure Calculator for a day made of multiple periods.',
      'Dose models are screening tools and do not include peak sound pressure limits, hearing protection or individual risk factors.',
      'Do not use for legal or workplace compliance without a calibrated measurement and the exact standard required by your jurisdiction.',
    ],
    faq: [
      { q: 'How do I calculate noise dose?', a: 'Divide the actual exposure time by the allowable time for that level and multiply by 100. With 85 dBA / 3 dB exchange, 4 hours at 88 dBA gives 4 / 4 = 100% dose because allowable time at 88 dBA is 4 hours.' },
      { q: 'What does projected 8-hour dose mean?', a: 'It shows what the dose percentage would be if the same sound level lasted a full 8 hours. For example, 4 hours at 88 dBA is a 100% dose and a projected 8-hour dose of 200%.' },
      { q: 'Why do 3 dB and 5 dB exchange give different doses?', a: 'Exchange rate defines how allowable time changes per decibel. A 3 dB exchange halves allowable time for every 3 dB increase, while a 5 dB exchange halves it every 5 dB. Above the criterion level, the 3 dB model produces a higher dose.' },
    ],
    related: ['sound-exposure-calculator', 'noise-exposure-calculator', 'noise-level-meter', 'noise-monitoring-timer'],
  }),

  'noise-level-comparison-tool': d({
    slug: 'noise-level-comparison-tool',
    ui: 'calculator',
    variant: 'noise-level-comparison-tool',
    kicker: 'Compare two noise levels visually',
    h1: 'Noise Level Comparison Tool',
    title: 'Noise Level Comparison Tool - Compare Two dB Levels',
    metaDescription:
      'Compare two noise levels side by side: decibel difference, energy and amplitude ratios, approximate loudness and a visual relative level chart.',
    intro:
      'Put two noise levels side by side and understand the gap in plain language. Enter level A and level B to see which is louder, the decibel difference, energy and amplitude ratios, an approximate perceived-loudness factor and a visual comparison bar.',
    shortAnswer:
      'To compare two noise levels, subtract them: the difference in decibels tells you which is louder, and 10^(difference/10) gives the energy ratio. A 10 dB difference means about ten times the energy and is often described as roughly twice as loud.',
    keyFacts: [
      '+3 dB is about twice the sound energy; +10 dB is ten times the energy.',
      'The perceived loudness factor uses the rough 10 dB ≈ 2× rule and is labelled approximate.',
      'Both levels must share the same unit and weighting; comparing dBA with dBZ or dBFS is not valid.',
    ],
    steps: [
      { name: 'Enter both levels', text: 'Type level A and level B in the same decibel unit, such as dBA estimates or dB SPL measurements.' },
      { name: 'Press Compare', text: 'The calculator reports the difference, louder source, energy ratio, amplitude ratio and approximate loudness factor.' },
      { name: 'Read the visual bars', text: 'The bar widths scale with linear energy relative to the quieter level, so large gaps are immediately obvious.' },
    ],
    howItWorks: [
      { heading: 'Difference in decibels', body: 'Subtracting B from A gives a signed difference; the sign shows which level is higher.' },
      { heading: 'Linear ratios', body: 'The energy ratio is 10^(difference/10) and the amplitude ratio is 10^(difference/20).' },
      { heading: 'Perceived loudness caveat', body: 'A rule-of-thumb factor of 2^(difference/10) is displayed with an explicit approximation note; it is not a psychoacoustic measurement.' },
    ],
    formulas: [
      { label: 'Difference', expression: 'Δ = L_A - L_B', note: 'Positive Δ means A is louder; negative means B is louder.' },
      { label: 'Energy and amplitude ratios', expression: 'E_ratio = 10^(Δ/10), A_ratio = 10^(Δ/20)', note: 'Relative to the quieter level when one is higher.' },
      { label: 'Approximate loudness', expression: 'loudness ≈ 2^(Δ/10)', note: 'Rule of thumb only: about 10 dB is often described as twice as loud.' },
    ],
    limitations: [
      'Perceived loudness depends on frequency, bandwidth, duration and the listener, so the loudness factor is a rough illustration only.',
      'The comparison is only valid when both levels use the same weighting, calibration state and measurement conditions.',
      'The chart scales by energy; it is not a physical sound-level meter display.',
    ],
    faq: [
      { q: 'How much louder is 80 dB than 70 dB?', a: '80 dB is 10 dB higher than 70 dB, which means ten times the sound energy (10^(10/10) = 10). As a rough rule of thumb it may be described as about twice as loud, though that varies with the sound.' },
      { q: 'Can I compare dBA and dB?', a: 'Only if both values describe the same quantity. A generic dB value without a reference is relative, while dBA is A-weighted sound pressure level. The comparison tool assumes both entries share the same unit and weighting.' },
      { q: 'What does an amplitude ratio of 3.16 mean?', a: 'A 10 dB difference gives an energy ratio of 10 and an amplitude ratio of 10^(10/20) ≈ 3.16. It means the louder sound has about 3.16 times the pressure amplitude and ten times the energy.' },
    ],
    related: ['decibel-difference-calculator', 'decibel-addition-calculator', 'online-decibel-meter', 'decibel-chart'],
  }),
};

export function getToolDetail(slug: string): ToolDetail | undefined {
  return TOOL_DETAILS[slug as LaunchToolSlug];
}

export function listToolDetails(): ToolDetail[] {
  return Object.values(TOOL_DETAILS);
}
