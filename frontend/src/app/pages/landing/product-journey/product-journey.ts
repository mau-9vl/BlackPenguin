import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-product-journey',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-journey.html',
  styleUrl: './product-journey.scss',
})
export class ProductJourneyComponent {
  readonly workflow = [
    {
      label: 'Capture',
      title: 'Every enquiry, in context.',
      description:
        'Connect Meta lead forms to the right project. Bring prospect details into a shared workspace, ready for the next conversation.',
      icon: '01',
    },
    {
      label: 'Qualify',
      title: 'A conversation with a purpose.',
      description:
        'Use project knowledge to answer questions, understand buyer needs, and keep qualification and conversation history together.',
      icon: '02',
    },
    {
      label: 'Book',
      title: 'The next step, connected.',
      description:
        'Coordinate property appointments and route the handoff to your sales team, with the context they need to continue.',
      icon: '03',
    },
  ];
}
