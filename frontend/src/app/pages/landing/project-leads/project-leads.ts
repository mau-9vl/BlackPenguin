import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-project-leads',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './project-leads.html',
  styleUrl: './project-leads.scss',
})
export class ProjectLeadsComponent {
  readonly leads = [
    {
      name: 'Sofia Martinez',
      interest: 'Interested in a penthouse',
      detail: 'Private tour · Tomorrow, 11:00 AM',
      stage: 'Tour booked',
    },
    {
      name: 'James Carter',
      interest: 'Looking for a two-bedroom home',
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
      interest: 'Looking for a three-bedroom home',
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
