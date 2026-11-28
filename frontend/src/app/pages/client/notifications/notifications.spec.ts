import '@angular/compiler';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { NotificationsComponent } from './notifications';

describe('NotificationsComponent', () => {
  it('marks an unread notification before navigating to its safe internal action', () => {
    const http = {
      get: vi.fn().mockReturnValue(of([])),
      post: vi.fn().mockReturnValue(of({})),
    } as any;
    const router = { navigateByUrl: vi.fn() } as any;
    const component = new NotificationsComponent(http, router, { markForCheck: vi.fn() } as any);
    component.open({ id: 'notification-1', read_at: null, action_url: '/app/leads?lead=lead-1' });
    expect(http.post).toHaveBeenCalledWith(expect.stringContaining('/notification-1/read'), {});
    expect(router.navigateByUrl).toHaveBeenCalledWith('/app/leads?lead=lead-1');
  });
});

it('keeps a failed feed recoverable instead of implying there are no notifications', () => {
  const http = {
    get: vi
      .fn()
      .mockReturnValueOnce(throwError(() => new Error('offline')))
      .mockReturnValueOnce(of([{ id: 'notice' }])),
  };
  const component = new NotificationsComponent(
    http as any,
    {} as any,
    { markForCheck: vi.fn() } as any,
  );
  component.load();
  expect(component.loading).toBe(false);
  expect(component.error).toContain('retry');
  component.load();
  expect(component.error).toBe('');
  expect(component.items).toHaveLength(1);
});
