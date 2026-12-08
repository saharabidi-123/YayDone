import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { CategoryService } from '../core/services/category.service';
import { TaskService } from '../core/services/task.service';
import { ProjectService } from '../core/services/project.service';
import { ConfirmService } from '../core/services/confirm.service';

/**
 * Cadre de l'application connectée : menu latéral (barre du bas sur mobile)
 * et zone où s'affichent les pages enfants (<router-outlet>).
 */
@Component({
  selector: 'yd-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  protected readonly auth = inject(AuthService);
  protected readonly tasks = inject(TaskService);
  private readonly confirm = inject(ConfirmService);

  protected readonly links = [
    { path: '/today', label: 'Today', icon: '☀️', color: 'var(--butter)' },
    { path: '/tasks', label: 'Tasks', icon: '✅', color: 'var(--mint)' },
    { path: '/inbox', label: 'Inbox', icon: '📨', color: 'var(--pink)', badge: true },
    { path: '/labels', label: 'Labels', icon: '🏷️', color: 'var(--lavender)' },
    { path: '/projects', label: 'Projects', icon: '📁', color: 'var(--sky)' },
    { path: '/focus', label: 'Focus', icon: '🎧', color: 'var(--coral)' },
  ];

  constructor() {
    // Chargement des données partagées dès l'entrée dans l'application
    this.tasks.load();
    inject(CategoryService).load();
    inject(ProjectService).load();
  }

  protected async logout(): Promise<void> {
    const ok = await this.confirm.ask({
      title: 'Log out?',
      message: 'Your tasks will be waiting for you right here.',
      confirmLabel: 'Log out',
      danger: false,
    });
    if (ok) this.auth.logout();
  }
}
