import {
  AfterViewInit,
  Directive,
  ElementRef,
  Input,
  OnDestroy,
  Renderer2,
  inject,
} from '@angular/core';

/** A once-per-visit count-up; assistive text stays at the sourced final value. */
@Directive({ selector: '[appCountUp]', standalone: true })
export class CountUpDirective implements AfterViewInit, OnDestroy {
  @Input({ required: true }) appCountUp = 0;
  private readonly element = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private observer?: IntersectionObserver;
  private frame?: number;
  private media?: MediaQueryList;
  private readonly motionChanged = (event: MediaQueryListEvent) => {
    if (event.matches) this.finish();
  };

  ngAfterViewInit(): void {
    this.media =
      typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : undefined;
    if (this.media?.matches || typeof IntersectionObserver === 'undefined') {
      this.finish();
      return;
    }
    this.media?.addEventListener?.('change', this.motionChanged);
    this.render(0);
    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        this.observer?.disconnect();
        let started: number | undefined;
        const tick = (time: number) => {
          started ??= time;
          const progress = Math.min(1, (time - started) / 1400);
          this.render(Math.round(this.appCountUp * (1 - Math.pow(1 - progress, 3))));
          if (progress < 1) this.frame = requestAnimationFrame(tick);
          else this.finish();
        };
        this.frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    this.observer.observe(this.element.nativeElement);
  }
  private render(value: number): void {
    this.renderer.setProperty(this.element.nativeElement, 'textContent', String(value));
  }
  private finish(): void {
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    this.frame = undefined;
    this.observer?.disconnect();
    this.render(this.appCountUp);
  }
  ngOnDestroy(): void {
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    this.observer?.disconnect();
    this.media?.removeEventListener?.('change', this.motionChanged);
  }
}
