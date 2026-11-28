import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LayoutComponent } from './layout';
function makeLayout(url = '/app/dashboard') {
  const router = { url, events: of(), navigate: () => undefined };
  const component = TestBed.runInInjectionContext(
    () =>
      new LayoutComponent(
        router as any,
        {
          getMyProfile: () =>
            of({
              first_name: 'Taylor',
              last_name: 'Morgan',
              role: 'sales',
              company_name: 'Acme Homes',
            }),
        } as any,
        { use: () => undefined } as any,
        { detectChanges: () => undefined } as any,
        { get: () => of({ count: 0 }) } as any,
      ),
  );
  return { component, router };
}
beforeEach(() => TestBed.configureTestingModule({}));
afterEach(() => TestBed.resetTestingModule());
describe('Client layout', () => {
  it('shows server-backed name, role and company', () => {
    const { component } = makeLayout();
    component.ngOnInit();
    expect(component.displayName).toBe('Taylor Morgan');
    expect(component.roleLabel).toBe('Sales');
    expect(component.identityScope).toBe('Acme Homes');
    component.ngOnDestroy();
  });
  it('contains only project onboarding and labels nested project routes', () => {
    const { component, router } = makeLayout('/app/projects/project/onboarding');
    expect(component.isProjectOnboarding).toBe(true);
    expect(component.pageTitle).toBe('Project setup');
    router.url = '/app/projects/project/onboarding/?task=location';
    expect(component.isProjectOnboarding).toBe(true);
    for (const url of [
      '/app/projects',
      '/app/dashboard',
      '/app/schedule',
      '/app/projects/project',
    ]) {
      router.url = url;
      expect(component.isProjectOnboarding).toBe(false);
    }
  });
  it('keeps one navigation group open and restores labels from the collapsed rail', () => {
    const { component } = makeLayout();
    component.sidebarCollapsed = true;
    component.toggleNavSection('workspace');
    expect(component.sidebarCollapsed).toBe(false);
    expect(component.navSections).toEqual({ workspace: true, operations: false });
    component.toggleNavSection('operations');
    expect(component.navSections).toEqual({ workspace: false, operations: true });
    component.toggleNavSection('operations');
    expect(component.navSections).toEqual({ workspace: false, operations: false });
  });
  it('closes the mobile drawer and restores trigger focus', () => {
    const { component } = makeLayout();
    let focused = false;
    component.mobileNavTrigger = { nativeElement: { focus: () => (focused = true) } } as any;
    component.mobileNavOpen = true;
    component.dismissNavigation();
    expect(component.mobileNavOpen).toBe(false);
    expect(focused).toBe(true);
  });
});
