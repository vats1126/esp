import { afterEach, describe, expect, it, vi } from 'vitest';
import { isLikelyInIndia } from '../services/geolocation';
import * as nativeMod from '../utils/native';
import { registerServiceWorker } from '../utils/registerSw';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Android / Capacitor platform guards', () => {
  it('detects web environment cleanly without throwing', () => {
    expect(nativeMod.isNativePlatform()).toBe(false);
    expect(nativeMod.isNativeAndroid()).toBe(false);
  });

  it('skips web service worker registration inside packaged native builds', () => {
    const spy = vi.spyOn(nativeMod, 'isNativePlatform').mockReturnValue(true);
    const registerSpy = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { register: registerSpy },
    });

    registerServiceWorker();
    window.dispatchEvent(new Event('load'));
    expect(registerSpy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it('classifies Mysuru inside India and London outside India', () => {
    expect(isLikelyInIndia(12.3, 76.64)).toBe(true);
    expect(isLikelyInIndia(28.61, 77.21)).toBe(true);
    expect(isLikelyInIndia(51.51, -0.13)).toBe(false);
  });
});
