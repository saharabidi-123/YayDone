import { Injectable, inject } from '@angular/core';
import { Task } from '../../core/models/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { TaskService } from '../../core/services/task.service';
import { ToastService } from '../../core/services/toast.service';
import { apiErrorMessage } from '../../core/utils/api-error';

/** Actions sur une tâche partagées par plusieurs pages (supprimer avec confirmation…). */
@Injectable({ providedIn: 'root' })
export class TaskActions {
  private readonly tasks = inject(TaskService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  async delete(task: Task): Promise<boolean> {
    const ok = await this.confirm.ask({
      title: 'Delete this task?',
      message: `"${task.title}" will be gone for good.`,
      confirmLabel: 'Delete',
    });
    if (!ok) return false;

    return new Promise((resolve) => {
      this.tasks.delete(task.id).subscribe({
        next: () => {
          this.toast.success('Task deleted');
          resolve(true);
        },
        error: (err) => {
          this.toast.error("Couldn't delete the task", apiErrorMessage(err));
          resolve(false);
        },
      });
    });
  }
}
