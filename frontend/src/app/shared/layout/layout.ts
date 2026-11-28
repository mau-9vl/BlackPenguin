import { ClientPageActions } from '../ui/client-page-actions';
import { ClientThemeService } from '../theme/client-theme';
import { AccountMenuComponent } from '../ui/account-menu/account-menu';
import {
  Component,
  OnDestroy,
  OnInit,
  ChangeDetectorRef,
  ElementRef,
  HostListener,
  ViewChild,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../core/services/auth';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { NavMotionDirective } from './nav-motion.directive';
import { API_V1_URL } from '../../core/config/api.config';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, NavMotionDirective, AccountMenuComponent],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class LayoutComponent implements OnInit, OnDestroy {
  readonly theme = inject(ClientThemeService);
  readonly pageActions = inject(ClientPageActions);
  sidebarCollapsed = true;
  backgroundPaused = false;
  mobileNavOpen = false;
  isCompact = typeof window !== 'undefined' && window.innerWidth < 900;
  @ViewChild('mobileNavTrigger') mobileNavTrigger?: ElementRef<HTMLButtonElement>;
  @ViewChild('clientAside') clientAside?: ElementRef<HTMLElement>;
  @HostListener('window:resize') onResize(): void {
    this.isCompact = window.innerWidth < 900;
    if (!this.isCompact) this.mobileNavOpen = false;
  }
  @HostListener('document:keydown.escape') dismissNavigation(): void {
    if (this.mobileNavOpen) {
      this.mobileNavOpen = false;
      this.cdr.detectChanges();
      this.mobileNavTrigger?.nativeElement.focus();
    }
  }
  openMobileNavigation(): void {
    this.mobileNavOpen = true;
    requestAnimationFrame(() =>
      this.clientAside?.nativeElement
        .querySelector<HTMLButtonElement>('.client-logo-toggle')
        ?.focus(),
    );
  }
  trapNavigationFocus(event: KeyboardEvent): void {
    if (!this.isCompact || !this.mobileNavOpen || event.key !== 'Tab') return;
    const nodes = Array.from(
      this.clientAside?.nativeElement.querySelectorAll<HTMLElement>(
        'a[href],button:not(:disabled)',
      ) || [],
    ).filter((node) => node.getClientRects().length && !node.closest('[inert]'));
    const first = nodes[0],
      last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
  toggleSidebar(): void {
    if (this.isCompact) {
      this.dismissNavigation();
      return;
    }
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }
  get pageTitle(): string {
    const path = this.router.url.split(/[?#]/)[0];
    if (/\/projects\/[^/]+\/onboarding/.test(path)) return 'Project setup';
    if (/\/projects\/[^/]+\/marketing/.test(path)) return 'Project marketing';
    if (/\/projects\/[^/]+\/sales-report/.test(path)) return 'Sales intelligence';
    if (/\/projects\/(?!new$)[^/]+/.test(path)) return 'Project overview';
    return (
      (
        {
          dashboard: 'Home',
          profile: 'My profile',
          company: 'Company profile',
          'company/onboarding': 'Company setup',
          projects: 'Projects',
          'projects/new': 'New project',
          users: 'Team',
          marketing: 'Marketing',
          leads: 'Leads',
          schedule: 'Schedule',
          agent: 'Conversations',
          notifications: 'Notifications',
        } as Record<string, string>
      )[path.replace('/app/', '')] || 'Workspace'
    );
  }
  get isProjectPage(): boolean {
    return this.router.url.startsWith('/app/projects/');
  }
  get isClientOnboarding(): boolean {
    return (
      this.isProjectOnboarding || this.router.url.split(/[?#]/)[0] === '/app/company/onboarding'
    );
  }
  get isProjectOnboarding(): boolean {
    return /^\/app\/projects\/[^/?]+\/onboarding\/?(?:[?#]|$)/.test(this.router.url || '');
  }
  userRole: string = '';
  currentLang: string = 'en';
  profile: any = null;
  notificationCount = 0;
  navSections = { workspace: false, operations: false };
  get currentNavSection(): 'workspace' | 'operations' | null {
    const path = this.router.url.split(/[?#]/)[0];
    if (/^\/app\/(company|projects|users)(\/|$)/.test(path)) return 'workspace';
    if (/^\/app\/(marketing|leads|agent|schedule)(\/|$)/.test(path)) return 'operations';
    return null;
  }

  selectNavigationPage(event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    if (!(event.target instanceof Element) || !event.target.closest('a[href]')) return;
    this.sidebarCollapsed = true;
    this.navSections = { workspace: false, operations: false };
    this.dismissNavigation();
    this.cdr.detectChanges();
    if (!this.isCompact && event.detail === 0) {
      this.clientAside?.nativeElement
        .querySelector<HTMLButtonElement>('.client-logo-toggle')
        ?.focus();
    }
  }

  toggleNavSection(section: 'workspace' | 'operations'): void {
    const open = this.sidebarCollapsed || !this.navSections[section];
    this.sidebarCollapsed = false;
    this.navSections = { workspace: false, operations: false };
    this.navSections[section] = open;
  }

  private notificationTimer?: ReturnType<typeof setInterval>;

  constructor(
    private router: Router,
    private authService: AuthService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
  ) {
    this.currentLang = 'en';
    this.translate.use(this.currentLang);
    if (typeof localStorage !== 'undefined') localStorage.setItem('bp_lang', 'en');

    // Escuchamos los cambios de ruta para refrescar el rol del usuario dinámicamente
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.userRole =
          typeof localStorage === 'undefined' ? '' : localStorage.getItem('bp_role') || '';
        this.mobileNavOpen = false;
        this.cdr.detectChanges();
      });
  }

  ngOnInit() {
    this.userRole =
      typeof localStorage === 'undefined' ? '' : localStorage.getItem('bp_role') || '';
    this.authService.getMyProfile().subscribe({
      next: (profile) => {
        this.profile = profile;
        this.userRole = profile.role || this.userRole;
        this.cdr.detectChanges();
      },
      error: () => {
        this.profile = null;
        this.cdr.detectChanges();
      },
    });
    if (this.userRole !== 'superadmin') {
      this.loadNotificationCount();
      this.notificationTimer = setInterval(() => this.loadNotificationCount(), 15000);
    }
  }

  ngOnDestroy(): void {
    if (this.notificationTimer) clearInterval(this.notificationTimer);
  }

  private loadNotificationCount(): void {
    this.http
      .get<{ count: number }>(`${API_V1_URL}/governance/notifications/unread-count`)
      .subscribe({
        next: (value) => {
          this.notificationCount = value.count || 0;
          this.cdr.detectChanges();
        },
      });
  }

  switchLanguage(lang: string) {
    if (lang !== 'en') return;
    this.translate.use(lang);
    this.currentLang = lang;
    if (typeof localStorage !== 'undefined') localStorage.setItem('bp_lang', lang);
  }

  get displayName(): string {
    return (
      [this.profile?.first_name, this.profile?.last_name].filter(Boolean).join(' ') ||
      this.profile?.email ||
      'Black Penguin user'
    );
  }

  get roleLabel(): string {
    return (
      (
        {
          superadmin: 'Black Penguin Administrator',
          admin: 'Company Administrator',
          assistant: 'Assistant',
          mkt: 'Marketing',
          sales: 'Sales',
        } as Record<string, string>
      )[this.userRole] || this.userRole
    );
  }

  get identityScope(): string {
    return this.userRole === 'superadmin'
      ? 'Black Penguin Platform'
      : this.profile?.company_name || 'Company workspace';
  }

  get initials(): string {
    const source = this.displayName.split(/\s+/).filter(Boolean);
    return (
      source
        .slice(0, 2)
        .map((value) => value[0]?.toUpperCase())
        .join('') || 'BP'
    );
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
