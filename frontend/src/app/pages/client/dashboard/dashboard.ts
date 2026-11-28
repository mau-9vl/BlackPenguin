import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import {
  DashboardService,
  DashboardStats,
  DashboardLead,
  SetupProgress,
} from './dashboard.service';
import { MetricComponent } from '../../../shared/ui/metric/metric';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, MetricComponent, EmptyStateComponent],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss'],
})
export class Dashboard implements OnInit, OnDestroy {
  role = typeof localStorage === 'undefined' ? '' : localStorage.getItem('bp_role') || '';
  isLoading = true;
  loadError = false;
  stats = {
    projects_count: 0,
    leads_count: 0,
    ai_interactions_count: 0,
    sales: null as DashboardStats['sales'] | null,
  };
  generatedAt = '';
  leads: DashboardLead[] = [];
  insightsLoading = true;
  insightsError = false;
  setup: SetupProgress | null = null;
  setupLoading = true;
  setupError = false;
  private readonly requests = new Subscription();
  private metricsRequest?: Subscription;
  private leadsRequest?: Subscription;
  private setupRequest?: Subscription;
  get isManager(): boolean {
    return ['admin', 'assistant'].includes(this.role);
  }
  get qualifiedCount(): number {
    return this.leads.filter((lead) => lead.funnel_stage === 'qualified').length;
  }
  get stageDistribution(): { label: string; count: number }[] {
    const known = ['new', 'contacted', 'qualified', 'appointment_set', 'closed', 'lost'];
    const labels = ['New', 'Contacted', 'Qualified', 'Appointment set', 'Closed', 'Lost'];
    const rows = known.map((stage, i) => ({
      label: labels[i],
      count: this.leads.filter((lead) => lead.funnel_stage === stage).length,
    }));
    const other = this.leads.filter((lead) => !known.includes(lead.funnel_stage || '')).length;
    return other ? [...rows, { label: 'Other / not set', count: other }] : rows;
  }
  get leadSources(): { label: string; count: number }[] {
    const counts = new Map<string, number>();
    for (const lead of this.leads) {
      const key = lead.platform || 'Not set';
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return Array.from(counts, ([key, count]) => ({
      label:
        ({ meta: 'Meta', manual: 'Manual', simulation: 'Simulation' } as Record<string, string>)[
          key
        ] || key,
      count,
    }));
  }
  get stageChartDescription(): string {
    return (
      'Current lead stages. ' +
      this.stageDistribution.map((stage) => stage.label + ': ' + stage.count).join('. ')
    );
  }
  constructor(
    private dashboardService: DashboardService,
    private cdr: ChangeDetectorRef,
    private router: Router,
  ) {}
  ngOnInit(): void {
    this.loadStats();
    if (this.isManager) {
      this.loadInsights();
      this.loadSetup();
    }
  }
  routeLink(url: string) {
    return this.router.parseUrl(url);
  }
  loadStats(): void {
    this.metricsRequest?.unsubscribe();
    this.isLoading = true;
    this.loadError = false;
    this.metricsRequest = this.dashboardService.getStats().subscribe({
      next: (data) => {
        this.stats = {
          projects_count: data.projects.active,
          leads_count: data.leads.current_month,
          ai_interactions_count: data.ai_interactions.current_month,
          sales: data.sales || null,
        };
        this.generatedAt = /(?:Z|[+-]\d{2}:?\d{2})$/.test(data.generated_at)
          ? data.generated_at
          : data.generated_at + 'Z';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.isLoading = false;
        this.loadError = true;
        this.cdr.markForCheck();
      },
    });
    this.requests.add(this.metricsRequest);
  }
  loadInsights(): void {
    if (!this.isManager) return;
    this.leadsRequest?.unsubscribe();
    this.insightsLoading = true;
    this.insightsError = false;
    this.leadsRequest = this.dashboardService.getLeads().subscribe({
      next: (rows) => {
        this.leads = rows || [];
        this.insightsLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.insightsLoading = false;
        this.insightsError = true;
        this.cdr.markForCheck();
      },
    });
    this.requests.add(this.leadsRequest);
  }
  loadSetup(): void {
    if (!this.isManager) return;
    this.setupRequest?.unsubscribe();
    this.setupLoading = true;
    this.setupError = false;
    this.setupRequest = this.dashboardService.getSetupProgress().subscribe({
      next: (value) => {
        this.setup = value;
        this.setupLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.setupLoading = false;
        this.setupError = true;
        this.cdr.markForCheck();
      },
    });
    this.requests.add(this.setupRequest);
  }
  ngOnDestroy(): void {
    this.requests.unsubscribe();
  }
}
