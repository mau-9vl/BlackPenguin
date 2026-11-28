import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LivingNetworkDirective } from '../product-journey/living-network.directive';

@Component({
  selector: 'app-product-showcase',
  standalone: true,
  imports: [CommonModule, LivingNetworkDirective],
  templateUrl: './product-showcase.html',
  styleUrl: './product-showcase.scss',
})
export class ProductShowcaseComponent {
  demoNoticeVisible = false;
  selectedAgent = 0;
  networkPaused = false;
  readonly agents = [
    {
      name: 'Project knowledge',
      short: 'Knowledge',
      x: 125,
      y: 115,
      detail: 'Brings project details, availability and property context into the conversation.',
    },
    {
      name: 'Buyer qualification',
      short: 'Qualify',
      x: 375,
      y: 115,
      detail: 'Understands buyer needs, preferences and readiness for the next step.',
    },
    {
      name: 'Conversation strategy',
      short: 'Conversation',
      x: 420,
      y: 265,
      detail: 'Helps shape relevant replies and a useful next question for each lead.',
    },
    {
      name: 'Follow-up',
      short: 'Follow-up',
      x: 330,
      y: 405,
      detail: 'Keeps the conversation moving with context from previous interactions.',
    },
    {
      name: 'Appointment coordination',
      short: 'Booking',
      x: 170,
      y: 405,
      detail: 'Connects a qualified conversation to an appointment and a team handoff.',
    },
    {
      name: 'Sales handoff',
      short: 'Handoff',
      x: 80,
      y: 265,
      detail: 'Shares buyer context with the sales team so the conversation continues naturally.',
    },
  ];
  readonly communities = [
    { x: 260, y: 220, light: '#fff9df', color: '#e99e10', dark: '#9f6810' },
    { x: 400, y: 245, light: '#fff9df', color: '#e4dcc2', dark: '#a39b82' },
    { x: 325, y: 375, light: '#d5d5ce', color: '#999996', dark: '#62615d' },
    { x: 165, y: 270, light: '#e8ab94', color: '#c45e49', dark: '#854332' },
    { x: 200, y: 365, light: '#a18c61', color: '#65502c', dark: '#322610' },
    { x: 365, y: 160, light: '#fff9df', color: '#e99e10', dark: '#b36e12' },
  ];
  // Uneven communities and peripheral branches reproduce a natural network map.
  readonly leads = Array.from({ length: 60 }, (_, index) => {
    const community = index % this.communities.length;
    const hub = this.communities[community];
    const local = Math.floor(index / this.communities.length);
    const theta = local * 2.399963 + community * 0.8;
    const spread = Math.sqrt(local / 9) * (community === 0 ? 98 : 66);
    const x = hub.x + Math.cos(theta) * spread * (1 + 0.2 * Math.sin(theta * 3));
    const y = hub.y + Math.sin(theta) * spread * (community === 0 ? 1.2 : 0.9);
    const nodes = this.agents.map((agent, role) => {
      const angle = (role * Math.PI) / 3 + index * 0.63 + Math.sin(role * 3 + index) * 0.35;
      const radius = 12 + ((index * 13 + role * 17) % 16);
      return { x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * radius, role };
    });
    const satellites = nodes.flatMap((node, role) =>
      [0, 1].map((i) => {
        const angle = (role * Math.PI) / 3 + index * 0.63 + (i ? 0.42 : -0.36);
        return {
          x: x + Math.cos(angle) * (25 + ((role * 11 + index * 7 + i * 13) % 18)),
          y: y + Math.sin(angle) * (25 + ((role * 11 + index * 7 + i * 13) % 18)),
          parent: node,
          r: 1 + (role % 3) * 0.5,
        };
      }),
    );
    const links = nodes.map((node, i) => ({
      x1: node.x,
      y1: node.y,
      x2: nodes[(i + 1) % nodes.length].x,
      y2: nodes[(i + 1) % nodes.length].y,
    }));
    return {
      x,
      y,
      community,
      label: 'Lead ' + String(index + 1).padStart(2, '0'),
      nodes,
      satellites,
      links,
    };
  });
  readonly networkConnections = this.leads
    .flatMap((lead, index) =>
      this.leads
        .map((other, target) => ({
          other,
          target,
          distance: Math.hypot(other.x - lead.x, other.y - lead.y),
        }))
        .filter((item) => item.target !== index)
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 3)
        .filter((item) => item.target > index)
        .map(({ other }, i) => ({
          x1: lead.nodes[i].x,
          y1: lead.nodes[i].y,
          x2: other.nodes[(i + 3) % 6].x,
          y2: other.nodes[(i + 3) % 6].y,
        })),
    )
    .concat(
      this.leads.flatMap((lead, index) =>
        this.leads
          .map((other, target) => ({
            other,
            target,
            distance: Math.hypot(other.x - lead.x, other.y - lead.y),
          }))
          .filter((item) => item.other.community !== lead.community)
          .sort((a, b) => a.distance - b.distance)
          .slice(0, 3)
          .filter((item) => item.target > index)
          .map(({ other }, i) => ({
            x1: lead.nodes[i].x,
            y1: lead.nodes[i].y,
            x2: other.nodes[(i + 3) % 6].x,
            y2: other.nodes[(i + 3) % 6].y,
          })),
      ),
    );
}
