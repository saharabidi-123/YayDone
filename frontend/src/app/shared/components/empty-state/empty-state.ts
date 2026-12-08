import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Cat, CatMood } from '../cat/cat';

/** Écran « liste vide » avec le chat ; les boutons d'action sont projetés (ng-content). */
@Component({
  selector: 'yd-empty-state',
  imports: [Cat],
  template: `
    <div class="empty">
      <yd-cat [mood]="mood()" [size]="size()" />
      <h3>{{ title() }}</h3>
      @if (message()) {
        <p class="muted">{{ message() }}</p>
      }
      <div class="actions"><ng-content /></div>
    </div>
  `,
  styles: `
    .empty {
      display: grid;
      justify-items: center;
      text-align: center;
      gap: 0.4rem;
      padding: 2rem 1rem;
      border: 2px dashed var(--line-soft);
      border-radius: var(--radius-lg);
    }
    h3 {
      margin: 0.5rem 0 0;
    }
    p {
      max-width: 36ch;
      margin: 0;
    }
    .actions {
      display: flex;
      gap: 0.6rem;
      flex-wrap: wrap;
      justify-content: center;
      margin-top: 0.75rem;
    }
    .actions:empty {
      display: none;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyState {
  readonly mood = input<CatMood>('sleeping');
  readonly title = input.required<string>();
  readonly message = input<string>();
  readonly size = input(130);
}
