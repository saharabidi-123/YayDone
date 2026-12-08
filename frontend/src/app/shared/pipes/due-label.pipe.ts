import { Pipe, PipeTransform } from '@angular/core';
import { daysBetween, fromDateKey, todayKey } from '../../core/utils/dates';

/**
 * Pipe personnalisé : transforme une échéance "AAAA-MM-JJ" en texte lisible et rassurant.
 *
 *   {{ task.dueDate | dueLabel }}            → "Today", "Tomorrow", "In 3 days", "2 days late", "Dec 24"
 *   {{ task.dueDate | dueLabel: today }}     → le 2e argument (facultatif) fixe « aujourd'hui » (utile pour les tests)
 */
@Pipe({ name: 'dueLabel' })
export class DueLabelPipe implements PipeTransform {
  transform(dueDate: string | null | undefined, today: string = todayKey()): string {
    if (!dueDate) return '';

    const diff = daysBetween(today, dueDate);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    if (diff === -1) return 'Yesterday';
    if (diff < -1) return `${-diff} days late`;
    if (diff <= 6) return `In ${diff} days`;

    const date = fromDateKey(dueDate);
    const sameYear = date.getFullYear() === fromDateKey(today).getFullYear();
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(sameYear ? {} : { year: 'numeric' }) });
  }
}
