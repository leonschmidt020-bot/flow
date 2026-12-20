// Updates from GitHub Releases (electron-updater). Source configured once in release.config.json.
import { app, session } from 'electron';
import { RELEASE } from './config';
import { log } from './log';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let updater: any = null;
let latest: string | null = null;
/** newest version GitHub reported (null = unknown / not packaged) */
export const latestVersion = () => latest;

export function initUpdater(onDownloaded: () => void) {
  if (!app.isPackaged) return;
  try {

    updater = require('electron-updater').autoUpdater;
    updater.setFeedURL({ provider: 'github', owner: RELEASE.owner, repo: RELEASE.repo });
    updater.autoDownload = true;
    updater.autoInstallOnAppQuit = true;
    updater.logger = { info: (m: unknown) => log('update', m), warn: (m: unknown) => log('update warn', m), error: (m: unknown) => log('update error', m), debug: () => {} };
    updater.on('update-available', (info: { version?: string }) => { if (info?.version) latest = info.version; });
    updater.on('update-downloaded', () => onDownloaded());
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
