import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config/api';
import { Project, ProjectDetail, ProjectInput, ProposeTaskInput, Task, TaskInput } from '../models/models';

/** Projets partagés : CRUD, propositions et suggestions de tâches. */
@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);

  private readonly _projects = signal<Project[]>([]);
  readonly projects = this._projects.asReadonly();
  readonly loading = signal(false);

  load(): void {
    this.loading.set(true);
    this.http.get<Project[]>(`${API_URL}/projects`).subscribe({
      next: (p) => {
        this._projects.set(p);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  getById(id: number): Observable<ProjectDetail> {
    return this.http.get<ProjectDetail>(`${API_URL}/projects/${id}`);
  }

  create(input: ProjectInput): Observable<ProjectDetail> {
    return this.http.post<ProjectDetail>(`${API_URL}/projects`, input).pipe(tap(() => this.load()));
  }

  update(id: number, input: ProjectInput): Observable<ProjectDetail> {
    return this.http.put<ProjectDetail>(`${API_URL}/projects/${id}`, input).pipe(tap(() => this.load()));
  }

  delete(id: number): Observable<void> {
    return this.http
      .delete<void>(`${API_URL}/projects/${id}`)
      .pipe(tap(() => this._projects.update((list) => list.filter((p) => p.id !== id))));
  }

  proposeTask(projectId: number, input: ProposeTaskInput): Observable<Task> {
    return this.http.post<Task>(`${API_URL}/projects/${projectId}/tasks`, input);
  }

  suggestTask(projectId: number, input: TaskInput): Observable<Task> {
    return this.http.post<Task>(`${API_URL}/projects/${projectId}/suggestions`, input);
  }

  approveSuggestion(projectId: number, taskId: number, assigneeEmail: string): Observable<Task> {
    return this.http.post<Task>(`${API_URL}/projects/${projectId}/suggestions/${taskId}/approve`, { assigneeEmail });
  }

  rejectSuggestion(projectId: number, taskId: number): Observable<Task> {
    return this.http.post<Task>(`${API_URL}/projects/${projectId}/suggestions/${taskId}/reject`, {});
  }
}
