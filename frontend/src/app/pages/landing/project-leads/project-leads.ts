import { CommonModule } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-project-leads',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './project-leads.html',
  styleUrl: './project-leads.scss',
})
export class ProjectLeadsComponent {
  readonly activeLead = signal(0);
  readonly uploadActive = signal(false);
  readonly campaignLeadCount = signal(847);
  private readonly menCount = signal(457);
  readonly menPercentage = computed(
    () => Math.round((this.menCount() / this.campaignLeadCount()) * 1000) / 10,
  );
  readonly womenPercentage = computed(() => Math.round((100 - this.menPercentage()) * 10) / 10);
  readonly conversationCount = signal(623);
  readonly bookingCount = signal(127);
  readonly conversationPulse = signal(false);
  readonly bookingPulse = signal(false);
  readonly arrivalSource = signal<string | null>(null);
  readonly arrivalPulse = signal(false);
  // Dot silhouette sampled from the supplied Meta symbol; pulse travels around its loops.
  private readonly metaDotRows = [
    '00000111100000111100000',
    '00011111110001111111000',
    '00111111111011100111100',
    '00111000011111000011100',
    '01110000001110000001110',
    '01110000001111000000110',
    '01110000011111000000111',
    '11100000011111100000111',
    '11100000111011100000111',
    '11100001110001110000111',
    '11100001110001111000111',
    '11100011100000111100111',
    '01111111000000011111110',
    '01111111000000001111110',
    '00011100000000000111100',
  ];
  readonly leadSources = [
    this.createSource('Meta', this.metaDotRows, 0),
    this.createSource(
      'Google',
      [
        '00000111111100000',
        '00011111111111000',
        '00111111111111000',
        '01111111111110000',
        '01111100000000000',
        '11111000000000000',
        '11110000000000000',
        '11110000011111111',
        '11110000011111111',
        '11110000011111111',
        '11110000000001111',
        '11111000000001111',
        '01111100000011110',
        '01111111111111110',
        '00111111111111100',
        '00011111111111000',
        '00000111111100000',
      ],
      1.2,
    ),
    this.createSource(
      'Email',
      [
        '11111111111111111111111',
        '11100000000000000000111',
        '11110000000000000001111',
        '11011100000000000011011',
        '11001110000000001110011',
        '11000011000000011100011',
        '11000001110000110000011',
        '11000011111011111000011',
        '11000110001111001100011',
        '11001100000100000110011',
        '11011100000000000011011',
        '11111000000000000001111',
        '11110000000000000000111',
        '11100000000000000000111',
        '11111111111111111111111',
      ],
      2.4,
    ),
  ];

  private createSource(name: string, rows: string[], phase: number) {
    const columns = rows[0].length;
    return {
      name,
      viewBox: `0 0 ${columns * 7} ${rows.length * 7}`,
      dots: rows.flatMap((row, y) =>
        [...row].map((cell, x) => ({
          x: x * 7 + 3.5,
          y: y * 7 + 3.5,
          lit: cell === '1',
          delay:
            -(6.5 / 1.5) +
            phase / 1.5 +
            ((Math.atan2(y - rows.length / 2, x - columns / 2) + Math.PI) / (2 * Math.PI)) *
              (6.5 / 1.5),
        })),
      ),
    };
  }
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
      let arrivalTimer: ReturnType<typeof setInterval> | undefined;
      let pulseTimer: ReturnType<typeof setTimeout> | undefined;
      let nextSource = 0;
      let arrivals = 0;
      const stopArrivals = () => {
        clearInterval(arrivalTimer);
        clearTimeout(pulseTimer);
        arrivalTimer = undefined;
        this.arrivalPulse.set(false);
        this.conversationPulse.set(false);
        this.bookingPulse.set(false);
      };
      const startArrivals = () => {
        if (arrivalTimer) return;
        arrivalTimer = setInterval(() => {
          if (document.hidden) return;
          this.arrivalSource.set(this.leadSources[nextSource].name);
          nextSource = (nextSource + 1) % this.leadSources.length;
          arrivals += 1;
          // Fictional incoming audience; conversations and bookings progress at different rates.
          if (arrivals % 7 < 4) this.menCount.update((count) => count + 1);
          this.campaignLeadCount.update((count) => count + 1);
          const conversationStarted = arrivals % 4 !== 0;
          const meetingBooked = arrivals % 6 === 0;
          if (conversationStarted) this.conversationCount.update((count) => count + 1);
          if (meetingBooked) this.bookingCount.update((count) => count + 1);
          this.conversationPulse.set(conversationStarted);
          this.bookingPulse.set(meetingBooked);
          this.arrivalPulse.set(true);
          pulseTimer = setTimeout(() => {
            this.arrivalPulse.set(false);
            this.conversationPulse.set(false);
            this.bookingPulse.set(false);
          }, 650);
        }, 2600);
      };
      const uploadObserver = new IntersectionObserver(
        ([entry]) => {
          const visible = !!entry?.isIntersecting;
          this.uploadActive.set(visible);
          if (visible) startArrivals();
          else stopArrivals();
        },
        { threshold: 0.1 },
      );
      uploadObserver.observe(this.host.nativeElement.querySelector('.meta-card')!);
      this.destroyRef.onDestroy(() => {
        stop();
        observer.disconnect();
        uploadObserver.disconnect();
        stopArrivals();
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
