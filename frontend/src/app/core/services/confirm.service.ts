import { Injectable, signal } from '@angular/core';

export interface ConfirmRequest {
  title: string;
  message: string;
  confirmLabel: string;
  danger: boolean;
  resolve: (ok: boolean) => void;
}

/**
 * Boîte de confirmation (« Delete this task? ») utilisable depuis n'importe quel composant :
 *   if (await confirm.ask({ title: 'Delete?', message: '…' })) { … }
 */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly request = signal<ConfirmRequest | null>(null);

  ask(options: { title: string; message: string; confirmLabel?: string; danger?: boolean }): Promise<boolean> {
    return new Promise((resolve) => {
      this.request.set({
        confirmLabel: 'Confirm',
        danger: true,
        ...options,
        resolve: (ok) => {
          this.request.set(null);
          resolve(ok);
        },
      });
    });
  }
}
