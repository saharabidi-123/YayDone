import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Priority } from '../../core/models/models';
import { CategoryService } from '../../core/services/category.service';
import { TaskService } from '../../core/services/task.service';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { TaskCard } from '../../shared/components/task-card/task-card';
import { TaskActions } from './task-actions';

type Tab = 'todo' | 'done' | 'all';

/** Ma to-do list complète, avec onglets et filtres (tout est calculé avec des Signals). */
@Component({
  selector: 'yd-task-list',
  imports: [RouterLink, FormsModule, TaskCard, EmptyState],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList {
  protected readonly taskService = inject(TaskService);
  protected readonly categories = inject(CategoryService).categories;
  protected readonly actions = inject(TaskActions);

  // Filtres : des signals ; la liste affichée est un computed() qui en dépend.
  protected readonly tab = signal<Tab>('todo');
  protected readonly priority = signal<Priority | ''>('');
  protected readonly categoryId = signal<number | ''>('');

  protected readonly tabs: { id: Tab; label: string; count: () => number }[] = [
    { id: 'todo', label: 'To do', count: () => this.taskService.todo().length },
    { id: 'done', label: 'Done', count: () => this.taskService.done().length },
    { id: 'all', label: 'All', count: () => this.taskService.tasks().length },
  ];

  protected readonly visible = computed(() => {
    const tab = this.tab();
    const priority = this.priority();
    const categoryId = this.categoryId();
    return this.taskService.tasks().filter(
      (t) =>
        (tab === 'all' || (tab === 'todo' ? t.status === 'TODO' : t.status === 'DONE')) &&
        (!priority || t.priority === priority) &&
        (!categoryId || t.category?.id === Number(categoryId)),
    );
  });

  protected readonly hasFilters = computed(() => !!this.priority() || !!this.categoryId());

  protected clearFilters(): void {
    this.priority.set('');
    this.categoryId.set('');
  }
}
