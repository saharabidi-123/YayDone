import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { apiErrorMessage } from '../../core/utils/api-error';
import { Cat } from '../../shared/components/cat/cat';
import { matchFieldsValidator, notBlankValidator } from '../../shared/validators/validators';

@Component({
  selector: 'yd-signup',
  imports: [ReactiveFormsModule, RouterLink, Cat],
  templateUrl: './signup.html',
  styleUrl: './auth-layout.scss',
})
export class Signup {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100), notBlankValidator()]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    // Validateur personnalisé de groupe : les deux mots de passe doivent être identiques
    { validators: matchFieldsValidator('password', 'confirmPassword') },
  );

  protected readonly submitting = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.serverError.set(null);

    const { name, email, password } = this.form.getRawValue();
    this.auth.register(name.trim(), email, password).subscribe({
      next: ({ user }) => {
        this.toast.yay(`Welcome aboard, ${user.name.split(' ')[0]}! 🎉`, "Let's make today a little lighter.");
        this.router.navigateByUrl('/today');
      },
      error: (err) => {
        this.serverError.set(apiErrorMessage(err));
        this.submitting.set(false);
      },
    });
  }
}
