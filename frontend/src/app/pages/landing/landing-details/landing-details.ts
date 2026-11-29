import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CountUpDirective } from './count-up.directive';
import { ProductShowcaseComponent } from '../product-showcase/product-showcase';

@Component({
  selector: 'app-landing-details',
  standalone: true,
  imports: [CommonModule, CountUpDirective, ProductShowcaseComponent],
  templateUrl: './landing-details.html',
  styleUrl: './landing-details.scss',
})
export class LandingDetailsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('researchMark') researchMark?: ElementRef<HTMLElement>;
  markerDrawn = false;
  private observer?: IntersectionObserver;
  private readonly cdr = inject(ChangeDetectorRef);

  ngAfterViewInit(): void {
    const element = this.researchMark?.nativeElement;
    if (!element) return;
    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      this.markerDrawn = true;
      this.cdr.detectChanges();
      return;
    }
    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        this.markerDrawn = true;
        this.cdr.markForCheck();
        this.observer?.disconnect();
      },
      { threshold: 0.6 },
    );
    this.observer.observe(element);
  }
  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  @Input({ required: true }) section!: 'proof' | 'comparison' | 'partners';
}
