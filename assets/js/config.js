/*!
 * config.js — the only file you need to edit before launch.
 *
 * The object is deep-frozen and defined as a read-only property, so a visitor
 * cannot flip a switch from the browser console: every property refuses writes
 * and the global itself cannot be replaced.
 *
 * There is deliberately NO access code and NO hash in this file. The paid
 * report is built on the server and released by netlify/functions/unlock.js
 * only after the buyer's code (or Creem / Polar licence key) is verified
 * against an environment variable that lives in Netlify, not in the bundle.
 * See LAUNCH_GUIDE.md §3-3 and §3-5 for the exact settings.
 *
 * What a visitor can see here: product names, prices and checkout links. All
 * three of those are meant to be public.
 */
(function () {
  'use strict';

  var KSAJU_CONFIG = {
    // ── Brand ──────────────────────────────────────────────────────────────
    siteName: 'Four Pillars',
    siteTagline: 'Korean Saju for the year ahead',
    siteUrl: 'https://saju4pillars.netlify.app', // ← live domain (share card footer), change only if the domain moves
    supportEmail: 'hello@saju4pillars.netlify.app', // ← TODO: netlify.app does not receive mail; point this at a real inbox before the page shows it (it is not rendered anywhere yet)

    // ── Product 1: the 2027 report ─────────────────────────────────────────
    priceLabel: '$1.99',
    productName: 'The 2027 Fire Goat Report',

    // Paste your checkout link here. One line. Works with Polar, Creem,
    // Gumroad, Paddle, or any hosted payment page. Must be https:// — any
    // other scheme is refused before it reaches the button.
    // Leave it empty to keep the site in review mode.
    checkoutUrl: '',

    // ── Product 2: lifetime love ───────────────────────────────────────────
    lifetimeLovePriceLabel: '$1.99',
    lifetimeLoveProductName: 'The Lifetime Love Report',
    lifetimeLoveCheckoutUrl: '',

    // ── Product 3: compatibility ───────────────────────────────────────────
    compatPriceLabel: '$2.99',
    compatProductName: 'The Love & Chemistry Saju Report',
    compatCheckoutUrl: '',

    // ── Copy ───────────────────────────────────────────────────────────────
    freeCta: 'Read my chart — free',
    disclaimer:
      'Saju is a traditional Korean reading of birth data, offered here for reflection and enjoyment. ' +
      'It is not medical, financial, legal or psychological advice, and it does not predict the future.',
  };

  function deepFreeze(obj) {
    Object.keys(obj).forEach(function (k) {
      var v = obj[k];
      if (v && typeof v === 'object') deepFreeze(v);
    });
    return Object.freeze(obj);
  }

  deepFreeze(KSAJU_CONFIG);
  Object.defineProperty(window, 'KSAJU_CONFIG', {
    value: KSAJU_CONFIG,
    writable: false,
    configurable: false,
    enumerable: true,
  });
})();
