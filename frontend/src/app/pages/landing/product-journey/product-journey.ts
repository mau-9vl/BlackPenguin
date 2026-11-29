import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DemoPreviewComponent } from '../demo-preview/demo-preview';
@Component({
  selector: 'app-product-journey',
  standalone: true,
  imports: [CommonModule, DemoPreviewComponent],
  templateUrl: './product-journey.html',
  styleUrl: './product-journey.scss',
})
export class ProductJourneyComponent {
  readonly workflow = [
    {
      label: 'Project setup',
      title: 'Tell us about your project.',
      description:
        'Chat with our AI, share your website or project materials, and review what it learned.',
      icon: '01',
    },
    {
      label: 'Campaigns & calendar',
      title: 'Connect your campaigns and calendar.',
      description: 'Connect Meta lead forms and your team’s booking calendar.',
      icon: '02',
    },
    {
      label: 'Booking & handoff',
      title: 'See new meetings on your calendar.',
      description:
        'Black Penguin books meetings and tours and passes the conversation history to your team.',
      icon: '03',
    },
  ];
}
