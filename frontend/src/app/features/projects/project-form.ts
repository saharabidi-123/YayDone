import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProjectService } from '../../core/services/project.service';
import { ToastService } from '../../core/services/toast.service';
import { apiErrorMessage } from '../../core/utils/api-error';
import { Cat } from '../../shared/components/cat/cat';
import { notBlankValidator } from '../../shared/validators/validators';

/**
 * Création (/projects/new) et modification (/projects/:id/edit) d'un projet.
 * La route d'édition est protégée par projectOwnerGuard.
 */
@Component({
  selector: 'yd-project-form',
  imports: [ReactiveFormsModule, RouterLink, Cat],
  templateUrl: './project-form.html',
  styleUrl: './project-form.scss',
})
export class ProjectForm {
  private readonly projectService = inject(ProjectService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly id = input<string>();
  protected readonly isEdit = computed(() => !!this.id());
  protected readonly serverError = signal<string | null>(null);
  protected readonly saving = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100), notBlankValidator()]],
    description: ['', Validators.maxLength(1000)],
  });

  constructor() {
    effect(() => {
      const id = this.id();
      if (!id) return;
      this.projectService.getById(Number(id)).subscribe({
        next: (p) => this.form.setValue({ name: p.name, description: p.description ?? '' }),
        error: (err) => this.serverError.set(apiErrorMessage(err)),
      });
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const input = { name: raw.name.trim(), description: raw.description.trim() || null };
    const request = this.isEdit()
      ? this.projectService.update(Number(this.id()), input)
      : this.projectService.create(input);

    this.saving.set(true);
    this.serverError.set(null);
    request.subscribe({
      next: (p) => {
        this.toast.success(this.isEdit() ? 'Project updated' : 'Project created 📁', p.name);
        this.router.navigate(['/projects', p.id]);
      },
      error: (err) => {
        this.serverError.set(apiErrorMessage(err));
        this.saving.set(false);
      },
    });
  }
}
