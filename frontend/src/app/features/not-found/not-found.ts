import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cat } from '../../shared/components/cat/cat';

/** Page 404 : le chat curieux cherche la page perdue. */
@Component({
  selector: 'yd-not-found',
  imports: [Cat, RouterLink],
  template: `
    <main class="not-found">
      <div class="blob bubble"></div>
      <yd-cat mood="curious" [size]="220" />
      <p class="eyebrow">Error 404</p>
      <h1>This page wandered off<span class="dot-coral">.</span></h1>
      <p class="muted">Even curious cats can't find it. Let's go back somewhere cozy.</p>
      <a routerLink="/" class="btn btn-primary btn-lg">Take me home</a>
    </main>
  `,
  styles: `
    .not-found {
      min-height: 100vh;
      display: grid;
      place-items: center;
      align-content: center;
      gap: 0.75rem;
      text-align: center;
      padding: 2rem;
      position: relative;
      overflow: hidden;
    }
    .bubble {
      position: absolute;
      width: 420px;
      height: 380px;
      background: var(--lavender);
      top: 8%;
      z-index: -1;
      opacity: 0.6;
    }
    h1 {
      margin: 0;
    }
    .dot-coral {
      color: var(--coral);
    }
  `,
})
export class NotFound {}
