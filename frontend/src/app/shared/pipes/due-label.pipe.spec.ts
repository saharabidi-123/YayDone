import { DueLabelPipe } from './due-label.pipe';

describe('DueLabelPipe', () => {
  const pipe = new DueLabelPipe();
  const today = '2026-12-03';

  it('returns an empty string without a due date', () => {
    expect(pipe.transform(null, today)).toBe('');
    expect(pipe.transform(undefined, today)).toBe('');
  });

  it('says Today / Tomorrow / Yesterday', () => {
    expect(pipe.transform('2026-12-03', today)).toBe('Today');
    expect(pipe.transform('2026-12-04', today)).toBe('Tomorrow');
    expect(pipe.transform('2026-12-02', today)).toBe('Yesterday');
  });

  it('counts days ahead and days late', () => {
    expect(pipe.transform('2026-12-06', today)).toBe('In 3 days');
    expect(pipe.transform('2026-11-28', today)).toBe('5 days late');
  });

  it('shows a short date further away, with the year only if different', () => {
    expect(pipe.transform('2026-12-24', today)).toBe('Dec 24');
    expect(pipe.transform('2027-01-15', today)).toBe('Jan 15, 2027');
  });
});
