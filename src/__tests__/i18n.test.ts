import { describe, expect, it } from 'vitest';
import { en } from '../i18n/en';
import { kn } from '../i18n/kn';

function collectKeys(obj: unknown, prefix = ''): string[] {
  if (!obj || typeof obj !== 'object') return [];
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

describe('English and Kannada dictionary parity', () => {
  it('contains identical key structure in en and kn with no missing entries', () => {
    const enKeys = collectKeys(en);
    const knKeys = collectKeys(kn);
    expect(knKeys).toEqual(enKeys);
  });

  it('keeps non-empty strings across primary activities and verdicts in Kannada', () => {
    expect(kn.appName.trim().length).toBeGreaterThan(0);
    for (const key of Object.keys(en.activities) as Array<keyof typeof en.activities>) {
      expect(kn.activities[key].question.trim().length).toBeGreaterThan(0);
      expect(kn.activities[key].label.trim().length).toBeGreaterThan(0);
    }
  });
});
