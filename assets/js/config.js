/*!
 * config.js — the only file you need to edit before launch.
 *
 * The object is deep-frozen and defined as a read-only property, so a visitor
 * cannot flip a switch from the browser console: every property refuses writes
 * and the global itself cannot be replaced. This is a speed bump, not
 * a lock: the page itself runs in the visitor's browser, so anyone who edits the
 * delivered JavaScript can skip any client-side check. Set real prices, keep the
 * paid text out of the public bundle, and see docs/cloudflare-gate-example.js
 * for checking a Polar licence on the server before sending the report.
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
    // Gumroad, Paddle, or any hosted payment page.
    // Leave it empty to keep the site in review mode.
    checkoutUrl: '',

    // Access code the buyer receives after payment (see LAUNCH_GUIDE.md §3-3).
    // Buyers type it on the unlock screen; the comparison hash below is all
    // this file carries. Generate a new line with:
    //   python3 -c "import hashlib;print(hashlib.sha256(b'YOUR-CODE'.encode()).hexdigest())"
    // and give buyers YOUR-CODE (upper case; typing is case-insensitive).
    unlockCodeHash: '',

    // ── Product 2: lifetime love ───────────────────────────────────────────
    lifetimeLovePriceLabel: '$1.99',
    lifetimeLoveProductName: 'The Lifetime Love Report',
    lifetimeLoveCheckoutUrl: '',
    lifetimeLoveUnlockHash: '',

    // ── Product 3: compatibility ───────────────────────────────────────────
    compatPriceLabel: '$2.99',
    compatProductName: 'The Love & Chemistry Saju Report',
    compatCheckoutUrl: '',
    compatUnlockHash: '',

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
