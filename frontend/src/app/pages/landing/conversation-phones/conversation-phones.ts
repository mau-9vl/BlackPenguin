import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  QueryList,
  ViewChildren,
} from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-conversation-phones',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './conversation-phones.html',
  styleUrl: './conversation-phones.scss',
})
export class ConversationPhonesComponent {
  @ViewChildren('phonePreview') private phonePreviews!: QueryList<ElementRef<HTMLElement>>;
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const phones = this.phonePreviews.map((phone) => phone.nativeElement);
      if (typeof IntersectionObserver === 'undefined') {
        phones.forEach((phone) => phone.classList.add('is-playing'));
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) =>
            entry.target.classList.toggle('is-playing', entry.isIntersecting),
          );
        },
        { threshold: 0.2 },
      );
      phones.forEach((phone) => observer.observe(phone));
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  readonly conversations: {
    device: string;
    channel: string;
    name: string;
    initials: string;
    time: string;
    meeting: string;
    location: string;
    messages: { buyer: boolean; text: string; floorPlan?: string }[];
  }[] = [
    {
      device: 'iPhone',
      channel: 'SMS',
      name: 'Oakline Residences',
      initials: 'OR',
      time: '9:41',
      meeting: 'Tomorrow · 3:00 PM',
      location: 'Oakline sales gallery',
      messages: [
        { buyer: true, text: 'Hi! Do you have any two-bedroom homes?' },
        {
          buyer: false,
          text: 'Hi Alex, I’m the BlackPenguin AI assistant. Yes—would you prefer a balcony or a garden?',
        },
        { buyer: true, text: 'A balcony. Can I come tomorrow?' },
        {
          buyer: false,
          text: 'Absolutely. I can arrange a tour at 11 AM or 3 PM. Which works for you?',
        },
        { buyer: true, text: '3 PM would be great.' },
        { buyer: false, text: 'You’re booked! Your sales advisor will meet you at the gallery.' },
      ],
    },
    {
      device: 'Android',
      channel: 'WhatsApp',
      name: 'The Grove',
      initials: 'TG',
      time: '10:24',
      meeting: 'Saturday · 11:00 AM',
      location: 'The Grove welcome center',
      messages: [
        { buyer: true, text: 'Is there parking for an electric car?' },
        {
          buyer: false,
          text: 'Hi Sam! The Grove has EV-ready parking. Two or three bedrooms?',
        },
        { buyer: true, text: 'Three bedrooms. Could we see one Saturday?' },
        { buyer: false, text: 'Of course. Saturday at 11 AM?' },
        { buyer: true, text: 'Yes, perfect. Thank you!' },
        {
          buyer: false,
          text: 'All set! Here’s your floor plan.',
          floorPlan: '/marketing/the-grove-floor-plan-preview.png',
        },
      ],
    },
  ];
}
