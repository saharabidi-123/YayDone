import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Cat, CatMood } from '../../shared/components/cat/cat';
import { ProgressRing } from '../../shared/components/progress-ring/progress-ring';

interface DemoTask {
  id: number;
  title: string;
  done: boolean;
}

/**
 * Page d'accueil publique. La mini to-do list de démonstration est interactive :
 * cocher une tâche met à jour l'anneau de progression et l'humeur du chat (signals).
 */
@Component({
  selector: 'yd-landing',
  imports: [RouterLink, Cat, ProgressRing],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class Landing {
  protected readonly auth = inject(AuthService);
  protected readonly year = new Date().getFullYear();

  protected readonly demo = signal<DemoTask[]>([
    { id: 1, title: 'Reply to that one email', done: true },
    { id: 2, title: 'Water the plants 🌱', done: false },
    { id: 3, title: 'Read 10 pages', done: false },
  ]);
  protected readonly demoDone = computed(() => this.demo().filter((t) => t.done).length);
  protected readonly demoProgress = computed(() => Math.round((this.demoDone() / this.demo().length) * 100));
  protected readonly demoMood = computed<CatMood>(() =>
    this.demoProgress() === 100 ? 'happy' : this.demoDone() > 1 ? 'encouraging' : 'idle',
  );

  protected readonly features: { mood: CatMood; color: string; title: string; text: string }[] = [
    { mood: 'happy', color: 'var(--mint)', title: 'Tick & celebrate', text: 'Every finished task gets a tiny party. Little wins add up.' },
    { mood: 'idle', color: 'var(--butter)', title: 'Today, simply', text: 'See what matters today and pick the one thing that would make it good.' },
    { mood: 'focused', color: 'var(--coral)', title: 'Focus mode', text: '25 minutes of focus, 5 of rest. Your cat puts its headphones on with you.' },
    { mood: 'curious', color: 'var(--lavender)', title: 'Your own labels', text: 'No preset categories to fill. Create only the ones that make sense to you.' },
    { mood: 'encouraging', color: 'var(--pink)', title: 'Team up, gently', text: 'Projects are optional. Tasks are proposed, never imposed. You choose to accept.' },
    { mood: 'sleeping', color: 'var(--sky)', title: 'No guilt', text: 'Late tasks get a kind nudge, not a red alarm. Rest is part of the plan.' },
  ];

  protected toggleDemo(id: number): void {
    this.demo.update((list) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }
}
