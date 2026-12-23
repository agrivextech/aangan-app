/**
 * Android's JavaScript engine leaves out some of Intl. Each part loads only when
 * it is missing, and in this order, because the later ones need the earlier.
 * `require` instead of `import` is what makes it conditional.
 */
/* eslint-disable @typescript-eslint/no-require-imports */
if (!('Locale' in Intl)) require('@formatjs/intl-locale/polyfill.js');
if (!('PluralRules' in Intl)) {
  require('@formatjs/intl-pluralrules/polyfill-force.js');
  require('@formatjs/intl-pluralrules/locale-data/en.js');
  require('@formatjs/intl-pluralrules/locale-data/ne.js');
}
if (!('RelativeTimeFormat' in Intl)) {
  require('@formatjs/intl-relativetimeformat/polyfill-force.js');
  require('@formatjs/intl-relativetimeformat/locale-data/en.js');
  require('@formatjs/intl-relativetimeformat/locale-data/ne.js');
}
