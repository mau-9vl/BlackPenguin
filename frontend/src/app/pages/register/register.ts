import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth';
import { ToastService } from '../../core/services/toast';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class RegisterComponent {
  form = { fullName: '', email: '', password: '', confirmPassword: '' };
  isSubmitting = false;
  currentLang: string = 'en';

  constructor(
    private router: Router,
    private translate: TranslateService,
    private authService: AuthService,
    private toastService: ToastService,
  ) {
    this.currentLang = 'en';
    this.translate.use('en');
    if (typeof localStorage !== 'undefined') localStorage.setItem('bp_lang', 'en');
  }

  switchLanguage(lang: string) {
    if (lang !== 'en') return;
    this.translate.use(lang);
    this.currentLang = lang;
    localStorage.setItem('bp_lang', lang);
  }

  handleRegister() {
    if (this.form.password !== this.form.confirmPassword) return;

    this.isSubmitting = true;

    this.authService.registerAdmin(this.form).subscribe({
      // 🚀 SOLUCIÓN: Agregamos ": any" aquí
      next: (response: any) => {
        this.isSubmitting = false;
        this.toastService.showSuccess('Cuenta de administrador creada con éxito');
        this.router.navigate(['/login']);
      },
      // 🚀 SOLUCIÓN: Agregamos ": any" aquí
      error: (err: any) => {
        this.isSubmitting = false;
        this.toastService.showError(err.message);
      },
    });
  }
}
