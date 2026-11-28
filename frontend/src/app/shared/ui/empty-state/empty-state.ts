import { Component, Input } from '@angular/core';
@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `<div class="empty-state">
    <span class="material-symbols-outlined" aria-hidden="true">{{ icon }}</span>
    <h3>{{ title }}</h3>
    <p>{{ detail }}</p>
    <ng-content></ng-content>
  </div>`,
  styles: [
    `
      :host {
        display: block;
      }
      .empty-state {
        padding: 40px 24px;
        text-align: center;
      }
      .material-symbols-outlined {
        font-size: 28px;
        color: var(--app-muted);
      }
      h3 {
        margin: 12px 0 6px;
        font-size: 14px;
        font-weight: 600;
        color: var(--app-ink);
      }
      p {
        max-width: 390px;
        margin: 0 auto 16px;
        font-size: 13px;
        line-height: 1.6;
        color: var(--app-muted);
      }
    `,
  ],
})
export class EmptyStateComponent {
  @Input() icon = 'inbox';
  @Input() title = '';
  @Input() detail = '';
}
