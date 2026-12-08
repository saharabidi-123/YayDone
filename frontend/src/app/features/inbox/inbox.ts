import { Component, inject } from '@angular/core';
import { Task } from '../../core/models/models';
import { TaskService } from '../../core/services/task.service';
import { ToastService } from '../../core/services/toast.service';
import { apiErrorMessage } from '../../core/utils/api-error';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { TaskCard } from '../../shared/components/task-card/task-card';

/** Propositions reçues : rien n'arrive dans la to-do list sans l'accord de l'utilisateur. */
@Component({
  selector: 'yd-inbox',
  imports: [TaskCard, EmptyState],
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Proposals</p>
          <h1>Inbox</h1>
          <p class="muted">Tasks people would love your help with. You decide — no pressure. 🌿</p>
        </div>
      </header>

      <div class="list">
        @for (task of taskService.proposals(); track task.id) {
          <yd-task-card [task]="task" mode="proposal" (accept)="accept($event)" (decline)="decline($event)" />
        } @empty {
          <yd-empty-state
            mood="sleeping"
            title="Inbox zero"
            message="No proposals right now. Nobody's bossing you around today ☁️"
          />
        }
      </div>
    </div>
  `,
  styleUrl: '../../shared/styles/_page.scss',
})
export class Inbox {
  protected readonly taskService = inject(TaskService);
  private readonly toast = inject(ToastService);

  constructor() {
    this.taskService.loadProposals();
  }

  protected accept(task: Task): void {
    this.taskService.accept(task).subscribe({
      next: () => this.toast.success('Added to your to-do list', task.title),
      error: (err) => this.toast.error("Couldn't accept", apiErrorMessage(err)),
    });
  }

  protected decline(task: Task): void {
    this.taskService.decline(task).subscribe({
      next: () => this.toast.info('Declined', `${task.createdByName} will see it in the project.`),
      error: (err) => this.toast.error("Couldn't decline", apiErrorMessage(err)),
    });
  }
}
