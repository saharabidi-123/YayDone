import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { TaskService } from '../../core/services/task.service';
import { ToastService } from '../../core/services/toast.service';
import { Cat } from '../../shared/components/cat/cat';
import { ProgressRing } from '../../shared/components/progress-ring/progress-ring';

type Phase = 'work' | 'break';

const DURATIONS: Record<Phase, number> = { work: 25 * 60, break: 5 * 60 };

const BREAK_IDEAS = [
  'Stretch your arms up high 🙆',
  'Drink a glass of water 💧',
  'Look out of the window for a minute 🌳',
  'Take three slow, deep breaths 🌬️',
  'Walk around a little 🚶',
  'Pet a cat (or think about one) 🐱',
];

/**
 * Mode Focus : minuteur Pomodoro (25 min de travail / 5 min de pause).
 * Tout l'état est dans des signals ; le titre de l'onglet affiche le temps restant.
 */
@Component({
  selector: 'yd-focus',
  imports: [FormsModule, Cat, ProgressRing],
  templateUrl: './focus.html',
  styleUrl: './focus.scss',
})
export class Focus {
  protected readonly taskService = inject(TaskService);
  private readonly toast = inject(ToastService);
  private readonly title = inject(Title);

  protected readonly phase = signal<Phase>('work');
  protected readonly remaining = signal(DURATIONS.work);
  protected readonly running = signal(false);
  protected readonly sessions = signal(0);
  protected readonly taskId = signal<number | null>(null);
  protected readonly breakIdea = signal(BREAK_IDEAS[0]);

  protected readonly task = computed(() => this.taskService.todo().find((t) => t.id === this.taskId()) ?? null);
  protected readonly clock = computed(() => {
    const s = this.remaining();
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  });
  protected readonly progress = computed(() => {
    const total = DURATIONS[this.phase()];
    return Math.round(((total - this.remaining()) / total) * 100);
  });
  protected readonly mood = computed(() => {
    if (this.phase() === 'break') return 'sleeping' as const;
    return this.running() ? ('focused' as const) : ('idle' as const);
  });

  private timer: ReturnType<typeof setInterval> | null = null;
  private readonly initialTitle = this.title.getTitle();

  constructor() {
    // Temps restant dans le titre de l'onglet pendant que le minuteur tourne
    effect(() => {
      const label = this.phase() === 'work' ? 'Focus' : 'Break';
      this.title.setTitle(this.running() ? `${this.clock()} · ${label} – YayDone` : this.initialTitle);
    });

    inject(DestroyRef).onDestroy(() => {
      this.stopTimer();
      this.title.setTitle(this.initialTitle);
    });
  }

  protected start(): void {
    if (this.running()) return;
    this.running.set(true);
    this.timer = setInterval(() => this.tick(), 1000);
  }

  protected pause(): void {
    this.running.set(false);
    this.stopTimer();
  }

  protected reset(): void {
    this.pause();
    this.remaining.set(DURATIONS[this.phase()]);
  }

  /** Passer directement à la phase suivante. */
  protected skip(): void {
    this.pause();
    this.switchPhase();
  }

  protected selectTask(value: string): void {
    this.taskId.set(value ? Number(value) : null);
  }

  protected completeTask(): void {
    const t = this.task();
    if (!t) return;
    this.taskService.toggle(t);
    this.taskId.set(null);
  }

  private tick(): void {
    if (this.remaining() > 1) {
      this.remaining.update((s) => s - 1);
      return;
    }
    // Fin de la phase
    this.pause();
    if (this.phase() === 'work') {
      this.sessions.update((n) => n + 1);
      this.toast.yay('Focus session done! 🎧', 'Time for a little break. You earned it.');
    } else {
      this.toast.info('Break over', 'Ready for another round? No rush.');
    }
    this.switchPhase();
  }

  private switchPhase(): void {
    const next: Phase = this.phase() === 'work' ? 'break' : 'work';
    if (next === 'break') this.breakIdea.set(BREAK_IDEAS[Math.floor(Math.random() * BREAK_IDEAS.length)]);
    this.phase.set(next);
    this.remaining.set(DURATIONS[next]);
  }

  private stopTimer(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }
}
