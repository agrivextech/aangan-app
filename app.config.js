const { existsSync } = require('node:fs');
const { AndroidConfig, withAndroidManifest } = require('expo/config-plugins');

const FIREBASE_KEY = './google-services.json';

/** Android refuses plain http outside debug builds; a test build against a local API needs it. */
const withPlainHttp = (config) =>
  withAndroidManifest(config, (mod) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
    app.$['android:usesCleartextTraffic'] = 'true';
    return mod;
  });

/** Adds what depends on the machine that builds: the API address and the Firebase key. */
module.exports = ({ config }) => {
  const isPlainHttp = process.env.EXPO_PUBLIC_API_URL?.startsWith('http://');
  return {
    ...config,
    plugins: [...config.plugins, ...(isPlainHttp ? [withPlainHttp] : [])],
    android: {
      ...config.android,
      // Without the key the app still builds, but alerts show only inside it.
      ...(existsSync(FIREBASE_KEY) && { googleServicesFile: FIREBASE_KEY }),
    },
  };
};
