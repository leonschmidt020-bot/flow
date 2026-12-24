import { Menu, Tray, nativeImage, type MenuItemConstructorOptions } from 'electron';
import { paths } from './paths';
import { t, hotkeyShort, type Locale } from '../shared/i18n';

export interface TrayActions {
  openHub(): void; openClipVault(): void; clipVaultOn(): boolean; togglePause(): void; checkUpdates(): void; quit(): void;
  /** pill: always visible on/off, back to the bottom centre */
  pillVisible?(): boolean; togglePill?(): void; resetPill?(): void;
  /** downloaded update: version, install + restart */
  updateReady?(): string | null; installUpdate?(): void;
  /** „Fehlerbericht jetzt senden“ */
  sendReport?(): void;
}

export class FlowTray {
  private tray: Tray | null = null;
  /** extra entries (notetaker: record/stop meeting, open notetaker) */
  extraItems: () => MenuItemConstructorOptions[] = () => [];
  constructor(private a: TrayActions) {}
  create() {
    if (process.platform === 'win32') {
      // multi-size .ico: Windows picks the right size for the taskbar DPI
      this.tray = new Tray(paths.asset('icon.ico'));
    } else {
      const img = nativeImage.createFromPath(paths.asset('tray.png'));
      this.tray = new Tray(img.isEmpty() ? nativeImage.createEmpty() : img.resize({ width: 16, height: 16 }));
    }
    this.tray.setToolTip('Flow');
    this.tray.on('click', () => this.a.openHub());
  }
  update(locale: Locale, hotkey: string, paused: boolean) {
    if (!this.tray) return;
    this.tray.setContextMenu(Menu.buildFromTemplate([
      { label: t(locale, 'trayOpen'), click: () => this.a.openHub() },
      ...(this.a.clipVaultOn() ? [{ label: t(locale, 'trayClipVault'), click: () => this.a.openClipVault() }] : []),
      { type: 'separator' },
      ...this.extraItems(),
      { type: 'separator' },
      { label: t(locale, 'trayHotkey', { hotkey: hotkeyShort(locale, hotkey) }), enabled: false },
      { label: paused ? t(locale, 'resume') : t(locale, 'pause'), click: () => this.a.togglePause() },
      ...(this.a.togglePill ? [
        { label: t(locale, 'pillShow'), type: 'checkbox' as const, checked: this.a.pillVisible?.() ?? true, click: () => this.a.togglePill?.() },
        { label: t(locale, 'pillPosReset'), click: () => this.a.resetPill?.() },
      ] : []),
      this.a.updateReady?.()
        ? { label: t(locale, 'trayInstallUpdate', { v: this.a.updateReady()! }), click: () => this.a.installUpdate?.() }
        : { label: t(locale, 'checkUpdates'), click: () => this.a.checkUpdates() },
      ...(this.a.sendReport ? [{ label: t(locale, 'reportSendNow'), click: () => this.a.sendReport?.() }] : []),
      { type: 'separator' },
      { label: t(locale, 'trayQuit'), click: () => this.a.quit() },
    ]));
    this.tray.setToolTip(paused ? `Flow – ${t(locale, 'toastPaused')}` : `Flow – ${t(locale, 'trayHotkey', { hotkey: hotkeyShort(locale, hotkey) })}`);
  }
  togglePause() { this.a.togglePause(); }
  destroy() { this.tray?.destroy(); this.tray = null; }
}
