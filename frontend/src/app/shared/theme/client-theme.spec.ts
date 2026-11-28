import { afterEach, describe, expect, it, vi } from 'vitest';
import { ClientThemeService } from './client-theme';
afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.removeItem('bp_client_theme');
});
describe('Client appearance', () => {
  it('follows the system until a local preference overrides it', () => {
    let changed: ((event: any) => void) | undefined;
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: (_name: string, callback: any) => (changed = callback),
      removeEventListener: () => undefined,
    }));
    const service = new ClientThemeService();
    expect(service.resolved()).toBe('light');
    changed?.({ matches: true });
    expect(service.resolved()).toBe('dark');
    service.set('light');
    expect(service.resolved()).toBe('light');
    expect(localStorage.getItem('bp_client_theme')).toBe('light');
    service.set('system');
    expect(service.resolved()).toBe('dark');
    service.ngOnDestroy();
  });
  it('recovers from a stale local preference', () => {
    localStorage.setItem('bp_client_theme', 'invalid');
    const service = new ClientThemeService();
    expect(service.preference()).toBe('system');
    service.ngOnDestroy();
  });
});
