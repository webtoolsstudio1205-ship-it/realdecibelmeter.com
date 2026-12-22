/**
 * Small browser-side helpers shared by the microphone diagnostic tools.
 * Only called from client event handlers; never touches the network.
 */

export type MicPermissionState = 'granted' | 'denied' | 'prompt' | 'unknown';

export interface MicStreamResult {
  stream: MediaStream;
  relaxed: string[];
  label: string;
}

export function isMicCaptureSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia &&
    (typeof window === 'undefined' || window.isSecureContext !== false)
  );
}

export async function queryMicPermission(): Promise<MicPermissionState> {
  try {
    const perms = navigator.permissions;
    if (!perms?.query) return 'unknown';
    const status = await perms.query({ name: 'microphone' as PermissionName });
    return (status.state as MicPermissionState) || 'unknown';
  } catch {
    return 'unknown';
  }
}

/**
 * Request a mono microphone stream. Prefers browser processing off, then
 * relaxes constraints if the browser refuses. Returns the stream and a list
 * of constraints that had to be relaxed.
 */
export async function requestMicStream(deviceId = ''): Promise<MicStreamResult> {
  if (!isMicCaptureSupported()) {
    const err = new Error('Microphone capture is not available in this browser or context.');
    (err as { name?: string }).name = 'NotSupportedError';
    throw err;
  }
  const relaxed: string[] = [];
  const base: Record<string, unknown> = {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
  };
  if (deviceId) base.deviceId = { exact: deviceId };
  const attempts: MediaStreamConstraints[] = [
    { audio: { ...base, channelCount: 1 } as MediaTrackConstraints, video: false },
    { audio: { ...base } as MediaTrackConstraints, video: false },
    { audio: deviceId ? ({ deviceId: { exact: deviceId } } as MediaTrackConstraints) : true, video: false },
  ];
  let lastErr: unknown = null;
  for (let i = 0; i < attempts.length; i++) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia(attempts[i]);
      if (i === 1) relaxed.push('Mono input was unavailable; using the device default channel layout.');
      if (i === 2) relaxed.push('Browser audio-processing toggles could not be requested; using device defaults.');
      const track = stream.getAudioTracks()[0];
      const label = track?.label || 'Default microphone';
      return { stream, relaxed, label };
    } catch (err) {
      lastErr = err;
      if ((err as { name?: string })?.name !== 'OverconstrainedError') throw err;
    }
  }
  throw lastErr;
}

export function stopMicStream(stream: MediaStream | null | undefined): void {
  if (!stream) return;
  try {
    stream.getTracks().forEach((track) => track.stop());
  } catch {
    /* noop */
  }
}

export function describeMicError(err: unknown): string {
  const name = (err as { name?: string } | null)?.name ?? '';
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'Microphone permission was denied. Open the site permissions icon in your browser address bar, allow the microphone, then try again.';
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') {
    return 'No microphone was found. Connect or enable an audio input device, then try again.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'The microphone is busy or unavailable. Close other apps or tabs using it, then try again.';
  }
  if (name === 'NotSupportedError') {
    return 'This browser does not support microphone capture here. Use a current browser over HTTPS or localhost.';
  }
  if (name === 'AbortError') {
    return 'The microphone stopped responding. Reconnect it and try again.';
  }
  return 'The microphone could not be opened. Check your input device and browser permissions, then try again.';
}

export function audioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const w = window as typeof window & { webkitAudioContext?: typeof AudioContext };
  return window.AudioContext ?? w.webkitAudioContext ?? null;
}

export function permissionLabel(state: MicPermissionState): string {
  if (state === 'granted') return 'Granted';
  if (state === 'denied') return 'Denied';
  if (state === 'prompt') return 'Prompt';
  return 'Not requested';
}

export function formatInputStrength(dbfs: number | null): string {
  if (dbfs == null || !Number.isFinite(dbfs)) return '--';
  const pct = Math.min(100, Math.max(0, ((dbfs + 100) / 100) * 100));
  return `${pct.toFixed(1)}%`;
}
