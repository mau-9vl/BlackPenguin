import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountMenuComponent } from './account-menu';

describe('Account menu interactions', () => {
  let fixture: ComponentFixture<AccountMenuComponent>;
  let menu: AccountMenuComponent;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AccountMenuComponent],
      providers: [provideRouter([])],
    });
    fixture = TestBed.createComponent(AccountMenuComponent);
    menu = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'Demo Administrator');
    fixture.componentRef.setInput('email', 'demo@example.com');
    fixture.detectChanges();
  });
  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
  });
  it('opens with arrow keys, navigates controls and returns focus on Escape', () => {
    const trigger = fixture.nativeElement.querySelector('.account-trigger') as HTMLButtonElement;
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    const first = fixture.nativeElement.querySelector('[aria-label="English"]');
    expect(document.activeElement).toBe(first);
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement?.getAttribute('href')).toBe('/app/profile');
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(menu.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });
  it('cancels a short sign-out press and emits only after a full hold', () => {
    vi.useFakeTimers();
    const emit = vi.spyOn(menu.signOut, 'emit');
    menu.show();
    menu.startHold();
    vi.advanceTimersByTime(800);
    menu.cancelHold();
    vi.advanceTimersByTime(1200);
    expect(emit).not.toHaveBeenCalled();
    menu.startHold();
    vi.advanceTimersByTime(1200);
    expect(emit).toHaveBeenCalledTimes(1);
    expect(menu.open).toBe(false);
    menu.startHold();
    vi.advanceTimersByTime(1200);
    expect(emit).toHaveBeenCalledTimes(1);
  });
  it('cancels a pending sign-out when the menu closes or the window loses focus', () => {
    vi.useFakeTimers();
    const emit = vi.spyOn(menu.signOut, 'emit');
    menu.show();
    menu.startHold();
    menu.close();
    vi.advanceTimersByTime(1200);
    menu.show();
    menu.startHold();
    menu.windowBlur();
    vi.advanceTimersByTime(1200);
    expect(emit).not.toHaveBeenCalled();
  });
});
