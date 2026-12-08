import { Injectable, signal } from '@angular/core';
import { CatMood } from '../../shared/components/cat/cat';

export type ToastKind = 'yay' | 'success' | 'info' | 'error';

export interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  message?: string;
  mood: CatMood;
  confetti: boolean;
}

const MOODS: Record<ToastKind, CatMood> = {
  yay: 'happy',
  success: 'idle',
  info: 'curious',
  error: 'encouraging',
};

/**
 * Petites notifications en bas de l'écran, avec une réaction du chat.
 * L'état est un Signal : le composant ToastContainer l'affiche automatiquement.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  show(kind: ToastKind, title: string, message?: string, duration = 3200): void {
    const toast: Toast = { id: this.nextId++, kind, title, message, mood: MOODS[kind], confetti: kind === 'yay' };
    // On garde au plus 3 notifications à l'écran
    this._toasts.update((list) => [...list.slice(-2), toast]);
    setTimeout(() => this.dismiss(toast.id), duration);
  }

  yay(title: string, message?: string): void {
    this.show('yay', title, message, 2600);
  }
  success(title: string, message?: string): void {
    this.show('success', title, message);
  }
  info(title: string, message?: string): void {
    this.show('info', title, message);
  }
  error(title: string, message?: string): void {
    this.show('error', title, message, 4500);
  }

  dismiss(id: number): void {
    this._toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
