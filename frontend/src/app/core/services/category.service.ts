import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config/api';
import { Category, CategoryInput } from '../models/models';
import { TaskService } from './task.service';

/** Les 8 couleurs proposées pour les catégories (palette YayDone). */
export const LABEL_COLORS = ['#FF7A59', '#FFD66B', '#FFB8C9', '#C8B6FF', '#A6E4CC', '#3DBE7A', '#9FD3FF', '#F4A261'];

/** Catégories (« labels ») de l'utilisateur, gardées dans un Signal. */
@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly http = inject(HttpClient);
  private readonly tasks = inject(TaskService);

  private readonly _categories = signal<Category[]>([]);
  readonly categories = this._categories.asReadonly();

  load(): void {
    this.http.get<Category[]>(`${API_URL}/categories`).subscribe((c) => this._categories.set(c));
  }

  create(input: CategoryInput): Observable<Category> {
    return this.http
      .post<Category>(`${API_URL}/categories`, input)
      .pipe(tap((c) => this._categories.update((list) => sortByName([...list, c]))));
  }

  update(id: number, input: CategoryInput): Observable<Category> {
    return this.http.put<Category>(`${API_URL}/categories/${id}`, input).pipe(
      tap((c) => {
        this._categories.update((list) => sortByName(list.map((x) => (x.id === id ? c : x))));
        this.tasks.syncCategory(id, { id: c.id, name: c.name, color: c.color });
      }),
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/categories/${id}`).pipe(
      tap(() => {
        this._categories.update((list) => list.filter((c) => c.id !== id));
        this.tasks.syncCategory(id, null);
      }),
    );
  }
}

const sortByName = (list: Category[]) => [...list].sort((a, b) => a.name.localeCompare(b.name));
