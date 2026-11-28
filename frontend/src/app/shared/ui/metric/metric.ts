import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
@Component({
  selector: 'app-metric',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `<article [attr.aria-busy]="loading">
    <div class="metric-heading">
      <span *ngIf="icon" class="metric-icon material-symbols-outlined" aria-hidden="true">{{
        icon
      }}</span>
      <p>{{ label }}</p>
    </div>
    <div class="metric-value">
      <span *ngIf="loading; else metric" class="app-skeleton" aria-label="Loading metric"></span
      ><ng-template #metric
        ><strong>{{ unavailable ? '—' : (value | number) }}</strong></ng-template
      ><small>{{ unavailable ? 'Currently unavailable' : detail }}</small>
    </div>
    <a
      *ngIf="link"
      class="metric-link"
      [routerLink]="link"
      [attr.aria-label]="'View ' + label.toLowerCase()"
      >View details<span aria-hidden="true">↗</span></a
    >
  </article>`,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
      }
      article {
        height: 100%;
        padding: 20px 24px;
        border: 1px solid var(--app-card-border, var(--app-border));
        border-radius: 10px;
        background: var(--app-card-background, var(--app-surface));
        box-shadow: var(--app-card-shadow, none);
        backdrop-filter: var(--app-card-blur, none);
        -webkit-backdrop-filter: var(--app-card-blur, none);
      }
      p {
        margin: 0;
        color: var(--app-muted);
        font-size: 12px;
        font-weight: 500;
      }
      strong {
        display: block;
        margin: 12px 0 6px;
        font-size: 32px;
        line-height: 1.2;
        letter-spacing: -0.04em;
        font-weight: 600;
        color: var(--app-ink);
        font-variant-numeric: tabular-nums;
      }
      small {
        display: block;
        font-size: 12px;
        color: var(--app-muted);
      }
      .app-skeleton {
        margin: 16px 0 14px;
        width: 80px;
        height: 28px;
      }
    `,
  ],
})
export class MetricComponent {
  @Input() icon = '';
  @Input() link = '';
  @Input() label = '';
  @Input() detail = '';
  @Input() value = 0;
  @Input() loading = false;
  @Input() unavailable = false;
}
