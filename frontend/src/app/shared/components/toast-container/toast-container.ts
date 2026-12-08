import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';
import { Cat } from '../cat/cat';

const CONFETTI_COLORS = ['var(--coral)', 'var(--butter)', 'var(--mint)', 'var(--lavender)', 'var(--pink)', 'var(--sky)'];

/** Affiche les notifications du ToastService (avec confettis pour les « Yay! »). */
@Component({
  selector: 'yd-toast-container',
  imports: [Cat],
  templateUrl: './toast-container.html',
  styleUrl: './toast-container.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastContainer {
  protected readonly toastService = inject(ToastService);

  /** 14 confettis avec une direction, une couleur et un délai différents. */
  protected readonly confetti = Array.from({ length: 14 }, (_, i) => ({
    x: Math.round(Math.cos((i / 14) * Math.PI * 2) * (60 + (i % 3) * 25)),
    y: Math.round(Math.sin((i / 14) * Math.PI * 2) * (45 + (i % 4) * 18)) - 40,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    rotate: (i * 47) % 360,
    delay: (i % 5) * 30,
  }));
}
