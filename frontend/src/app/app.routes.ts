import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { projectOwnerGuard } from './core/guards/project-owner.guard';

/**
 * Routes de l'application.
 * - Les pages sont chargées à la demande (loadComponent) : premier chargement plus léger.
 * - Les paramètres (:id) arrivent dans les input() des composants (withComponentInputBinding).
 * - Guards : authGuard (connecté), guestGuard (non connecté), projectOwnerGuard (propriétaire).
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'YayDone — Get things done. Enjoy the little wins.',
    loadComponent: () => import('./features/landing/landing').then((m) => m.Landing),
  },
  {
    path: 'login',
    title: 'Log in — YayDone',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login').then((m) => m.Login),
  },
  {
    path: 'signup',
    title: 'Sign up — YayDone',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/signup').then((m) => m.Signup),
  },
  {
    path: 'design-system',
    title: 'Design system — YayDone',
    loadComponent: () => import('./features/styleguide/styleguide').then((m) => m.Styleguide),
  },
  {
    // Partie connectée : le Shell (menu) entoure toutes les pages enfants
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      {
        path: 'today',
        title: 'Today — YayDone',
        loadComponent: () => import('./features/today/today').then((m) => m.Today),
      },
      {
        path: 'tasks',
        title: 'Tasks — YayDone',
        loadComponent: () => import('./features/tasks/task-list').then((m) => m.TaskList),
      },
      {
        path: 'tasks/new',
        title: 'New task — YayDone',
        loadComponent: () => import('./features/tasks/task-form').then((m) => m.TaskForm),
      },
      {
        path: 'tasks/:id',
        title: 'Task — YayDone',
        loadComponent: () => import('./features/tasks/task-detail').then((m) => m.TaskDetail),
      },
      {
        path: 'tasks/:id/edit',
        title: 'Edit task — YayDone',
        loadComponent: () => import('./features/tasks/task-form').then((m) => m.TaskForm),
      },
      {
        path: 'inbox',
        title: 'Inbox — YayDone',
        loadComponent: () => import('./features/inbox/inbox').then((m) => m.Inbox),
      },
      {
        path: 'labels',
        title: 'Labels — YayDone',
        loadComponent: () => import('./features/labels/labels').then((m) => m.Labels),
      },
      {
        path: 'projects',
        title: 'Projects — YayDone',
        loadComponent: () => import('./features/projects/project-list').then((m) => m.ProjectList),
      },
      {
        path: 'projects/new',
        title: 'New project — YayDone',
        loadComponent: () => import('./features/projects/project-form').then((m) => m.ProjectForm),
      },
      {
        path: 'projects/:id',
        title: 'Project — YayDone',
        loadComponent: () => import('./features/projects/project-detail').then((m) => m.ProjectDetail),
      },
      {
        path: 'projects/:id/edit',
        title: 'Edit project — YayDone',
        canActivate: [projectOwnerGuard],
        loadComponent: () => import('./features/projects/project-form').then((m) => m.ProjectForm),
      },
      {
        path: 'focus',
        title: 'Focus — YayDone',
        loadComponent: () => import('./features/focus/focus').then((m) => m.Focus),
      },
    ],
  },
  {
    path: '**',
    title: 'Page not found — YayDone',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
