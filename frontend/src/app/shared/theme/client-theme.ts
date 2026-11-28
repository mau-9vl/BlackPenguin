import { computed, Injectable, OnDestroy, signal } from '@angular/core';

export type ClientTheme = 'light' | 'dark' | 'system';

/** Appearance is a local preference; it never changes auth, tenant or server data. */
@Injectable({ providedIn: 'root' })
export class ClientThemeService implements OnDestroy {
  private readonly media =
    typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
  private readonly systemDark = signal(this.media?.matches ?? false);
  readonly preference = signal<ClientTheme>(this.savedPreference());
  readonly resolved = computed(() =>
    this.preference() === 'system' ? (this.systemDark() ? 'dark' : 'light') : this.preference(),
  );
  private readonly changed = (event: MediaQueryListEvent) => this.systemDark.set(event.matches);
  constructor() {
    this.media?.addEventListener?.('change', this.changed);
  }
  set(theme: ClientTheme): void {
    this.preference.set(theme);
    try {
      localStorage.setItem('bp_client_theme', theme);
    } catch {
      /* Theme still works without storage. */
    }
  }
  ngOnDestroy(): void {
    this.media?.removeEventListener?.('change', this.changed);
  }
  private savedPreference(): ClientTheme {
    try {
      const value = localStorage.getItem('bp_client_theme');
      return value === 'light' || value === 'dark' ? value : 'system';
    } catch {
      return 'system';
    }
  }
}
