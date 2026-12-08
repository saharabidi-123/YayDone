import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { todayKey } from '../../core/utils/dates';

/**
 * Validateur personnalisé : la date (format "AAAA-MM-JJ") ne doit pas être dans le passé.
 * Un champ vide est accepté (l'échéance est facultative).
 * Erreur renvoyée : { pastDate: true }
 */
export function futureDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string | null;
    if (!value) return null;
    return value < todayKey() ? { pastDate: true } : null;
  };
}

/**
 * Validateur personnalisé de groupe : les deux champs doivent être identiques
 * (ex. mot de passe et confirmation).
 * Erreur renvoyée sur le groupe : { mismatch: true }
 */
export function matchFieldsValidator(field: string, confirmField: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const a = group.get(field)?.value;
    const b = group.get(confirmField)?.value;
    return a && b && a !== b ? { mismatch: true } : null;
  };
}

/** Validateur : la valeur ne doit pas être composée uniquement d'espaces. */
export function notBlankValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    typeof control.value === 'string' && control.value.length > 0 && control.value.trim() === ''
      ? { blank: true }
      : null;
}
