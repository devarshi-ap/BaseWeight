import { describe, it, expect } from 'vitest';
import { formatWeight } from './formatWeight';

describe('formatWeight', () => {
    // one it.each row per case: [grams, unitPref, expected]
    it.each([
        [null, 'metric', '-'],
        [0, 'metric', '0 g'],
        [999, 'metric', '999 g'],
        [1000, 'metric', '1 kg'],
        [999.6, 'metric', '1 kg'],
        [null, 'imperial', '-'],
        [453.592, 'imperial', '1 lb'],
        [453, 'imperial', '15.98 oz'],
        [1000, 'imperial', '2.2 lb'],
    ])('formats %s (%s) as %s', (grams, unit, expected) => {
        expect(formatWeight(grams, unit as 'metric' | 'imperial')).toBe(expected);
    });
});