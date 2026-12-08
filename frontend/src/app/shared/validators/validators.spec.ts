import { FormControl, FormGroup } from '@angular/forms';
import { todayKey } from '../../core/utils/dates';
import { futureDateValidator, matchFieldsValidator, notBlankValidator } from './validators';

describe('custom validators', () => {
  describe('futureDateValidator', () => {
    const validate = futureDateValidator();

    it('accepts an empty value (the due date is optional)', () => {
      expect(validate(new FormControl(''))).toBeNull();
    });

    it('accepts today and future dates', () => {
      expect(validate(new FormControl(todayKey()))).toBeNull();
      expect(validate(new FormControl('2099-01-01'))).toBeNull();
    });

    it('rejects a past date', () => {
      expect(validate(new FormControl('2000-01-01'))).toEqual({ pastDate: true });
    });
  });

  describe('matchFieldsValidator', () => {
    const group = (a: string, b: string) =>
      new FormGroup(
        { password: new FormControl(a), confirmPassword: new FormControl(b) },
        { validators: matchFieldsValidator('password', 'confirmPassword') },
      );

    it('is valid when both fields match', () => {
      expect(group('secret12', 'secret12').errors).toBeNull();
    });

    it('returns { mismatch: true } when they differ', () => {
      expect(group('secret12', 'secret13').errors).toEqual({ mismatch: true });
    });
  });

  describe('notBlankValidator', () => {
    it('rejects a value made only of spaces', () => {
      expect(notBlankValidator()(new FormControl('   '))).toEqual({ blank: true });
      expect(notBlankValidator()(new FormControl('Hi'))).toBeNull();
    });
  });
});
