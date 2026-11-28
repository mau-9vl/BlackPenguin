import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { LoginComponent } from './login';
import { AuthService } from '../../core/services/auth';
import { ToastService } from '../../core/services/toast';

describe('Redesigned login integration', () => {
  const auth = {
    login: vi.fn(() => of({ role: 'admin' })),
    defaultRouteForRole: vi.fn(() => '/app/dashboard'),
    forgotPassword: vi.fn(() => of({})),
  };
  const toast = { showSuccess: vi.fn(), showError: vi.fn() };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [LoginComponent, TranslateModule.forRoot()],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }, { provide: ToastService, useValue: toast }],
    });
  });

  it('keeps the fork role-based redirect after sign-in', () => {
    const component = TestBed.createComponent(LoginComponent).componentInstance;
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    component.credentials = { email: 'demo@example.com', password: 'test-password' };
    component.handleLogin();
    expect(auth.login).toHaveBeenCalledWith(component.credentials);
    expect(auth.defaultRouteForRole).toHaveBeenCalledWith('admin');
    expect(navigate).toHaveBeenCalledWith('/app/dashboard', { replaceUrl: true });
  });

  it('keeps password reset connected to the auth service', () => {
    const component = TestBed.createComponent(LoginComponent).componentInstance;
    component.credentials.email = 'demo@example.com';
    component.requestPasswordReset();
    expect(auth.forgotPassword).toHaveBeenCalledWith('demo@example.com');
    expect(component.isResetting).toBe(false);
  });

  it('toggles visibility without changing the password', () => {
    const component = TestBed.createComponent(LoginComponent).componentInstance;
    component.credentials.password = 'test-password';
    component.togglePasswordVisibility();
    expect(component.showPassword).toBe(true);
    expect(component.credentials.password).toBe('test-password');
  });
});
