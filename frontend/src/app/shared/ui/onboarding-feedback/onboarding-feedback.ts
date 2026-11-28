import { Component, Input } from '@angular/core';

export type OnboardingActivity = 'loading' | 'uploading' | 'processing' | 'working';

/** Activity reflects request/source state; it never invents progress or elapsed stages. */
@Component({
  selector: 'app-onboarding-feedback',
  standalone: true,
  template: `
    <div class="feedback" role="status" aria-live="polite" aria-atomic="true" [attr.data-activity]="activity">
      <svg class="orb" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <circle class="orb-halo" cx="32" cy="32" r="27" />
        <g class="orb-orbits">
          <ellipse cx="32" cy="32" rx="25" ry="11" />
          <ellipse cx="32" cy="32" rx="25" ry="11" transform="rotate(60 32 32)" />
          <ellipse cx="32" cy="32" rx="25" ry="11" transform="rotate(120 32 32)" />
        </g>
        <circle class="orb-core" cx="32" cy="32" r="4" />
      </svg>
      <div class="feedback-copy">
        <p class="feedback-title">{{ title || defaultTitle }}</p>
        <p class="feedback-detail">{{ detail || defaultDetail }}</p>
      </div>
    </div>
  `,
  styleUrl: './onboarding-feedback.scss',
})
export class OnboardingFeedbackComponent {
  @Input() activity: OnboardingActivity = 'working';
  @Input() title = '';
  @Input() detail = '';

  get defaultTitle(): string {
    return {
      loading: 'Opening your onboarding workspace',
      uploading: 'Sending files for processing',
      processing: 'Analyzing your source',
      working: 'Working on your request',
    }[this.activity];
  }

  get defaultDetail(): string {
    return {
      loading: 'Loading your saved conversation and profile.',
      uploading: 'Please keep this page open until the upload finishes.',
      processing: 'Results will appear here when processing finishes. You can return later.',
      working: 'Waiting for the current request to finish. Your response will appear here.',
    }[this.activity];
  }
}
