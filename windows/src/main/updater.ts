// Updates from GitHub Releases (electron-updater). Source configured once in release.config.json.
import { app, powerMonitor, session } from 'electron';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { RELEASE, VERSION } from './config';
import { log } from './log';
import { mayInstallNow } from './updatePolicy';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let updater: any = null;
let latest: string | null = null;
/** newest version GitHub reported (null = unknown / not packaged) */
export const latestVersion = () => latest;

let ready: string | null = null;
let installing = false;
/** version that is downloaded and waits for its installation (null = none) */
export const readyVersion = () => ready;

// last automatic try – see mayInstallNow (no restart loop when an installer does not take)
const attemptFile = () => path.join(app.getPath('userData'), 'update-attempt.json');
function readAttempt(): { version: string; at: number } | null {
  try {
    const a = JSON.parse(readFileSync(attemptFile(), 'utf8')) as { version?: unknown; at?: unknown };
    return typeof a.version === 'string' && typeof a.at === 'number' ? { version: a.version, at: a.at } : null;
  } catch { return null; }
}

/** Start the silent installer. The caller must end Flow right afterwards (hardExit) – electron-updater's own quit hook
 *  never runs, because we end the process ourselves on Windows. restart = Flow comes back by itself (`--updated`). */
export function installUpdate(restart: boolean): boolean {
  if (!updater || !ready || installing || process.platform !== 'win32') return false;
  installing = true;
  try { writeFileSync(attemptFile(), JSON.stringify({ version: ready, at: Date.now() })); } catch { /* */ }
  log(`update: installing ${ready} (${restart ? 'restart afterwards' : 'on quit'})`);
  updater.quitAndInstall(true, restart);
  return true;
}

/** installs a downloaded update by itself while nobody needs Flow */
export function autoInstall(o: { enabled: () => boolean; used: () => boolean; busy: () => boolean; hubOpen: () => boolean; install: () => void }) {
  if (!updater || process.platform !== 'win32') return;
  const started = Date.now();
  setInterval(() => {
    if (!ready || installing || !o.enabled()) return;
    if (mayInstallNow({
      ready, attempt: readAttempt(), now: Date.now(), idleSec: powerMonitor.getSystemIdleTime(), uptimeSec: (Date.now() - started) / 1000,
      used: o.used(), busy: o.busy(), hubOpen: o.hubOpen(),
    })) o.install();
  }, 3000).unref();
}

export function initUpdater(onDownloaded: () => void, testFeed: string | null = null) {
  if (!app.isPackaged) return;
  const a = readAttempt();
  if (a && existsSync(attemptFile())) {
    if (a.version === VERSION) { log(`update: ${VERSION} installed`); try { rmSync(attemptFile()); } catch { /* */ } }
    else log(`update install failed: still ${VERSION} after trying ${a.version}`);
  }
  try {

    updater = require('electron-updater').autoUpdater;
    updater.setFeedURL(testFeed ? { provider: 'generic', url: testFeed } : { provider: 'github', owner: RELEASE.owner, repo: RELEASE.repo });
    updater.autoDownload = true;
    updater.autoInstallOnAppQuit = false; // see installUpdate()
    updater.logger = { info: (m: unknown) => log('update', m), warn: (m: unknown) => log('update warn', m), error: (m: unknown) => log('update error', m), debug: () => {} };
    updater.on('update-available', (info: { version?: string }) => { if (info?.version) latest = info.version; });
    updater.on('update-downloaded', (info: { version?: string }) => { const first = !ready; ready = info?.version ?? latest; if (first) onDownloaded(); });
    updater.on('error', (e: Error) => log('update error', e.message));
  } catch (e) {
    log('updater unavailable', e);
  }
}

let direct = false;
const proxyError = (e: unknown) => /ERR_PROXY_CONNECTION_FAILED|ERR_TUNNEL_CONNECTION_FAILED|ERR_PROXY_CERTIFICATE_INVALID|ERR_MANDATORY_PROXY_CONFIGURATION_FAILED/.test(String((e as Error)?.message ?? e));

export async function checkForUpdates(): Promise<void> {
  if (!updater) return;
  try { await updater.checkForUpdates(); } catch (e) {
    log('update check failed', e);
    // Windows has a proxy set that does not answer (old VPN/filter tool, school/work setting): try once without it.
    // electron-updater uses its own session („electron-updater“), so this changes nothing else in Flow.
    if (!direct && proxyError(e)) {
      direct = true;
      try {
        await session.fromPartition('electron-updater', { cache: false }).setProxy({ mode: 'direct' });
        log('update: proxy unreachable – retrying without proxy');
        await updater.checkForUpdates();
      } catch (e2) { log('update check failed', e2); }
    }
  }
}

export function scheduleUpdates(enabled: () => boolean) {
  if (!updater) return;
  const tick = () => { if (enabled()) void checkForUpdates(); };
  setTimeout(tick, 20_000);
  setInterval(tick, 6 * 3600_000).unref();
}
