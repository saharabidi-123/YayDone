import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Priority, Task, TaskInput } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { CategoryService } from '../../core/services/category.service';
import { TaskService } from '../../core/services/task.service';
import { ToastService } from '../../core/services/toast.service';
import { apiErrorMessage } from '../../core/utils/api-error';
import { Cat } from '../../shared/components/cat/cat';
import { futureDateValidator, notBlankValidator } from '../../shared/validators/validators';

/**
 * Formulaire réactif de création (/tasks/new) et de modification (/tasks/:id/edit).
 * Le paramètre de route :id arrive directement dans l'input() « id »
 * (grâce à withComponentInputBinding dans app.config.ts).
 */
@Component({
  selector: 'yd-task-form',
  imports: [ReactiveFormsModule, RouterLink, Cat],
  templateUrl: './task-form.html',
  styleUrl: './task-form.scss',
})
export class TaskForm {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly taskService = inject(TaskService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly auth = inject(AuthService);
  protected readonly categories = inject(CategoryService).categories;

  /** Paramètre de route (absent en création). */
  readonly id = input<string>();
  protected readonly isEdit = computed(() => !!this.id());

  protected readonly task = signal<Task | null>(null);
  /** Tâche de projet : la catégorie appartient au destinataire, elle se choisit ailleurs. */
  protected readonly isProjectTask = computed(() => !!this.task()?.project);
  protected readonly loadError = signal<string | null>(null);
  protected readonly serverError = signal<string | null>(null);
  protected readonly saving = signal(false);

  protected readonly priorities: { value: Priority; label: string; hint: string }[] = [
    { value: 'LOW', label: 'Low', hint: 'whenever' },
    { value: 'MEDIUM', label: 'Medium', hint: 'soon-ish' },
    { value: 'HIGH', label: 'High', hint: 'matters' },
  ];

  protected readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150), notBlankValidator()]],
    description: ['', Validators.maxLength(1000)],
    priority: ['MEDIUM' as Priority],
    // Validateur personnalisé : pas d'échéance dans le passé (retiré en modification, voir plus bas)
    dueDate: ['', futureDateValidator()],
    categoryId: [''],
  });

  constructor() {
    // En modification : charger la tâche quand l'id est connu, puis remplir le formulaire.
    effect(() => {
      const id = this.id();
      if (!id) return;
      // Comme l'API : une échéance passée est permise en modification (corriger une tâche en retard).
      this.form.controls.dueDate.clearValidators();
      this.form.controls.dueDate.updateValueAndValidity();

      this.taskService.getById(Number(id)).subscribe({
        next: (task) => {
          const isOwnerOfProject = task.project?.ownerId === this.auth.user()?.id;
          if (task.project && !isOwnerOfProject) {
            this.loadError.set('Only the project owner can edit this task.');
            return;
          }
          this.task.set(task);
          this.form.setValue({
            title: task.title,
            description: task.description ?? '',
            priority: task.priority,
            dueDate: task.dueDate ?? '',
            categoryId: task.category ? String(task.category.id) : '',
          });
        },
        error: (err) => this.loadError.set(apiErrorMessage(err)),
      });
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const input: TaskInput = {
      title: v.title.trim(),
      description: v.description.trim() || null,
      priority: v.priority,
      dueDate: v.dueDate || null,
      categoryId: v.categoryId ? Number(v.categoryId) : null,
    };

    this.saving.set(true);
    this.serverError.set(null);
    const request = this.isEdit()
      ? this.taskService.update(Number(this.id()), input)
      : this.taskService.create(input);

    request.subscribe({
      next: (task) => {
        if (this.isEdit()) this.toast.success('Task updated ✨');
        else this.toast.success('Task added', 'One step at a time 🐾');
        this.router.navigate(this.isEdit() ? ['/tasks', task.id] : ['/tasks']);
      },
      error: (err) => {
        this.serverError.set(apiErrorMessage(err));
        this.saving.set(false);
      },
    });
  }
}
