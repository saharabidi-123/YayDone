import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Les humeurs du chat mascotte « Yay ». */
export type CatMood = 'idle' | 'happy' | 'sleeping' | 'focused' | 'curious' | 'encouraging';

const LABELS: Record<CatMood, string> = {
  idle: 'Yay the cat, waving hello',
  happy: 'Yay the cat, celebrating',
  sleeping: 'Yay the cat, sleeping peacefully',
  focused: 'Yay the cat, focused with headphones on',
  curious: 'Yay the cat, looking curious',
  encouraging: 'Yay the cat, cheering you on',
};

/**
 * Mascotte de YayDone : un chat dessiné en SVG, dont l'expression change selon `mood`.
 * Illustration originale réalisée en code (aucune image externe).
 *
 * Utilisation : <yd-cat mood="happy" [size]="120" />
 */
@Component({
  selector: 'yd-cat',
  templateUrl: './cat.html',
  styleUrl: './cat.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"cat cat--" + mood()',
    '[style.width.px]': 'size()',
    '[style.height.px]': 'size()',
  },
})
export class Cat {
  /** Expression du chat. */
  readonly mood = input<CatMood>('idle');
  /** Taille en pixels (le dessin est carré). */
  readonly size = input(160);

  protected readonly label = computed(() => LABELS[this.mood()]);
}
