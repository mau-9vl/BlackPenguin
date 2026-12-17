import { ProjectLeadsComponent } from './project-leads/project-leads';
import { ConversationPhonesComponent } from './conversation-phones/conversation-phones';
import { LandingDetailsComponent } from './landing-details/landing-details';
import { ProductJourneyComponent } from './product-journey/product-journey';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  ViewChild,
  ViewChildren,
  QueryList,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { API_V1_URL } from '../../core/config/api.config';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ProductJourneyComponent,
    ConversationPhonesComponent,
    LandingDetailsComponent,
    ProjectLeadsComponent,
  ],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class LandingComponent implements AfterViewInit, OnDestroy {
  readonly headerScrolled = signal(typeof window !== 'undefined' && window.scrollY > 24);

  @HostListener('window:scroll')
  updateHeaderBackground(): void {
    this.headerScrolled.set(window.scrollY > 24);
  }

  readonly backgroundVideoSrc =
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260403_050628_c4e32401-fab4-4a27-b7a8-6e9291cd5959.mp4';
  backgroundMotionAllowed =
    typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  backgroundPaused = false;
  @ViewChild('heroVideo') heroVideo?: ElementRef<HTMLVideoElement>;
  private heroSegmentStart = 0;
  private heroSegmentEnd = 0;
  email = '';
  isSubmitting = false;
  showSuccess = false;
  errorMessage = '';
  isMobileMenuOpen = false;
  readonly year = new Date().getFullYear();
  @ViewChild('emailInput') emailInput?: ElementRef<HTMLInputElement>;
  @ViewChild('menuButton') menuButton?: ElementRef<HTMLButtonElement>;
  @ViewChildren('reveal') revealElements!: QueryList<ElementRef<HTMLElement>>;
  private observers: IntersectionObserver[] = [];
  private animations: Animation[] = [];
  private subscriptions = new Subscription();
  private destroyed = false;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,
  ) {}

  ngAfterViewInit(): void {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof IntersectionObserver !== 'undefined') {
      if (!reduced) {
        const reveals = new IntersectionObserver(
          (entries) => {
            entries
              .filter((entry) => entry.isIntersecting)
              .forEach((entry) => {
                const animation = (entry.target as HTMLElement).animate(
                  [
                    { opacity: 0, transform: 'translateY(20px)' },
                    { opacity: 1, transform: 'translateY(0)' },
                  ],
                  { duration: 650, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
                );
                this.animations.push(animation);
                reveals.unobserve(entry.target);
              });
          },
          { threshold: 0.12 },
        );
        this.revealElements.forEach((item) => reveals.observe(item.nativeElement));
        this.observers.push(reveals);
      }
    }
    this.subscriptions.add(
      this.route.fragment.subscribe((fragment) => {
        if (fragment) this.scrollToSection(fragment);
      }),
    );
  }

  syncHeroVideo(): void {
    const video = this.heroVideo?.nativeElement;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const half = video.duration / 2;
    const minutes = new Date().getHours() * 60 + new Date().getMinutes();
    const daytime = minutes >= 360 && minutes <= 1020;
    this.heroSegmentStart = (daytime ? 0 : half) + Math.max(1, half * 0.08);
    this.heroSegmentEnd = daytime ? half : video.duration;
    video.currentTime = this.heroSegmentStart;
    if (!this.backgroundPaused) void video.play().catch(() => {});
  }

  loopHeroVideo(): void {
    const video = this.heroVideo?.nativeElement;
    if (!video || !this.heroSegmentEnd || this.backgroundPaused) return;
    if (video.currentTime >= this.heroSegmentEnd - 0.15) {
      video.currentTime = this.heroSegmentStart;
      void video.play().catch(() => {});
    }
  }

  toggleHeroMotion(): void {
    this.backgroundPaused = !this.backgroundPaused;
    const video = this.heroVideo?.nativeElement;
    if (this.backgroundPaused) video?.pause();
    else if (video) void video.play().catch(() => {});
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }
  @HostListener('document:keydown.escape')
  closeMobileMenu(): void {
    if (!this.isMobileMenuOpen) return;
    this.isMobileMenuOpen = false;
    this.menuButton?.nativeElement.focus();
  }
  scrollToSection(id: string): void {
    this.isMobileMenuOpen = false;
    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
      block: 'start',
    });
  }
  requestDemo(): void {
    this.scrollToSection('waitlist');
    this.emailInput?.nativeElement.focus({ preventScroll: true });
  }
  joinWaitlist(): void {
    const email = this.email.trim();
    if (this.isSubmitting || !email || !this.emailInput?.nativeElement.checkValidity()) return;
    this.isSubmitting = true;
    this.showSuccess = false;
    this.errorMessage = '';
    this.subscriptions.add(
      this.http.post(`${API_V1_URL}/waitlist/`, { email, language: 'en' }).subscribe({
        next: () => {
          if (this.destroyed) return;
          this.isSubmitting = false;
          this.showSuccess = true;
          this.email = '';
          this.cdr.markForCheck();
        },
        error: (error) => {
          if (this.destroyed) return;
          this.isSubmitting = false;
          this.errorMessage =
            error.status === 400
              ? 'This email is already on the waitlist. Please use another email address.'
              : 'Your request could not be sent. Please try again.';
          this.cdr.markForCheck();
        },
      }),
    );
  }
  ngOnDestroy(): void {
    this.destroyed = true;
    this.observers.forEach((observer) => observer.disconnect());
    this.animations.forEach((animation) => animation.cancel());
    this.subscriptions.unsubscribe();
  }
}
