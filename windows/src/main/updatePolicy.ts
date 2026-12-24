// When may a downloaded update be installed on its own? (pure, unit-tested)
// Until 0.6.3 updates were only „installed when you quit“ – but Flow lives in the tray, PCs get switched off instead, and our
// hard exit on Windows (hardExit.ts) skipped electron-updater's quit hook. Result: downloaded at every start, never installed.

export interface UpdateMoment {
  /** version that is downloaded and ready (null = nothing to install) */
  ready: string | null;
  /** last automatic try (guards against an endless restart loop when an installer does not take) */
  attempt: { version: string; at: number } | null;
  now: number;
  /** seconds since the last keyboard/mouse input */
  idleSec: number;
  /** seconds since Flow started */
  uptimeSec: number;
  /** a dictation was made since Flow started */
  used: boolean;
  /** dictating, meeting running/being processed, model downloading, paused … */
  busy: boolean;
  /** Flow window open */
  hubOpen: boolean;
}

export const IDLE_SEC = 120;
export const EARLY_SEC = 180;
export const RETRY_MS = 24 * 3600_000;

export function mayInstallNow(m: UpdateMoment): boolean {
  if (!m.ready || m.busy || m.hubOpen) return false;
  if (m.attempt && m.attempt.version === m.ready && m.now - m.attempt.at < RETRY_MS) return false;
  // right after the PC started and before Flow was used: restart costs nothing
  if (!m.used && m.uptimeSec <= EARLY_SEC) return m.idleSec >= 3;
  return m.idleSec >= IDLE_SEC;
}

/** test feed (device test in CI): only this PC itself, never another server */
export const loopbackFeed = (url: string | undefined): string | null => (url && /^http:\/\/127\.0\.0\.1:\d{2,5}\/$/.test(url) ? url : null);
