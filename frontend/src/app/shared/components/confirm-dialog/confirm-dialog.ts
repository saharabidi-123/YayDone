import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ConfirmService } from '../../../core/services/confirm.service';
import { Cat } from '../cat/cat';

/** Fenêtre de confirmation pilotée par le ConfirmService. */
@Component({
  selector: 'yd-confirm-dialog',
  imports: [Cat],
  template: `
    @if (confirm.request(); as req) {
      <div class="backdrop" (click)="req.resolve(false)" (keydown.escape)="req.resolve(false)">
        <div
          class="dialog card"
          role="alertdialog"
          aria-modal="true"
          [attr.aria-label]="req.title"
          (click)="$event.stopPropagation()"
        >
          <yd-cat mood="curious" [size]="90" />
          <h3>{{ req.title }}</h3>
          <p class="muted">{{ req.message }}</p>
          <div class="buttons">
            <button type="button" class="btn" (click)="req.resolve(false)">Cancel</button>
            <button
              type="button"
              class="btn"
              [class.btn-danger]="req.danger"
              [class.btn-primary]="!req.danger"
              (click)="req.resolve(true)"
              autofocus
            >
              {{ req.confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 900;
      display: grid;
      place-items: center;
      padding: 1rem;
      background: rgba(43, 35, 64, 0.35);
      animation: fade 150ms;
    }
    .dialog {
      width: min(400px, 100%);
      display: grid;
      justify-items: center;
      text-align: center;
      gap: 0.3rem;
      animation: pop 280ms var(--ease-bounce);
    }
    h3 {
      margin: 0.25rem 0 0;
    }
    .buttons {
      display: flex;
      gap: 0.75rem;
      margin-top: 1rem;
    }
    @keyframes fade {
      from { opacity: 0; }
    }
    @keyframes pop {
      from { transform: scale(0.9); opacity: 0; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'confirm.request()?.resolve(false)' },
})
export class ConfirmDialog {
  protected readonly confirm = inject(ConfirmService);
}
