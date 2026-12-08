import { Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { apiErrorMessage } from '../../core/utils/api-error';
import { Cat } from '../../shared/components/cat/cat';

@Component({
  selector: 'yd-login',
  imports: [ReactiveFormsModule, RouterLink, Cat],
  templateUrl: './login.html',
  styleUrl: './auth-layout.scss',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  /** Page demandée avant la redirection vers /login (paramètre ?returnUrl=…). */
  readonly returnUrl = input<string>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected readonly submitting = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly showPassword = signal(false);

  protected useDemo(): void {
    this.form.setValue({ email: 'sahar@yaydone.dev', password: 'Demo1234!' });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.serverError.set(null);

    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: ({ user }) => {
        this.toast.success(`Welcome back, ${user.name.split(' ')[0]}! 👋`);
        this.router.navigateByUrl(this.returnUrl() || '/today');
      },
      error: (err) => {
        this.serverError.set(apiErrorMessage(err));
        this.submitting.set(false);
      },
    });
  }
}
