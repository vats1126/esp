import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Capacitor configuration for Should I? Android release.
 * - Bundles local production web assets from `dist/`.
 * - Never sets `server.url` to a remote host or local IP.
 * - Uses HTTPS scheme, forbids cleartext/mixed content, disables WebView debugging in production.
 */
const config: CapacitorConfig = {
  appId: 'in.shouldi.planner',
  appName: 'Should I?',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    webContentsDebuggingEnabled: false,
    backgroundColor: '#FFFFFF',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      launchAutoHide: true,
      backgroundColor: '#FFFFFF',
      showSpinner: false,
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#FFFFFF',
      overlaysWebView: false,
    },
  },
};

export default config;
