import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Priority, ProjectDetail as Project, Task, TaskStatus } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { ToastService } from '../../core/services/toast.service';
import { apiErrorMessage } from '../../core/utils/api-error';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { TaskCard } from '../../shared/components/task-card/task-card';
import { futureDateValidator, notBlankValidator } from '../../shared/validators/validators';
import { TaskActions } from '../tasks/task-actions';

/**
 * Détail d'un projet (/projects/:id).
 * - Le propriétaire propose des tâches par email, traite les suggestions, voit tout.
 * - Un membre voit les tâches acceptées et peut suggérer des idées.
 */
@Component({
  selector: 'yd-project-detail',
  imports: [ReactiveFormsModule, RouterLink, NgTemplateOutlet, TaskCard, EmptyState],
  templateUrl: './project-detail.html',
  styleUrl: './project-detail.scss',
})
export class ProjectDetail {
  private readonly projectService = inject(ProjectService);
  protected readonly taskService = inject(TaskService);
  private readonly actions = inject(TaskActions);
  private readonly auth = inject(AuthService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  /** Paramètre de route :id. */
  readonly id = input.required<string>();

  protected readonly project = signal<Project | null>(null);
  protected readonly loadError = signal<string | null>(null);
  protected readonly me = computed(() => this.auth.user()?.id);
  protected readonly isOwner = computed(() => !!this.project()?.isOwner);

  // ---- tâches regroupées par statut
  private byStatus(status: TaskStatus) {
    return computed(() => this.project()?.tasks.filter((t) => t.status === status) ?? []);
  }
  protected readonly suggestions = this.byStatus('SUGGESTED');
  protected readonly inProgress = this.byStatus('TODO');
  protected readonly done = this.byStatus('DONE');
  protected readonly waiting = this.byStatus('PROPOSED');
  protected readonly declined = this.byStatus('REFUSED');

  /** Les personnes (hors propriétaire) qui ont accepté au moins une tâche. */
  protected readonly team = computed(() => {
    const ownerId = this.project()?.ownerId;
    const names = new Set<string>();
    for (const t of [...this.inProgress(), ...this.done()]) {
      if (t.assigneeName && t.userId !== ownerId) names.add(t.assigneeName);
    }
    return [...names];
  });

  // ---- formulaire « proposer » (propriétaire) / « suggérer » (membre)
  protected readonly showForm = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly priorities: Priority[] = ['LOW', 'MEDIUM', 'HIGH'];

  protected readonly taskForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150), notBlankValidator()]],
    description: ['', Validators.maxLength(1000)],
    priority: ['MEDIUM' as Priority],
    dueDate: ['', futureDateValidator()],
    assigneeEmail: [''],
  });

  // ---- approbation d'une suggestion : choisir la personne
  protected readonly approvingId = signal<number | null>(null);
  protected readonly approveForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });
  protected readonly approveEmail = this.approveForm.controls.email;

  constructor() {
    effect(() => this.load(Number(this.id())));
    // L'email du destinataire n'est obligatoire que pour le propriétaire (proposition).
    effect(() => {
      const email = this.taskForm.controls.assigneeEmail;
      email.setValidators(this.isOwner() ? [Validators.required, Validators.email] : []);
      email.updateValueAndValidity();
    });
  }

  private load(id: number): void {
    this.projectService.getById(id).subscribe({
      next: (p) => this.project.set(p),
      error: (err) => this.loadError.set(apiErrorMessage(err)),
    });
  }

  private reload(): void {
    this.load(Number(this.id()));
    this.projectService.load(); // compteurs de la liste des projets
  }

  // ---------------------------------------------------------------- projet
  protected async deleteProject(): Promise<void> {
    const p = this.project()!;
    const ok = await this.confirm.ask({
      title: `Delete "${p.name}"?`,
      message: 'All the tasks of this project will be deleted too, for everyone.',
      confirmLabel: 'Delete project',
    });
    if (!ok) return;
    this.projectService.delete(p.id).subscribe({
      next: () => {
        this.toast.success('Project deleted');
        this.taskService.load(); // ses tâches disparaissent aussi des listes
        this.router.navigateByUrl('/projects');
      },
      error: (err) => this.toast.error("Couldn't delete", apiErrorMessage(err)),
    });
  }

  // ---------------------------------------------------------------- proposer / suggérer
  protected openForm(): void {
    this.showForm.set(true);
    this.formError.set(null);
  }

  protected closeForm(): void {
    this.showForm.set(false);
    this.taskForm.reset();
  }

  protected assignToMe(): void {
    this.taskForm.controls.assigneeEmail.setValue(this.auth.user()?.email ?? '');
  }

  protected submitTask(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }
    const v = this.taskForm.getRawValue();
    const content = {
      title: v.title.trim(),
      description: v.description.trim() || null,
      priority: v.priority,
      dueDate: v.dueDate || null,
    };
    const projectId = this.project()!.id;
    const request = this.isOwner()
      ? this.projectService.proposeTask(projectId, { ...content, assigneeEmail: v.assigneeEmail.trim() })
      : this.projectService.suggestTask(projectId, content);

    this.saving.set(true);
    this.formError.set(null);
    request.subscribe({
      next: (task) => {
        if (task.status === 'TODO') {
          this.toast.success('Added to your own list', task.title);
          this.taskService.load();
        } else if (task.status === 'PROPOSED') {
          this.toast.success('Proposal sent 📨', `${task.assigneeName} can accept it from their inbox.`);
        } else {
          this.toast.success('Idea suggested 💡', 'The owner will have a look.');
        }
        this.saving.set(false);
        this.closeForm();
        this.reload();
      },
      error: (err) => {
        this.formError.set(apiErrorMessage(err));
        this.saving.set(false);
      },
    });
  }

  // ---------------------------------------------------------------- suggestions
  protected startApprove(task: Task): void {
    this.approvingId.set(task.id);
    this.approveEmail.reset(task.createdBy === this.me() ? (this.auth.user()?.email ?? '') : '');
  }

  protected approve(task: Task): void {
    if (this.approveEmail.invalid) {
      this.approveEmail.markAsTouched();
      return;
    }
    this.projectService.approveSuggestion(this.project()!.id, task.id, this.approveEmail.value.trim()).subscribe({
      next: (t) => {
        this.toast.success('Suggestion approved', t.status === 'TODO' ? 'Added to your list.' : `Proposed to ${t.assigneeName}.`);
        if (t.status === 'TODO') this.taskService.load();
        this.approvingId.set(null);
        this.reload();
      },
      error: (err) => this.toast.error("Couldn't approve", apiErrorMessage(err)),
    });
  }

  protected reject(task: Task): void {
    this.projectService.rejectSuggestion(this.project()!.id, task.id).subscribe({
      next: () => {
        this.toast.info('Suggestion declined');
        this.reload();
      },
      error: (err) => this.toast.error("Couldn't decline", apiErrorMessage(err)),
    });
  }

  // ---------------------------------------------------------------- tâches
  protected isMine(task: Task): boolean {
    return task.userId === this.me();
  }

  protected toggle(task: Task): void {
    this.taskService.toggle(task);
    const status: TaskStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
    this.project.update((p) =>
      p ? { ...p, tasks: p.tasks.map((t) => (t.id === task.id ? { ...t, status } : t)) } : p,
    );
  }

  protected async remove(task: Task): Promise<void> {
    if (await this.actions.delete(task)) this.reload();
  }
}
