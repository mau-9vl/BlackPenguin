import {
  afterNextRender,
  Directive,
  Injectable,
  OnDestroy,
  TemplateRef,
  ViewContainerRef,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class ClientPageActions {
  readonly template = signal<TemplateRef<unknown> | null>(null);
}

/** Render route-owned actions in the shared header without changing their bindings. */
@Directive({ selector: 'ng-template[appClientActions]', standalone: true })
export class ClientPageActionsDirective implements OnDestroy {
  private readonly actions = inject(ClientPageActions);
  private readonly template = inject<TemplateRef<unknown>>(TemplateRef);
  private readonly view = inject(ViewContainerRef);
  private readonly router = inject(Router);
  constructor() {
    afterNextRender(() => {
      if (this.router.url.startsWith('/app/')) this.actions.template.set(this.template);
      else this.view.createEmbeddedView(this.template);
    });
  }
  ngOnDestroy(): void {
    if (this.actions.template() === this.template) this.actions.template.set(null);
  }
}
