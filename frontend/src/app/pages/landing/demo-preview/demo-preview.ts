import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-demo-preview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './demo-preview.html',
  styleUrl: './demo-preview.scss',
})
export class DemoPreviewComponent {
  @Input() videoSrc = '';
}
