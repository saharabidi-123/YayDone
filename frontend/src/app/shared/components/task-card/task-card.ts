import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Task } from '../../../core/models/models';
import { todayKey } from '../../../core/utils/dates';
import { DueLabelPipe } from '../../pipes/due-label.pipe';

/**
 * Carte d'une tâche, réutilisée dans toutes les listes.
 *
 * Entrées (@Input via input()) : la tâche, le mode d'affichage, l'épinglage…
 * Sorties (@Output via output()) : les actions de l'utilisateur, que le parent traite.
 *   <yd-task-card [task]="t" (toggle)="tasks.toggle($event)" (remove)="onDelete($event)" />
 */
@Component({
  selector: 'yd-task-card',
  imports: [RouterLink, DueLabelPipe],
  templateUrl: './task-card.html',
  styleUrl: './task-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCard {
  // ---- entrées
  readonly task = input.required<Task>();
  /** 'todo' : carte cochable ; 'proposal' : boutons Accept / Decline ; 'readonly' : affichage seul. */
  readonly mode = input<'todo' | 'proposal' | 'readonly'>('todo');
  readonly pinned = input(false);
  readonly showProject = input(true);
  readonly canEdit = input(true);
  readonly canDelete = input(true);

  // ---- sorties
  readonly toggle = output<Task>();
  readonly remove = output<Task>();
  readonly pin = output<Task>();
  readonly accept = output<Task>();
  readonly decline = output<Task>();

  protected readonly isDone = computed(() => this.task().status === 'DONE');
  protected readonly isOverdue = computed(() => {
    const t = this.task();
    return t.status === 'TODO' && !!t.dueDate && t.dueDate < todayKey();
  });
  protected readonly priorityLabel = computed(
    () => ({ HIGH: 'High', MEDIUM: 'Medium', LOW: 'Low' })[this.task().priority],
  );
}
