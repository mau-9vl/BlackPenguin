import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { Dashboard } from './dashboard';
import { DashboardService } from './dashboard.service';
const metrics = {
  projects: { active: 2 },
  leads: { current_month: 12 },
  ai_interactions: { current_month: 30 },
  generated_at: '2026-11-24T20:00:00',
  sales: { assigned_leads: 4, appointments_today: 2, upcoming_appointments: 3 },
};
function setup(role: string, failed = false) {
  const service = {
    getStats: vi.fn(() => (failed ? throwError(() => new Error('offline')) : of(metrics))),
    getLeads: vi.fn(() =>
      of([
        { id: 'a', funnel_stage: 'qualified', platform: 'meta' },
        { id: 'b', funnel_stage: 'new', platform: 'manual' },
      ]),
    ),
    getSetupProgress: vi.fn(() =>
      of({ steps: [], is_complete: false, next_url: '/app/projects', current_step: 'project' }),
    ),
  };
  TestBed.configureTestingModule({
    imports: [Dashboard],
    providers: [provideRouter([]), { provide: DashboardService, useValue: service }],
  });
  const fixture = TestBed.createComponent(Dashboard);
  fixture.componentInstance.role = role;
  fixture.detectChanges();
  return { fixture, service, component: fixture.componentInstance };
}
describe('Client dashboard', () => {
  it('uses API metrics and separates current stages from monthly counts', () => {
    const { component, fixture } = setup('admin');
    expect(component.stats.leads_count).toBe(12);
    expect(component.qualifiedCount).toBe(1);
    expect(component.leadSources).toEqual([
      { label: 'Meta', count: 1 },
      { label: 'Manual', count: 1 },
    ]);
    expect(component.generatedAt).toBe('2026-11-24T20:00:00Z');
    expect(fixture.nativeElement.textContent).toContain('Qualified leads');
  });
  it('does not request manager-only data for sales roles', () => {
    const { component, service, fixture } = setup('sales');
    expect(service.getLeads).not.toHaveBeenCalled();
    expect(service.getSetupProgress).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Assigned leads');
    expect(component.stats.sales?.assigned_leads).toBe(4);
  });
  it('does not misrepresent unavailable metrics as zero activity', () => {
    const { fixture, component } = setup('mkt', true);
    expect(component.loadError).toBe(true);
    expect(fixture.nativeElement.querySelector('app-metric strong')?.textContent).toContain('—');
    expect(fixture.nativeElement.textContent).toContain('Retry metrics');
  });
});
