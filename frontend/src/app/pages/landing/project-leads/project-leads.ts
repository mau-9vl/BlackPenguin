import { CommonModule } from '@angular/common';
import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';

@Component({
  selector: 'app-project-leads',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './project-leads.html',
  styleUrl: './project-leads.scss',
})
export class ProjectLeadsComponent {
  readonly activeLead = signal(0);
  pointerActive = false;
  keyboardActive = false;
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let timer: ReturnType<typeof setInterval> | undefined;
      const stop = () => {
        clearInterval(timer);
        timer = undefined;
      };
      const start = () => {
        if (timer) return;
        timer = setInterval(() => {
          if (!document.hidden && !this.pointerActive && !this.keyboardActive) {
            this.activeLead.update((index) => (index + 1) % this.leads.length);
          }
        }, 6000);
      };
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) start();
          else stop();
        },
        { threshold: 0.2 },
      );
      observer.observe(this.host.nativeElement.querySelector('.lead-list')!);
      this.destroyRef.onDestroy(() => {
        stop();
        observer.disconnect();
      });
    });
  }

  highlightLead(index: number): void {
    this.activeLead.set(index);
  }

  readonly leads = [
    {
      name: 'Sofia Martinez',
      interest: 'Interested in a penthouse',
      detail: 'Private tour · Tomorrow, 11:00 AM',
      stage: 'Tour booked',
    },
    {
      name: 'James Carter',
      interest: 'Interested in a Type B apartment',
      detail: 'Balcony preferred · Budget $850k–$950k',
      stage: 'Qualified',
    },
    {
      name: 'Isabella Rivera',
      interest: 'Interested in an ocean-view apartment',
      detail: 'Sales meeting · Thursday, 2:30 PM',
      stage: 'Meeting booked',
    },
    {
      name: 'Daniel Brooks',
      interest: 'Exploring a penthouse investment',
      detail: 'Asked about availability and rental options',
      stage: 'In conversation',
    },
    {
      name: 'Camila Torres',
      interest: 'Interested in a Type C apartment',
      detail: 'Family home · Moving within six months',
      stage: 'Qualified',
    },
    {
      name: 'Ethan Wilson',
      interest: 'Interested in a Type A apartment',
      detail: 'Property tour · Friday, 4:00 PM',
      stage: 'Tour booked',
    },
  ];
}
