/*!
 * config.js — the only file you need to edit before launch.
 *
 * The object is deep-frozen and defined as a read-only property, so a visitor
 * cannot flip a switch from the browser console: every property refuses writes
 * and the global itself cannot be replaced.
 *
 * There is deliberately NO access code and NO hash in this file. The paid
 * report is built on the server and released by netlify/functions/unlock.js
 * only after the buyer's Dodo Payments licence key (or a Creem / Polar key)
 * is verified. The API key and the signing secret live in Netlify's
 * environment variables (and in the git-ignored .env locally), never here.
 * See LAUNCH_GUIDE.md §3-3 and §3-5 for the exact settings.
 *
 * What a visitor can see here: product names, prices and checkout links. All
 * three of those are meant to be public.
 */
(function () {
  'use strict';

  var KSAJU_CONFIG = {
    // ── Brand ──────────────────────────────────────────────────────────────
    siteName: '4pillars',
    siteTagline: 'Korean Saju for the year ahead',
    siteUrl: 'https://saju4pillars.netlify.app', // ← live domain (share card footer), change only if the domain moves
    supportEmail: 'hello@saju4pillars.netlify.app', // ← TODO: netlify.app does not receive mail; point this at a real inbox before the page shows it (it is not rendered anywhere yet)

    // ── Product 1: the 2027 report ─────────────────────────────────────────
    priceLabel: '$1.99',
    productName: 'The 2027 Fire Goat Report',

    // Dodo Payments static payment link. Must be https:// — any other scheme
    // is refused before it reaches the button. The link below is the TEST-MODE
    // product (test.checkout.dodopayments.com); swap in the live product id
    // once live payments are enabled (LAUNCH_GUIDE.md §Dodo lists both).
    // redirect_url brings the buyer back here, and the payment id in that
    // return is what opens the report — no code to type.
    // Leave a link empty to keep that product in review mode.
    checkoutUrl:
      'https://test.checkout.dodopayments.com/buy/pdt_0NtbCOPzeduZGWRDczGJ8?quantity=1&showDiscounts=false' +
      '&redirect_url=https%3A%2F%2Fsaju4pillars.netlify.app%2F',

    // ── Product 2: lifetime love ───────────────────────────────────────────
    lifetimeLovePriceLabel: '$1.99',
    lifetimeLoveProductName: 'The Lifetime Love Report',
    lifetimeLoveCheckoutUrl:
      'https://test.checkout.dodopayments.com/buy/pdt_0NtbCXbMXeArgVeUISDAq?quantity=1&showDiscounts=false' +
      '&redirect_url=https%3A%2F%2Fsaju4pillars.netlify.app%2F',

    // ── Product 3: compatibility ───────────────────────────────────────────
    compatPriceLabel: '$2.99',
    compatProductName: 'The Love & Chemistry Saju Report',
    compatCheckoutUrl:
      'https://test.checkout.dodopayments.com/buy/pdt_0NtbChdiyvJYX3Hq5b0wB?quantity=1&showDiscounts=false' +
      '&redirect_url=https%3A%2F%2Fsaju4pillars.netlify.app%2F',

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
