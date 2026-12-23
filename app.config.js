const { existsSync } = require('node:fs');

const FIREBASE_KEY = './google-services.json';

/** Adds the Firebase key when it is there; without it the app builds, but alerts stay inside it. */
module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    ...(existsSync(FIREBASE_KEY) && { googleServicesFile: FIREBASE_KEY }),
  },
});
