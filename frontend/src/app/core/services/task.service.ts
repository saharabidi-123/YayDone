import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config/api';
import { Task, TaskInput, TaskStatus } from '../models/models';
import { dayOf, todayKey, toDateKey } from '../utils/dates';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

const PRIORITY_RANK = { HIGH: 0, MEDIUM: 1, LOW: 2 } as const;

/** Même tri que l'API : non terminées d'abord, puis échéance la plus proche, puis priorité. */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if ((a.status === 'DONE') !== (b.status === 'DONE')) return a.status === 'DONE' ? 1 : -1;
    if (a.dueDate !== b.dueDate) {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate < b.dueDate ? -1 : 1;
    }
    return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  });
}

const CHEERS = ['Yay! 🎉', 'Nice one! ✨', 'Little win unlocked! 🏅', 'Look at you go! 🚀', 'Done & dusted! 🧹'];

/**
 * État des tâches de l'utilisateur, partagé par toutes les pages.
 * Les données sont dans des Signals ; les valeurs dérivées (tâches du jour,
 * progression, semaine…) sont des computed() recalculés automatiquement.
 */
@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  // ------------------------------------------------------------- état
  private readonly _tasks = signal<Task[]>([]);
  private readonly _proposals = signal<Task[]>([]);
  readonly loading = signal(false);
  readonly loaded = signal(false);

  /** Ma to-do list (TODO + DONE), triée. */
  readonly tasks = computed(() => sortTasks(this._tasks()));
  readonly proposals = this._proposals.asReadonly();
  readonly proposalCount = computed(() => this._proposals().length);

  readonly todo = computed(() => this.tasks().filter((t) => t.status === 'TODO'));
  readonly done = computed(() => this.tasks().filter((t) => t.status === 'DONE'));

  // ------------------------------------------------------------- aujourd'hui
  /** Tâches du jour : échéance aujourd'hui, ou terminées aujourd'hui. */
  readonly todayTasks = computed(() => {
    const today = todayKey();
    return this.tasks().filter(
      (t) => t.dueDate === today || (t.status === 'DONE' && !!t.completedAt && dayOf(t.completedAt) === today),
    );
  });
  readonly todayDoneCount = computed(() => this.todayTasks().filter((t) => t.status === 'DONE').length);
  readonly todayProgress = computed(() => {
    const total = this.todayTasks().length;
    return total === 0 ? 0 : Math.round((this.todayDoneCount() / total) * 100);
  });
  readonly overdue = computed(() => {
    const today = todayKey();
    return this.todo().filter((t) => !!t.dueDate && t.dueDate < today);
  });
  readonly upcoming = computed(() => {
    const today = todayKey();
    return this.todo()
      .filter((t) => !!t.dueDate && t.dueDate > today)
      .slice(0, 5);
  });

  /** Nombre de tâches terminées pour chacun des 7 derniers jours. */
  readonly week = computed(() => {
    const counts = new Map<string, number>();
    for (const t of this.done()) {
      if (t.completedAt) counts.set(dayOf(t.completedAt), (counts.get(dayOf(t.completedAt)) ?? 0) + 1);
    }
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const key = toDateKey(date);
      days.push({
        key,
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        count: counts.get(key) ?? 0,
        isToday: i === 0,
      });
    }
    return days;
  });
  readonly weekTotal = computed(() => this.week().reduce((sum, d) => sum + d.count, 0));

  // ------------------------------------------------------------- « One thing that matters »
  private readonly _pinnedId = signal<number | null>(null);
  readonly pinnedTask = computed(() => this.tasks().find((t) => t.id === this._pinnedId() && t.status === 'TODO') ?? null);

  constructor() {
    // Le choix de la tâche épinglée est mémorisé par utilisateur dans le navigateur.
    effect(() => {
      const user = this.auth.user();
      const stored = user ? localStorage.getItem(`yaydone.pin.${user.id}`) : null;
      this._pinnedId.set(stored ? Number(stored) : null);
    });
    // À la déconnexion, on vide l'état.
    effect(() => {
      if (!this.auth.isLoggedIn()) {
        this._tasks.set([]);
        this._proposals.set([]);
        this.loaded.set(false);
      }
    });
  }

  togglePin(task: Task): void {
    const user = this.auth.user();
    if (!user) return;
    const newId = this._pinnedId() === task.id ? null : task.id;
    this._pinnedId.set(newId);
    if (newId) localStorage.setItem(`yaydone.pin.${user.id}`, String(newId));
    else localStorage.removeItem(`yaydone.pin.${user.id}`);
  }

  isPinned(task: Task): boolean {
    return this._pinnedId() === task.id;
  }

  // ------------------------------------------------------------- chargement
  load(): void {
    this.loading.set(true);
    this.http.get<Task[]>(`${API_URL}/tasks`).subscribe({
      next: (tasks) => {
        this._tasks.set(tasks);
        this.loaded.set(true);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.loadProposals();
  }

  loadProposals(): void {
    this.http.get<Task[]>(`${API_URL}/tasks/proposals`).subscribe((p) => this._proposals.set(p));
  }

  getById(id: number): Observable<Task> {
    return this.http.get<Task>(`${API_URL}/tasks/${id}`);
  }

  // ------------------------------------------------------------- CRUD
  create(input: TaskInput): Observable<Task> {
    return this.http.post<Task>(`${API_URL}/tasks`, input).pipe(tap((t) => this.upsert(t)));
  }

  update(id: number, input: TaskInput): Observable<Task> {
    return this.http.put<Task>(`${API_URL}/tasks/${id}`, input).pipe(tap((t) => this.upsert(t)));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/tasks/${id}`).pipe(tap(() => this.removeLocal(id)));
  }

  setCategory(id: number, categoryId: number | null): Observable<Task> {
    return this.http
      .patch<Task>(`${API_URL}/tasks/${id}/category`, { categoryId })
      .pipe(tap((t) => this.upsert(t)));
  }

  /** Cocher / décocher, avec une petite fête quand la tâche est terminée. */
  toggle(task: Task): void {
    const next: TaskStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
    // Mise à jour « optimiste » : l'écran réagit tout de suite, sans attendre l'API.
    this.upsert({ ...task, status: next, completedAt: next === 'DONE' ? new Date().toISOString() : null });

    this.changeStatus(task.id, next).subscribe({
      next: () => {
        if (next !== 'DONE') return;
        if (this.todayTasks().length > 0 && this.todayProgress() === 100) {
          this.toast.yay('All done for today! 🎉', 'Every task of the day is ticked. Go enjoy something nice.');
        } else {
          this.toast.yay(CHEERS[Math.floor(Math.random() * CHEERS.length)], task.title);
        }
      },
      error: () => this.upsert(task), // retour à l'état précédent si l'API refuse
    });
  }

  // ------------------------------------------------------------- propositions
  accept(task: Task): Observable<Task> {
    return this.changeStatus(task.id, 'TODO').pipe(
      tap(() => this._proposals.update((list) => list.filter((p) => p.id !== task.id))),
    );
  }

  decline(task: Task): Observable<Task> {
    return this.changeStatus(task.id, 'REFUSED').pipe(
      tap(() => this._proposals.update((list) => list.filter((p) => p.id !== task.id))),
    );
  }

  private changeStatus(id: number, status: TaskStatus): Observable<Task> {
    return this.http.patch<Task>(`${API_URL}/tasks/${id}/status`, { status }).pipe(tap((t) => this.upsert(t)));
  }

  // ------------------------------------------------------------- outils internes
  /** Ajoute ou remplace une tâche dans la to-do list locale (si elle en fait partie). */
  private upsert(task: Task): void {
    const inTodoList = task.userId === this.auth.user()?.id && (task.status === 'TODO' || task.status === 'DONE');
    this._tasks.update((list) => {
      const others = list.filter((t) => t.id !== task.id);
      return inTodoList ? [...others, task] : others;
    });
  }

  private removeLocal(id: number): void {
    this._tasks.update((list) => list.filter((t) => t.id !== id));
  }

  /** Une catégorie supprimée ou renommée : on met à jour les tâches concernées. */
  syncCategory(categoryId: number, category: Task['category']): void {
    this._tasks.update((list) => list.map((t) => (t.category?.id === categoryId ? { ...t, category } : t)));
  }
}
