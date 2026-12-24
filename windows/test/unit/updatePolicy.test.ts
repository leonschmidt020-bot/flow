import { describe, expect, it } from 'vitest';
import { loopbackFeed, mayInstallNow, RETRY_MS, type UpdateMoment } from '../../src/main/updatePolicy';

const m = (o: Partial<UpdateMoment> = {}): UpdateMoment => ({ ready: '0.6.4', attempt: null, now: 1e12, idleSec: 0, uptimeSec: 3600, used: true, busy: false, hubOpen: false, ...o });

describe('update policy', () => {
  it('installs when the PC is not being used', () => {
    expect(mayInstallNow(m({ idleSec: 119 }))).toBe(false);
    expect(mayInstallNow(m({ idleSec: 120 }))).toBe(true);
  });
  it('installs right after the start, before Flow was used', () => {
    expect(mayInstallNow(m({ uptimeSec: 40, used: false, idleSec: 3 }))).toBe(true);
    expect(mayInstallNow(m({ uptimeSec: 40, used: false, idleSec: 0 }))).toBe(false); // typing right now
    expect(mayInstallNow(m({ uptimeSec: 40, used: true, idleSec: 3 }))).toBe(false);
    expect(mayInstallNow(m({ uptimeSec: 181, used: false, idleSec: 3 }))).toBe(false);
  });
  it('never without a download, while busy or with the window open', () => {
    for (const o of [{ ready: null }, { busy: true }, { hubOpen: true }]) expect(mayInstallNow(m({ idleSec: 9999, ...o }))).toBe(false);
  });
  it('no restart loop: the same version is tried once a day, a newer one at once', () => {
    const now = 1e12;
    expect(mayInstallNow(m({ idleSec: 999, now, attempt: { version: '0.6.4', at: now - 60_000 } }))).toBe(false);
    expect(mayInstallNow(m({ idleSec: 999, now, attempt: { version: '0.6.4', at: now - RETRY_MS } }))).toBe(true);
    expect(mayInstallNow(m({ idleSec: 999, now, attempt: { version: '0.6.3', at: now - 60_000 } }))).toBe(true);
  });
  it('test feed only from this PC', () => {
    expect(loopbackFeed('http://127.0.0.1:8765/')).toBe('http://127.0.0.1:8765/');
    for (const u of [undefined, '', 'https://example.com/', 'http://127.0.0.1.example.com:80/', 'http://127.0.0.1:80@example.com/', 'http://localhost:1/']) expect(loopbackFeed(u)).toBeNull();
  });
});
