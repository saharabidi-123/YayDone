import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Cat, CatMood } from '../../shared/components/cat/cat';
import { API_URL } from '../../core/config/api';

/**
 * Page temporaire : vitrine du design system (couleurs, typographie, boutons,
 * champs, mascotte) et test de la connexion à l'API via le proxy.
 */
@Component({
  selector: 'yd-styleguide',
  imports: [Cat],
  templateUrl: './styleguide.html',
  styleUrl: './styleguide.scss',
})
export class Styleguide {
  private readonly http = inject(HttpClient);

  protected readonly moods: CatMood[] = ['idle', 'happy', 'sleeping', 'focused', 'curious', 'encouraging'];
  protected readonly colors = [
    { name: 'Cream', var: '--cream' },
    { name: 'Coral', var: '--coral' },
    { name: 'Butter', var: '--butter' },
    { name: 'Pink', var: '--pink' },
    { name: 'Lavender', var: '--lavender' },
    { name: 'Mint', var: '--mint' },
    { name: 'Green', var: '--green' },
    { name: 'Ink', var: '--ink' },
  ];

  /** État de la connexion à l'API : 'checking' | 'ok' | 'error'. */
  protected readonly apiStatus = signal<'checking' | 'ok' | 'error'>('checking');

  constructor() {
    this.http.get(`${API_URL}/health`).subscribe({
      next: () => this.apiStatus.set('ok'),
      error: () => this.apiStatus.set('error'),
    });
  }
}
