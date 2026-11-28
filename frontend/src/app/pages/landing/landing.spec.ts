import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { LandingComponent } from './landing';
import { API_V1_URL } from '../../core/config/api.config';

describe('Public website conversion flow', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    TestBed.configureTestingModule({
      imports: [LandingComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
  });
  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    vi.unstubAllGlobals();
  });

  async function setup(email: string) {
    const fixture = TestBed.createComponent(LandingComponent);
    fixture.detectChanges();
    fixture.componentInstance.email = email;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('keeps demo requests on the existing waitlist API and shows success only after persistence', async () => {
    const fixture = await setup('designer@example.com');
    fixture.componentInstance.joinWaitlist();
    expect(fixture.componentInstance.showSuccess).toBe(false);
    const req = TestBed.inject(HttpTestingController).expectOne(`${API_V1_URL}/waitlist/`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'designer@example.com', language: 'en' });
    req.flush({ id: 'demo-request' });
    expect(fixture.componentInstance.showSuccess).toBe(true);
    expect(fixture.componentInstance.isSubmitting).toBe(false);
    expect(fixture.componentInstance.email).toBe('');
  });

  it('keeps duplicate requests recoverable without clearing the email', async () => {
    const fixture = await setup('existing@example.com');
    fixture.componentInstance.joinWaitlist();
    TestBed.inject(HttpTestingController)
      .expectOne(`${API_V1_URL}/waitlist/`)
      .flush({}, { status: 400, statusText: 'Bad Request' });
    expect(fixture.componentInstance.errorMessage).toContain('already on the waitlist');
    expect(fixture.componentInstance.email).toBe('existing@example.com');
    expect(fixture.componentInstance.isSubmitting).toBe(false);
  });

  it('does not submit malformed email or send a pending request twice', async () => {
    const fixture = await setup('not-an-email');
    fixture.componentInstance.joinWaitlist();
    TestBed.inject(HttpTestingController).expectNone(`${API_V1_URL}/waitlist/`);
    fixture.componentInstance.email = 'valid@example.com';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.componentInstance.joinWaitlist();
    fixture.componentInstance.joinWaitlist();
    TestBed.inject(HttpTestingController).expectOne(`${API_V1_URL}/waitlist/`).flush({});
  });

  it('preserves login and all three legal routes', async () => {
    const fixture = await setup('');
    const links = Array.from(fixture.nativeElement.querySelectorAll('a')).map((a: any) =>
      a.getAttribute('href'),
    );
    ['/login', '/legal/privacy', '/legal/terms', '/legal/data-deletion'].forEach((path) =>
      expect(links).toContain(path),
    );
    expect(fixture.nativeElement.querySelectorAll('h1')).toHaveLength(1);
    expect(fixture.nativeElement.querySelector('label[for="demo-email"]')).toBeTruthy();
  });
});
