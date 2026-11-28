import { TestBed } from '@angular/core/testing';
import { OnboardingFeedbackComponent } from './onboarding-feedback';

describe('Onboarding feedback', () => {
  it('announces real activity changes without inventing completion progress', () => {
    const fixture = TestBed.createComponent(OnboardingFeedbackComponent);
    fixture.componentRef.setInput('activity', 'uploading');
    fixture.detectChanges();
    const status = fixture.nativeElement.querySelector('[role="status"]');
    expect(status.textContent).toContain('Sending files for processing');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(fixture.nativeElement.querySelector('svg').getAttribute('aria-hidden')).toBe('true');
    fixture.componentRef.setInput('activity', 'processing');
    fixture.componentRef.setInput('title', 'Reading uploaded brochure');
    fixture.detectChanges();
    expect(status.textContent).toContain('Reading uploaded brochure');
    expect(status.textContent).not.toContain('Sending files');
    expect(status.textContent).not.toContain('%');
  });

  it('retains the backend message as plain text', () => {
    const fixture = TestBed.createComponent(OnboardingFeedbackComponent);
    fixture.componentRef.setInput('title', '<script>source detail</script>');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('script')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('<script>source detail</script>');
  });
});
