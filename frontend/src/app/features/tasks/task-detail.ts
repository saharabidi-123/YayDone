import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Task } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { CategoryService } from '../../core/services/category.service';
import { TaskService } from '../../core/services/task.service';
import { ToastService } from '../../core/services/toast.service';
import { apiErrorMessage } from '../../core/utils/api-error';
import { todayKey } from '../../core/utils/dates';
import { Cat } from '../../shared/components/cat/cat';
import { DueLabelPipe } from '../../shared/pipes/due-label.pipe';
import { TaskActions } from './task-actions';

/** Détail d'une tâche (/tasks/:id) : informations, cocher, catégorie, modifier, supprimer. */
@Component({
  selector: 'yd-task-detail',
  imports: [RouterLink, DatePipe, TitleCasePipe, FormsModule, Cat, DueLabelPipe],
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.scss',
})
export class TaskDetail {
  private readonly taskService = inject(TaskService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly actions = inject(TaskActions);
  protected readonly categories = inject(CategoryService).categories;

  /** Paramètre de route :id. */
  readonly id = input.required<string>();

  protected readonly task = signal<Task | null>(null);
  protected readonly error = signal<string | null>(null);

  private readonly me = computed(() => this.auth.user()?.id);
  protected readonly isAssignee = computed(() => this.task()?.userId === this.me());
  protected readonly isProjectOwner = computed(() => this.task()?.project?.ownerId === this.me());
  protected readonly canEdit = computed(() => {
    const t = this.task();
    return !!t && (t.project ? this.isProjectOwner() : this.isAssignee());
  });
  protected readonly inMyList = computed(() => this.isAssignee() && ['TODO', 'DONE'].includes(this.task()!.status));
  protected readonly isOverdue = computed(() => {
    const t = this.task();
    return !!t && t.status === 'TODO' && !!t.dueDate && t.dueDate < todayKey();
  });
  protected readonly mood = computed(() => {
    const t = this.task();
    if (!t) return 'curious' as const;
    if (t.status === 'DONE') return 'happy' as const;
    if (this.isOverdue()) return 'encouraging' as const;
    return 'idle' as const;
  });

  protected readonly statusLabels: Record<Task['status'], string> = {
    SUGGESTED: '💡 Suggested',
    PROPOSED: '📨 Waiting for acceptance',
    TODO: '⏳ To do',
    DONE: '✅ Done',
    REFUSED: '🙅 Declined',
  };

  constructor() {
    effect(() => {
      this.error.set(null);
      this.taskService.getById(Number(this.id())).subscribe({
        next: (t) => this.task.set(t),
        error: (err) => this.error.set(apiErrorMessage(err)),
      });
    });
  }

  protected toggle(): void {
    const t = this.task()!;
    this.taskService.toggle(t);
    // la page affiche le nouvel état tout de suite
    this.task.set({ ...t, status: t.status === 'DONE' ? 'TODO' : 'DONE', completedAt: t.status === 'DONE' ? null : new Date().toISOString() });
  }

  protected changeCategory(value: string): void {
    const t = this.task()!;
    this.taskService.setCategory(t.id, value ? Number(value) : null).subscribe({
      next: (updated) => {
        this.task.set(updated);
        this.toast.success('Label updated');
      },
      error: (err) => this.toast.error("Couldn't change the label", apiErrorMessage(err)),
    });
  }

  protected async remove(): Promise<void> {
    if (await this.actions.delete(this.task()!)) this.router.navigateByUrl('/tasks');
  }
}
