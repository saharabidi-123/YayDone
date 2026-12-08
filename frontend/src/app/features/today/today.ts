import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from '../../core/services/task.service';
import { Cat, CatMood } from '../../shared/components/cat/cat';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { ProgressRing } from '../../shared/components/progress-ring/progress-ring';
import { TaskCard } from '../../shared/components/task-card/task-card';
import { TaskActions } from '../tasks/task-actions';

const MESSAGES = [
  'Small steps still move you forward.',
  'Done is better than perfect.',
  "You don't have to do it all today.",
  'One tiny task can start a whole good day.',
  'Progress, not pressure.',
  'Rest is part of the plan too.',
  'Future you says thanks. 💛',
];

/**
 * Tableau de bord du jour : progression, « One thing that matters »,
 * tâches du jour et en retard, semaine en un coup d'œil.
 * Tout est dérivé des Signals du TaskService.
 */
@Component({
  selector: 'yd-today',
  imports: [RouterLink, DatePipe, Cat, EmptyState, ProgressRing, TaskCard],
  templateUrl: './today.html',
  styleUrl: './today.scss',
})
export class Today {
  protected readonly taskService = inject(TaskService);
  protected readonly actions = inject(TaskActions);
  protected readonly auth = inject(AuthService);

  protected readonly now = new Date();

  protected readonly greeting = computed(() => {
    const h = this.now.getHours();
    if (h < 5) return 'Still up';
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  });

  /** Le message change à chaque visite (et au clic sur le chat). */
  protected readonly messageIndex = signal(Math.floor(Math.random() * MESSAGES.length));
  protected readonly message = computed(() => MESSAGES[this.messageIndex()]);

  protected readonly mood = computed<CatMood>(() => {
    const ts = this.taskService;
    if (ts.todayTasks().length > 0 && ts.todayProgress() === 100) return 'happy';
    if (ts.overdue().length > 0) return 'encouraging';
    if (ts.todo().length === 0) return 'sleeping';
    return 'idle';
  });

  /** Tâches du jour pas encore faites + en retard (sans doublon). */
  protected readonly focusList = computed(() => {
    const ts = this.taskService;
    const today = ts.todayTasks();
    const ids = new Set(today.map((t) => t.id));
    return [...ts.overdue().filter((t) => !ids.has(t.id)), ...today];
  });

  /** Quand aucune tâche n'est épinglée, on propose quelques candidates. */
  protected readonly pinCandidates = computed(() =>
    this.taskService
      .todo()
      .filter((t) => t.priority === 'HIGH' || !!t.dueDate)
      .slice(0, 3),
  );

  protected readonly weekMax = computed(() => Math.max(1, ...this.taskService.week().map((d) => d.count)));

  protected nextMessage(): void {
    this.messageIndex.update((i) => (i + 1) % MESSAGES.length);
  }
}
