import { AfterViewInit, DestroyRef, Directive, ElementRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

/** One shared highlight follows the current route, including nested pages. */
@Directive({ selector: '[appNavMotion]', standalone: true, host: { class: 'motion-nav' } })
export class NavMotionDirective implements AfterViewInit {
  private readonly nav: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private frame = 0;

  ngAfterViewInit(): void {
    const schedule = () => {
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(() => this.updateIndicator());
    };
    this.router.events.pipe(filter(event => event instanceof NavigationEnd), takeUntilDestroyed(this.destroyRef)).subscribe(schedule);
    const mutations = new MutationObserver(schedule);
    mutations.observe(this.nav, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'inert'] });
    const resize = new ResizeObserver(schedule);
    resize.observe(this.nav);
    this.nav.querySelectorAll('.client-nav-items').forEach(section => resize.observe(section));
    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(this.frame);
      mutations.disconnect();
      resize.disconnect();
    });
    schedule();
  }

  private updateIndicator(): void {
    const selected = this.nav.querySelector<HTMLElement>('a.is-active');
    const active = selected?.closest('[inert]') ? null : selected;
    this.nav.style.setProperty('--indicator-opacity', active ? '1' : '0');
    if (!active) return;
    this.nav.style.setProperty('--indicator-y', `${active.offsetTop}px`);
    this.nav.style.setProperty('--indicator-height', `${active.offsetHeight}px`);
  }
}
