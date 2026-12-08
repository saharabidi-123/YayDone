import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Anneau de progression animé (0 à 100 %), avec un contenu libre au centre. */
@Component({
  selector: 'yd-progress-ring',
  template: `
    <svg [attr.viewBox]="'0 0 ' + size() + ' ' + size()" [style.width.px]="size()" [style.height.px]="size()" aria-hidden="true">
      <circle class="track" [attr.cx]="center()" [attr.cy]="center()" [attr.r]="radius()" [attr.stroke-width]="stroke()" />
      <circle
        class="bar"
        [attr.cx]="center()"
        [attr.cy]="center()"
        [attr.r]="radius()"
        [attr.stroke-width]="stroke()"
        [attr.stroke-dasharray]="circumference()"
        [style.stroke-dashoffset]="offset()"
        [style.stroke]="color()"
        [attr.transform]="'rotate(-90 ' + center() + ' ' + center() + ')'"
      />
    </svg>
    <div class="center"><ng-content /></div>
  `,
  styles: `
    :host {
      position: relative;
      display: inline-grid;
      place-items: center;
    }
    .track {
      fill: #fff;
      stroke: var(--line-soft);
    }
    .bar {
      fill: none;
      stroke-linecap: round;
      transition: stroke-dashoffset 900ms var(--ease-out);
      filter: drop-shadow(2px 2px 0 var(--line));
    }
    .center {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      text-align: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'progressbar', '[attr.aria-valuenow]': 'value()', 'aria-valuemin': '0', 'aria-valuemax': '100' },
})
export class ProgressRing {
  readonly value = input(0);
  readonly size = input(160);
  readonly stroke = input(16);
  readonly color = input('var(--coral)');

  protected readonly center = computed(() => this.size() / 2);
  protected readonly radius = computed(() => (this.size() - this.stroke()) / 2 - 3);
  protected readonly circumference = computed(() => 2 * Math.PI * this.radius());
  protected readonly offset = computed(() => {
    const v = Math.max(0, Math.min(100, this.value()));
    return this.circumference() * (1 - v / 100);
  });
}
