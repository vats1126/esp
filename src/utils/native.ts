import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Share } from '@capacitor/share';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

/**
 * True only inside the packaged Capacitor Android/iOS native shell.
 * Keeps the web build completely independent of native-only APIs.
 */
export function isNativePlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function isNativeAndroid(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

/**
 * Configure native Android chrome (white status bar with dark icons, hide splash promptly).
 */
export async function initNativeChrome(): Promise<void> {
  if (!isNativeAndroid()) return;
  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({ color: '#FFFFFF' });
    await StatusBar.setStyle({ style: Style.Light });
  } catch {
    // Non-fatal on older WebViews or emulators without StatusBar support.
  }
  try {
    await SplashScreen.hide({ fadeOutDuration: 150 });
  } catch {
    // Non-fatal.
  }
}

/**
 * Open third-party external links in the system browser inside Android,
 * falling back to standard anchor behavior on the web.
 */
export async function openExternalUrl(url: string): Promise<boolean> {
  if (!isNativePlatform()) return false;
  try {
    await Browser.open({ url });
    return true;
  } catch {
    return false;
  }
}

/**
 * Native share sheet when running inside Android; returns false on web so
 * callers can use Web Share API or clipboard copy.
 */
export async function shareAdvisoryText(title: string, text: string): Promise<'shared' | 'cancelled' | 'unsupported'> {
  if (isNativePlatform()) {
    try {
      await Share.share({ title, text, dialogTitle: title });
      return 'shared';
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (/cancel/i.test(msg)) return 'cancelled';
      return 'unsupported';
    }
  }
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch {
      return 'cancelled';
    }
  }
  return 'unsupported';
}

/**
 * Register native Android Back button handler.
 * Calls `onBack` — if it returns `false`, exits the app cleanly at the root.
 */
export function registerNativeBackHandler(onBack: () => boolean): () => void {
  if (!isNativeAndroid()) return () => {};
  let removed = false;
  let removeFn: (() => Promise<void>) | null = null;

  void CapApp.addListener('backButton', () => {
    const handled = onBack();
    if (!handled) {
      void CapApp.exitApp();
    }
  }).then((handle) => {
    if (removed) {
      void handle.remove();
    } else {
      removeFn = () => handle.remove();
    }
  });

  return () => {
    removed = true;
    if (removeFn) void removeFn();
  };
}

/**
 * Register app resume handler so expired forecasts refresh cleanly without
 * discarding the chosen activity, city, or language.
 */
export function registerNativeResumeHandler(onResume: () => void): () => void {
  if (!isNativePlatform()) return () => {};
  let removed = false;
  let removeFn: (() => Promise<void>) | null = null;

  void CapApp.addListener('appStateChange', ({ isActive }) => {
    if (isActive) onResume();
  }).then((handle) => {
    if (removed) {
      void handle.remove();
    } else {
      removeFn = () => handle.remove();
    }
  });

  return () => {
    removed = true;
    if (removeFn) void removeFn();
  };
}
