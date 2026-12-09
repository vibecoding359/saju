/*!
 * app.js — UI wiring for the three readings (2027, lifetime love, compatibility).
 * Birth data lives only in the in-memory objects below. It is never written to
 * localStorage, sessionStorage, cookies or the URL, and disappears on reload.
 */
(function () {
  'use strict';

  var CFG = window.KSAJU_CONFIG;
  var Saju = window.Saju;
  var Reading = window.Reading;
  var Josa = window.Josa;
  var Compat = window.Compat;
  var CompatReading = window.CompatReading;
  var Lifetime = window.Lifetime;
  var LifetimeReading = window.LifetimeReading;
  var KCard = window.KCard;
  var Viral = window.Viral;
  var Zodiac = window.Zodiac;
  var I18n = window.KSajuI18n;
  var ReportOutline = window.ReportOutline;

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var STORE = {
    solo: 'ksaju.unlock.v1',
    love: 'ksaju.love.unlock.v1',
    compat: 'ksaju.compat.unlock.v1',
    lang: 'ksaju.lang',
    // Receipt tokens issued by the server gate. They are not the access code:
    // a signed, product-scoped receipt lets a buyer re-open what they paid for
    // without keeping the code (or the birth data) on the device.
    gate: {
      solo: 'ksaju.gate.v1',
      love: 'ksaju.gate.love.v1',
      compat: 'ksaju.gate.compat.v1',
    },
    // Creem licence instance id, so a reload validates instead of activating
    // again (each licence allows a single activation).
    licence: {
      solo: 'ksaju.licence.v1',
      love: 'ksaju.licence.love.v1',
      compat: 'ksaju.licence.compat.v1',
    },
    instance: 'ksaju.instance',
    // A checkout in progress (sessionStorage, this tab only): the calculated
    // chart the gate needs — pillars and what is derived from them, never the
    // birth date or time — plus the mode, so the report can open by itself
    // when Dodo sends the buyer back.
    pending: 'ksaju.pending.v1',
    // A paid payment id kept for 24h when this tab lost the chart. It is not
    // personal data; it is redeemed on the next submit instead of a code.
    claim: {
      solo: 'ksaju.claim.v1',
      love: 'ksaju.claim.love.v1',
      compat: 'ksaju.claim.compat.v1',
    },
  };

  var state = {
    lang: 'en',
    mode: 'solo',
    genderSolo: 'unspecified',
    genderLove: null,
    genderA: 'unspecified',
    genderB: 'unspecified',
    solo: null,
    love: null,
    compat: null,
    // One birth profile shared by the three tabs. In memory only — never stored.
    person: { date: '', time: '12:00', unknown: false, tz: 'auto', gender: 'unspecified' },
    cardType: 'solo',
    cardBlob: null,
    hook: null,
    ratio: 'story',
    unlockTarget: 'solo',
    // Paid chapters come from the server gate, never from a bundled module.
    reports: { solo: null, love: null, compat: null },
    loading: { solo: false, love: false, compat: false },
    busy: false,
  };

  function t(key) { return I18n.get(state.lang, key); }

  // Anything that reaches innerHTML goes through this first. The readings are
  // generated from our own data files, but escaping here means a future data
  // file, translation or name can never become markup.
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function flag(key) { try { return localStorage.getItem(key) === '1'; } catch (e) { return false; } }
  function ko() { return state.lang === 'ko'; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function elColor(i) { return Zodiac.COLORS[i]; }

  function hexA(hex, a) {
    var h = hex.replace('#', '');
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  /**
   * The illustration shows the animal of the *day branch*; the frame, ring,
   * glow and pill around it take the colour of the *day master*'s element
   * (목 green, 화 coral, 토 butter yellow, 금 silver grey, 수 blue). Same rule
   * in the share cards. The tint is deliberately strong: the animals carry their
   * own palette, so the day-master colour has to ring them clearly.
   */
  function paintZodiacBadge(node, element) {
    if (!node) return;
    var c = elColor(element);
    // Silver grey is too pale to read as a ring on cream paper: deepen it.
    var ring = element === 3 ? shade(c, -0.16) : c;
    node.style.setProperty('--zt', hexA(c, .26));
    node.style.setProperty('--zt-ring', ring);
    node.style.setProperty('--zt-glow', hexA(c, .4));
    node.style.setProperty('--zt-deep', shade(c, -0.18));
  }

  // A darker or lighter version of a hex colour, for text on the element pill.
  function shade(hex, amount) {
    var h = hex.replace('#', '');
    var n = parseInt(h, 16);
    var ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    return '#' + ch.map(function (v) {
      var x = Math.round(v + 255 * amount);
      x = Math.max(0, Math.min(255, x));
      return (x < 16 ? '0' : '') + x.toString(16);
    }).join('');
  }
  function elName(i) { return ko() ? ['목', '화', '토', '금', '수'][i] : Saju.ELEMENTS[i]; }
  function subj(word) {
    return Josa.part(word, '이', '가');
  }

  /* ── Formatting ─────────────────────────────────────────────────────── */

  function fmtDate(y, m, d) {
    if (ko()) return y + '년 ' + m + '월 ' + d + '일';
    var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return d + ' ' + months[m - 1] + ' ' + y;
  }

  function offsetLabel(min) {
    var sign = min < 0 ? '−' : '+';
    var abs = Math.abs(min);
    var h = Math.floor(abs / 60), m = abs % 60;
    return 'GMT' + sign + h + (m ? ':' + pad2(m) : '');
  }

  function jdToLocal(jd, offsetMin) {
    return new Date((jd - 2440587.5) * 86400000 + offsetMin * 60000);
  }

  function fmtTermTime(jd, offsetMin) {
    var d = jdToLocal(jd, offsetMin);
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    if (ko()) return d.getUTCFullYear() + '년 ' + (d.getUTCMonth() + 1) + '월 ' + d.getUTCDate() + '일 ' +
      pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes()) + ' (' + offsetLabel(offsetMin) + ')';
    return d.getUTCDate() + ' ' + months[d.getUTCMonth()] + ' ' + d.getUTCFullYear() + ', ' +
      pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes()) + ' ' + offsetLabel(offsetMin);
  }

  function deviceOffsetFor(y, m, d) {
    var dt = new Date(y, m - 1, d, 12, 0, 0);
    return -dt.getTimezoneOffset();
  }

  /* ── Time zones ─────────────────────────────────────────────────────── */

  var ZONES = [
    { min: -480, label: 'Los Angeles' }, { min: -420, label: 'Denver' },
    { min: -360, label: 'Chicago' }, { min: -300, label: 'New York' },
    { min: -240, label: 'Halifax' }, { min: -180, label: 'São Paulo' },
    { min: 0, label: 'London' }, { min: 60, label: 'Berlin · Paris' },
    { min: 120, label: 'Athens · Cairo' }, { min: 180, label: 'Moscow · Riyadh' },
    { min: 270, label: 'Tehran' }, { min: 330, label: 'Mumbai · Delhi' },
    { min: 345, label: 'Kathmandu' }, { min: 420, label: 'Bangkok · Jakarta' },
    { min: 480, label: 'Beijing · Singapore' }, { min: 525, label: 'Yangon' },
    { min: 540, label: 'Seoul · Tokyo' }, { min: 570, label: 'Adelaide' },
    { min: 600, label: 'Sydney · Brisbane' }, { min: 720, label: 'Auckland' },
    { min: 780, label: 'Apia' },
  ];

  function buildTzSelect(sel, summary) {
    if (!sel) return;
    var prev = sel.value;
    var devMin = -new Date().getTimezoneOffset();
    var autoLabel = ko() ? '자동 — ' + offsetLabel(devMin) : 'Auto — ' + offsetLabel(devMin);
    var opts = ['<option value="auto">' + autoLabel + '</option>'];
    var seen = {};
    for (var h = -12; h <= 14; h++) {
      var mins = h * 60;
      var z = ZONES.filter(function (zz) { return zz.min === mins; })[0];
      opts.push('<option value="' + mins + '">' + esc(offsetLabel(mins) + (z ? ' — ' + z.label : '')) + '</option>');
      seen[mins] = true;
    }
    ZONES.forEach(function (z) {
      if (!seen[z.min]) opts.push('<option value="' + z.min + '">' + esc(offsetLabel(z.min) + ' — ' + z.label) + '</option>');
    });
    sel.innerHTML = opts.join('');
    sel.value = prev && sel.querySelector('option[value="' + prev + '"]') ? prev : 'auto';
    if (summary) summary.textContent = sel.value === 'auto' ? offsetLabel(devMin) : offsetLabel(parseInt(sel.value, 10));
  }

  function resolveOffset(sel, y, m, d) {
    if (!sel || sel.value === 'auto') return deviceOffsetFor(y, m, d);
    return parseInt(sel.value, 10);
  }

  /* ── One birth profile across the three tabs (memory only) ──────────── */

  // The 2027 tab, the lifetime-love tab and Person A of the compatibility tab
  // all describe the same person, so they share one profile. It lives in
  // `state.person` and is written to the form fields as tabs change; it is
  // never persisted anywhere.
  var PERSON_GROUPS = [
    { mode: 'solo', date: '#birth-date', time: '#birth-time', unknown: '#time-unknown', tz: '#timezone', hint: '#time-hint', gender: '.seg[data-gender]' },
    { mode: 'lifetime', date: '#love-date', time: '#love-time', unknown: '#love-unknown', tz: '#love-tz', hint: null, gender: '.seg[data-gender-love]' },
    { mode: 'compat', date: '#a-date', time: '#a-time', unknown: '#a-unknown', tz: '#a-tz', hint: null, gender: '.seg[data-gender-a]' },
  ];

  function capturePerson(g) {
    state.person.date = $(g.date).value;
    state.person.time = $(g.time).value;
    state.person.unknown = $(g.unknown).checked;
    state.person.tz = $(g.tz).value;
  }

  function paintGenderGroup(sel, value) {
    $$(sel).forEach(function (b) {
      var val = b.getAttribute('data-gender') || b.getAttribute('data-gender-love') ||
        b.getAttribute('data-gender-a') || b.getAttribute('data-gender-b');
      var on = val === value;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function paintPersonGroup(g) {
    var p = state.person;
    if ($(g.date).value !== p.date) $(g.date).value = p.date;
    if ($(g.time).value !== p.time) $(g.time).value = p.time;
    $(g.unknown).checked = p.unknown;
    $(g.time).disabled = p.unknown;
    if ($(g.tz).value !== p.tz) $(g.tz).value = p.tz;
    var summary = { '#timezone': '#tz-summary', '#love-tz': '#love-tz-summary', '#a-tz': '#a-tz-summary' }[g.tz];
    if (summary && $(summary)) {
      var devMin = -new Date().getTimezoneOffset();
      $(summary).textContent = $(g.tz).value === 'auto' ? offsetLabel(devMin) : offsetLabel(parseInt($(g.tz).value, 10));
    }
    if (g.hint && $(g.hint)) $(g.hint).textContent = p.unknown ? t('form.hintUnknown') : t('form.hintTime');
    paintGenderGroup(g.gender, p.gender);
  }

  function setPersonGender(value) {
    state.person.gender = value;
    state.genderSolo = value;
    state.genderLove = value === 'unspecified' ? null : value;
    state.genderA = value;
    PERSON_GROUPS.forEach(function (g) { paintGenderGroup(g.gender, value); });
  }

  function bindPersonSync() {
    PERSON_GROUPS.forEach(function (g) {
      ['date', 'time', 'unknown', 'tz'].forEach(function (key) {
        var node = $(g[key]);
        if (!node) return;
        node.addEventListener('change', function () {
          capturePerson(g);
          PERSON_GROUPS.forEach(function (other) { if (other !== g) paintPersonGroup(other); });
        });
      });
    });
  }

  /* ── Mode switching ─────────────────────────────────────────────────── */

  function setMode(mode, scroll) {
    state.mode = mode;
    $$('.mode-tab').forEach(function (b) {
      var on = b.getAttribute('data-mode') === mode;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('[data-mode-panel]').forEach(function (p) {
      p.hidden = p.getAttribute('data-mode-panel') !== mode;
    });
    // Restart the small enter animation on the panel that just appeared.
    var activePanel = $('[data-mode-panel="' + mode + '"]');
    if (activePanel) {
      activePanel.style.animation = 'none';
      void activePanel.offsetWidth;
      activePanel.style.animation = '';
    }

    var cap = mode.charAt(0).toUpperCase() + mode.slice(1);
    $('#hero-title').innerHTML = t('hero.' + mode + 'Title');
    $('#hero-lede').textContent = t('hero.' + mode + 'Lede');
    $('#form-head').textContent = t('form.' + (mode === 'compat' ? 'compatHead' : mode === 'lifetime' ? 'lifetimeHead' : 'soloHead'));
    $('#form-sub').textContent = t('form.' + (mode === 'compat' ? 'compatSub' : mode === 'lifetime' ? 'lifetimeSub' : 'soloSub'));
    $('#submit-label').textContent = t('form.submit' + cap);

    hideAllResults();
    if (mode === 'solo' && state.solo) show('solo-result');
    if (mode === 'lifetime' && state.love) show('love-result');
    if (mode === 'compat' && state.compat) show('compat-result');
    PERSON_GROUPS.forEach(function (g) { if (g.mode === mode) paintPersonGroup(g); });
    clearFormError();
    if (scroll) $('#read').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function hideAllResults() {
    ['solo-result', 'love-result', 'compat-result'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = true;
    });
  }

  function show(id) {
    var el = document.getElementById(id);
    if (el) el.hidden = false;
  }

  /* ── Form ───────────────────────────────────────────────────────────── */

  function initForm() {
    buildTzSelect($('#timezone'), $('#tz-summary'));
    buildTzSelect($('#love-tz'), $('#love-tz-summary'));
    buildTzSelect($('#a-tz'), $('#a-tz-summary'));
    buildTzSelect($('#b-tz'), $('#b-tz-summary'));

    ['#birth-date', '#love-date', '#a-date', '#b-date'].forEach(function (sel) { attachDateMask($(sel)); });

    bindUnknown('#time-unknown', '#birth-time', '#time-hint');
    bindUnknown('#love-unknown', '#love-time', null);
    bindUnknown('#a-unknown', '#a-time', null);
    bindUnknown('#b-unknown', '#b-time', null);
    bindPersonSync();

    bindSegments('.seg[data-gender]', function (v) { setPersonGender(v); });
    bindSegments('.seg[data-gender-love]', function (v) { setPersonGender(v); });
    bindSegments('.seg[data-gender-a]', function (v) { setPersonGender(v); });
    bindSegments('.seg[data-gender-b]', function (v) { state.genderB = v; });

    $$('.mode-tab').forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
    });

    $$('.lang-btn').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang-btn')); });
    });

    $('#chart-form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (state.mode === 'solo') submitSolo();
      else if (state.mode === 'lifetime') submitLove();
      else submitCompat();
    });

    $('#edit-btn').addEventListener('click', backToForm);
    $('#love-change-btn').addEventListener('click', backToForm);
    $('#compat-change-btn').addEventListener('click', backToForm);

    $('#solo-unlock-btn').addEventListener('click', function () { openUnlock('solo'); });
    $('#love-unlock-btn').addEventListener('click', function () { openUnlock('love'); });
    $('#compat-unlock-btn').addEventListener('click', function () { openUnlock('compat'); });
    // Paying starts the pending record; the checkout page then takes this tab
    // and Dodo brings it back with ?payment_id=… (see resumeReturn).
    var payLink = $('#checkout-link');
    if (payLink) payLink.addEventListener('click', function () { savePending(state.unlockTarget); });
    var bannerX = $('#paid-banner-x');
    if (bannerX) bannerX.addEventListener('click', function () { banner(''); });
    // Every unlocked report (2027, lifetime love, compatibility) saves to PDF the
    // same way: the browser's own print dialog on the @media print stylesheet.
    $$('.print-btn').forEach(function (b) {
      b.addEventListener('click', function () { window.print(); });
    });

    $('#share-card-btn').addEventListener('click', function () { openShare('solo'); });
    $('#love-share-btn').addEventListener('click', function () { openShare('love'); });
    $('#compat-share-btn').addEventListener('click', function () { openShare('compat'); });
    $('#hook-save-btn').addEventListener('click', function () { openShare('hook'); });
    $('#download-card').addEventListener('click', downloadCard);
    $('#native-share').addEventListener('click', nativeShare);
    $$('.ratio-toggle .seg').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.ratio-toggle .seg').forEach(function (x) { x.classList.remove('is-on'); });
        b.classList.add('is-on');
        state.ratio = b.getAttribute('data-ratio');
        paintCard();
      });
    });

    $$('[data-close]').forEach(function (b) { b.addEventListener('click', closeModals); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModals(); });

    // One tap on a contents row opens the same unlock dialog as the CTA.
    document.addEventListener('click', function (e) {
      var node = e.target && e.target.closest ? e.target.closest('[data-unlock-target]') : null;
      if (node) openUnlock(node.getAttribute('data-unlock-target'));
    });

    $$('[data-demo-fill]').forEach(function (b) {
      b.addEventListener('click', function () { runSample(b.getAttribute('data-demo-fill')); });
    });

    $('#year-now').textContent = new Date().getFullYear();
    var tabPrices = { solo: CFG.priceLabel, lifetime: CFG.lifetimeLovePriceLabel, compat: CFG.compatPriceLabel };
    Object.keys(tabPrices).forEach(function (mode) {
      var el = $('.mode-tab[data-mode="' + mode + '"] .mt-price');
      if (el) el.textContent = tabPrices[mode];
    });
    $$('#solo-report .price, #love-report .price, #compat-report .price').forEach(function (n, i) {
      n.textContent = i === 2 ? CFG.compatPriceLabel : i === 0 ? CFG.priceLabel : CFG.lifetimeLovePriceLabel;
    });
    $('#disclaimer').textContent = t('disclaimer');
    $('#love-disclaimer').textContent = t('disclaimer');
    $('#compat-disclaimer').textContent = t('disclaimer');
    renderZodiacStrip();
  }

  function bindUnknown(checkSel, timeSel, hintSel) {
    var c = $(checkSel), tm = $(timeSel);
    c.addEventListener('change', function () {
      tm.disabled = c.checked;
      if (hintSel) $(hintSel).textContent = c.checked ? t('form.hintUnknown') : t('form.hintTime');
    });
  }

  /**
   * The "try an example" chip: fills a real sample chart and reads it at once,
   * so a first-time visitor sees the whole product before typing anything.
   * The values live only in the form and in memory, exactly like typed ones.
   */
  function runSample(mode) {
    state.person.date = '1995-03-21';
    state.person.time = '08:30';
    state.person.unknown = false;
    state.person.tz = 'auto';
    setPersonGender('female');
    PERSON_GROUPS.forEach(paintPersonGroup);
    if (mode === 'compat') {
      $('#b-date').value = '1992-11-05';
      $('#b-time').value = '22:10';
      $('#b-unknown').checked = false;
      $('#b-time').disabled = false;
      $('#b-tz').value = 'auto';
      state.genderB = 'male';
      $$('.seg[data-gender-b]').forEach(function (b) {
        var on = b.getAttribute('data-gender-b') === 'male';
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if (mode !== state.mode) setMode(mode);
    clearFormError();
    if (mode === 'solo') submitSolo();
    else if (mode === 'lifetime') submitLove();
    else submitCompat();
  }

  function bindSegments(sel, cb) {
    var btns = $$(sel);
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        btns.forEach(function (b) { b.classList.remove('is-on'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('is-on');
        btn.setAttribute('aria-pressed', 'true');
        cb(btn.getAttribute('data-gender') || btn.getAttribute('data-gender-love') ||
          btn.getAttribute('data-gender-a') || btn.getAttribute('data-gender-b'));
      });
    });
  }

  function backToForm() {
    hideAllResults();
    $('#read').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function showFormError(msg) {
    var p = $('#form-error');
    if (!p) {
      p = document.createElement('p');
      p.id = 'form-error';
      p.className = 'code-error';
      p.style.textAlign = 'center';
      $('#chart-form').insertBefore(p, $('#submit-btn'));
    }
    p.textContent = msg;
    p.hidden = false;
  }

  function clearFormError() {
    var p = $('#form-error');
    if (p) p.hidden = true;
  }

  /* ── Language ───────────────────────────────────────────────────────── */

  function setLang(lang) {
    state.lang = lang;
    try { localStorage.setItem(STORE.lang, lang); } catch (e) {}
    I18n.apply(lang);
    buildTzSelect($('#timezone'), $('#tz-summary'));
    buildTzSelect($('#love-tz'), $('#love-tz-summary'));
    buildTzSelect($('#a-tz'), $('#a-tz-summary'));
    buildTzSelect($('#b-tz'), $('#b-tz-summary'));
    $('#disclaimer').textContent = t('disclaimer');
    $('#love-disclaimer').textContent = t('disclaimer');
    $('#compat-disclaimer').textContent = t('disclaimer');
    var soloHint = $('#time-hint');
    if (soloHint) soloHint.textContent = $('#time-unknown').checked ? t('form.hintUnknown') : t('form.hintTime');
    setMode(state.mode);
    if (state.solo) renderSolo();
    if (state.love) renderLove();
    if (state.compat) renderCompat();
  }

  /* ── Submit: 2027 ───────────────────────────────────────────────────── */

  function readDate(sel) {
    return parseDateText($(sel).value);
  }

  /**
   * Dates are typed, not picked. "19950321", "1995.03.21", "1995/3/21" and
   * "1995-03-21" all read the same; the field re-formats as you type and the
   * value is checked against the real calendar (leap years included).
   */
  function parseDateText(value) {
    var raw = String(value == null ? '' : value).trim();
    if (!raw) return { ok: false, reason: 'empty' };
    var m = raw.match(/^(\d{4})\s*[-.\/]\s*(\d{1,2})\s*[-.\/]\s*(\d{1,2})$/);
    var y, mo, d;
    if (m) {
      y = parseInt(m[1], 10); mo = parseInt(m[2], 10); d = parseInt(m[3], 10);
    } else {
      var digits = raw.replace(/[^0-9]/g, '');
      if (!/^[0-9]{6,8}$/.test(digits)) return { ok: false, reason: 'format' };
      y = parseInt(digits.slice(0, 4), 10);
      var rest = digits.slice(4);
      if (rest.length === 4) { mo = parseInt(rest.slice(0, 2), 10); d = parseInt(rest.slice(2), 10); }
      else if (rest.length === 3) {
        var two = parseInt(rest.slice(0, 2), 10);
        if (two >= 1 && two <= 12) { mo = two; d = parseInt(rest.slice(2), 10); }
        else { mo = parseInt(rest.slice(0, 1), 10); d = parseInt(rest.slice(1), 10); }
      } else { mo = parseInt(rest.slice(0, 1), 10); d = parseInt(rest.slice(1, 2), 10); }
    }
    if (y < 1900 || y > 2050) return { ok: false, reason: 'range' };
    if (mo < 1 || mo > 12) return { ok: false, reason: 'invalid' };
    var days = [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (d < 1 || d > days[mo - 1]) return { ok: false, reason: 'invalid' };
    var stamp = new Date(y, mo - 1, d);
    var today = new Date();
    if (stamp.getTime() > today.setHours(23, 59, 59, 999)) return { ok: false, reason: 'future' };
    return { ok: true, y: y, m: mo, d: d, iso: y + '-' + pad2(mo) + '-' + pad2(d) };
  }

  function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }

  function dateErrorKey(reason) {
    if (reason === 'range') return 'form.errRange';
    if (reason === 'invalid') return 'form.errDateInvalid';
    if (reason === 'future') return 'form.errFuture';
    if (reason === 'format') return 'form.errDateFormat';
    return 'form.errDate';
  }

  function markInvalid(sel, on) {
    var node = $(sel);
    if (!node) return;
    node.classList.toggle('is-invalid', !!on);
    if (on) node.setAttribute('aria-invalid', 'true');
    else node.removeAttribute('aria-invalid');
  }

  // Re-format while typing: digits in, YYYY-MM-DD out, caret kept in place.
  function attachDateMask(input) {
    if (!input) return;
    input.addEventListener('input', function () {
      var start = input.selectionStart == null ? input.value.length : input.selectionStart;
      var before = input.value.slice(0, start).replace(/[^0-9]/g, '').length;
      var digits = input.value.replace(/[^0-9]/g, '').slice(0, 8);
      var out = digits;
      if (digits.length > 6) out = digits.slice(0, 4) + '-' + digits.slice(4, 6) + '-' + digits.slice(6);
      else if (digits.length > 4) out = digits.slice(0, 4) + '-' + digits.slice(4);
      if (out !== input.value) {
        input.value = out;
        var pos = 0, seen = 0;
        while (pos < out.length && seen < before) { if (/[0-9]/.test(out[pos])) seen += 1; pos += 1; }
        try { input.setSelectionRange(pos, pos); } catch (e) {}
      }
      markInvalid('#' + input.id, false);
    });
    input.addEventListener('blur', function () {
      var res = parseDateText(input.value);
      if (res.ok) {
        if (input.value !== res.iso) input.value = res.iso;
        return;
      }
      // "1995.3.21" typed with single digits re-groups oddly while typing;
      // rebuild it from the digits the person actually entered.
      var digits = input.value.replace(/[^0-9]/g, '');
      var again = parseDateText(digits);
      if (again.ok) input.value = again.iso;
    });
  }

  // Korea keeps KST (UTC+9) all year but the classical almanac still reads the
  // hour pillars on true solar time for Seoul, which runs about 30 minutes behind
  // the clock. Other zones are read as entered, with no correction.
  function solarCorrectionFor(offsetMinutes) {
    return offsetMinutes === 540 ? -30 : 0;
  }

  function submitSolo() {
    clearFormError();
    var dt = readDate('#birth-date');
    if (!dt.ok) {
      markInvalid('#birth-date', true);
      $('#birth-date').focus();
      showFormError(t(dateErrorKey(dt.reason)));
      return;
    }
    markInvalid('#birth-date', false);

    var unknown = $('#time-unknown').checked;
    var timeVal = $('#birth-time').value || '12:00';
    var tp = timeVal.split(':').map(Number);
    var offset = resolveOffset($('#timezone'), dt.y, dt.m, dt.d);
    var solar = solarCorrectionFor(offset);
    var chart = Saju.computeChart({
      year: dt.y, month: dt.m, day: dt.d, hour: tp[0], minute: tp[1],
      timeKnown: !unknown, timezoneOffsetMinutes: offset, solarCorrectionMinutes: solar,
    });

    state.solo = {
      chart: chart,
      input: { y: dt.y, m: dt.m, d: dt.d, hour: tp[0], minute: tp[1], unknown: unknown, offset: offset, solar: solar },
      gender: state.genderSolo,
      unlocked: hasAccess('solo'),
    };
    state.reports.solo = null;
    renderSolo();
    show('solo-result');
    requestAnimationFrame(function () { $('#solo-result').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    maybeClaim('solo');
  }

  function renderSolo() {
    var s = state.solo;
    if (!s) return;
    var chart = s.chart, inp = s.input;
    var dm = chart.dayMaster;
    var arch = Reading.archetype(dm.stem, state.lang);
    var teaser = Reading.freeTeaser(chart, state.lang);

    var animal = Zodiac.meta(chart.pillars.year.branch, state.lang).name;
    var yearAnimal = ko() ? chart.sajuYear + '년 ' + animal + '해' : chart.sajuYear + ' ' + animal + ' year';
    var pillarsWord = inp.unknown ? (ko() ? '세 기둥' : 'Three pillars') : (ko() ? '네 기둥' : 'Four pillars');
    // A report reopened from a checkout return has no birth date to show: the
    // page kept the pillars, not the date, so the header says what it has.
    if (inp.y) {
      $('#result-date-label').textContent = fmtDate(inp.y, inp.m, inp.d);
      var timeStr = inp.unknown ? (ko() ? '시각 모름' : 'birth time unknown') : pad2(inp.hour) + ':' + pad2(inp.minute);
      $('#result-sub').textContent = pillarsWord + ' · ' + timeStr + ' · ' + offsetLabel(inp.offset) + ' · ' + yearAnimal;
    } else {
      $('#result-date-label').textContent = pillarsWord;
      $('#result-sub').textContent = yearAnimal;
    }

    // The animal's body wears the day master's element colour (wood green,
    // fire red, earth yellow, metal light grey, water blue).
    $('#zodiac-day').innerHTML = Zodiac.img(chart.pillars.day.branch, { lang: state.lang, eager: true, element: dm.element });
    paintZodiacBadge($('#zodiac-day').closest('.zodiac-card'), dm.element);
    var zel = $('#zodiac-el');
    if (zel) {
      zel.textContent = ko() ? '일간 ' + dm.ko + elName(dm.element) : 'Day Master · ' + dm.english;
      zel.style.setProperty('--zt-ink', (dm.element === 2 || dm.element === 3) ? '#33291F' : '#FFF8EC');
    }
    // Name the branch and its own element too, so the label says which animal it
    // is; the colour it wears is the day master's element.
    var zmeta = Zodiac.meta(chart.pillars.day.branch, state.lang, dm.element);
    var zlabel = $('#zodiac-day').closest('.zodiac-card').querySelector('.zodiac-label');
    if (zlabel) {
      zlabel.textContent = ko()
        ? '일지 · ' + zmeta.hanja + ' ' + zmeta.name + ' · ' + zmeta.elementName
        : 'Day branch · ' + zmeta.hanja + ' ' + zmeta.name + ' · ' + zmeta.elementName;
    }

    renderPillars(chart);
    renderCalcNote(chart, inp);
    renderElements(chart);
    renderDayMaster(dm, arch, teaser);
    renderNature(arch);
    renderHook(chart);
    renderYearTeaser(teaser, dm);
    renderReport($('#report-body'), state.reports.solo, s.unlocked, { recap: chart, inp: inp, unlockTarget: 'solo' });
    applySoloUnlockUI();
    staggerSections($('#solo-result'));
    ensureReport('solo');
  }

  // Copy that arrives all at once feels mechanical: each block gets a small
  // delay so the eye is led down the page.
  function staggerSections(root) {
    if (!root) return;
    var nodes = $$('.result-head, .hook, .chart-col > *, .reading-col > *', root);
    nodes.forEach(function (n, i) { n.style.setProperty('--i', Math.min(i, 10)); });
  }

  function renderPillars(chart) {
    var p = chart.pillars;
    var tz = chart.tenGods;
    var labels = ko()
      ? { year: '년주', month: '월주', day: '일주', hour: '시주' }
      : { year: 'Year', month: 'Month', day: 'Day', hour: 'Hour' };
    // Ten gods: the stem of the day pillar is the Day Master itself, so it is
    // labelled as such; every other column reads against it.
    var gods = {
      year: { stem: tz.year, branch: tz.yearBranch },
      month: { stem: tz.month, branch: tz.monthBranch },
      day: { stem: null, branch: tz.dayBranch },
      hour: tz.hour ? { stem: tz.hour, branch: tz.hourBranch } : null,
    };
    var html = '';
    ['year', 'month', 'day', 'hour'].forEach(function (k, idx) {
      var pil = p[k];
      var isDay = k === 'day';
      var mark = { year: '年', month: '月', day: '日', hour: '時' }[k];
      if (!pil) {
        html += '<div class="pillar pillar-empty" style="--i:' + idx + '"><div class="pillar-label"><span>' + esc(labels[k]) + '</span>' +
          '<span class="pil-mark">' + esc(mark) + '</span></div>' +
          '<div class="pillar-hanja">?</div><div class="pillar-roman">' + (ko() ? '시각 모름' : 'time unknown') + '</div></div>';
        return;
      }
      var stemCol = elColor(pil.stemElement);
      var branchCol = elColor(pil.branchElement);
      var stemRing = pil.stemElement === 3 ? shade(stemCol, -0.16) : stemCol;
      var style = '--i:' + idx +
        ';--p-tint:' + hexA(stemCol, .14) +
        ';--p-edge:' + stemRing +
        ';--p-stem:' + stemCol +
        ';--p-branch:' + branchCol +
        (isDay ? ';--dm-edge:' + stemRing : '');
      var g = gods[k];
      var gHtml = '';
      if (g) {
        if (g.stem) {
          gHtml += '<span class="pg pg-stem" title="' + (ko() ? '천간 십성' : 'stem ten god') + '">' +
            esc(ko() ? g.stem.ko : g.stem.en) + '</span>';
        } else {
          gHtml += '<span class="pg pg-stem" title="' + (ko() ? '일주 천간, 나' : 'the day master') + '">' +
            esc(ko() ? '일간' : 'Day Master') + '</span>';
        }
        if (g.branch) {
          gHtml += '<span class="pg pg-branch" title="' + (ko() ? '지지 십성' : 'branch ten god') + '">' +
            esc(ko() ? g.branch.ko : g.branch.en) + '</span>';
        }
      }
      html += '<div class="pillar' + (isDay ? ' day' : '') + '" style="' + style + '">' +
        '<div class="pillar-label"><span>' + esc(labels[k]) + '</span><span class="pil-mark">' + esc(mark) + '</span></div>' +
        '<div class="pillar-hanja"><span class="hz-stem">' + esc(pil.stemHanja) + '</span><span class="hz-branch">' + esc(pil.branchHanja) + '</span></div>' +
        '<div class="pillar-roman">' + esc(ko()
          ? Saju.STEMS_KO[pil.stem] + Saju.BRANCHES_KO[pil.branch]
          : pil.roman) + '</div>' +
        '<div class="pillar-el">' +
        '<span class="el-chip"><i style="background:' + stemRing + '"></i>' + esc(elName(pil.stemElement)) + '</span>' +
        '<span class="el-chip"><i style="background:' + (pil.branchElement === 3 ? shade(branchCol, -0.16) : branchCol) + '"></i>' + esc(elName(pil.branchElement)) + '</span>' +
        '</div>' +
        (gHtml ? '<div class="pillar-gods">' + gHtml + '</div>' : '') +
        '</div>';
    });
    $('#pillars').innerHTML = html;
    renderShensha(chart);
  }

  /* ── Shensha: the classical stars, as a quiet tag row ───────────────── */

  function renderShensha(chart) {
    var host = $('#shensha-bar');
    if (!host || !Saju.shensha) return;
    var list = Saju.shensha(chart);
    var whereNames = ko()
      ? { year: '년지', month: '월지', day: '일지', hour: '시지' }
      : { year: 'year', month: 'month', day: 'day', hour: 'hour' };
    var html = '<span class="shensha-label">' + (ko() ? '신살' : 'stars') + '</span>';
    if (!list.length) {
      html += '<span class="shensha-tag is-none">' + (ko() ? '눈에 띄는 신살 없음' : 'no notable stars') + '</span>';
    } else {
      list.forEach(function (s) {
        var m = Saju.shenshaMeta(s.key);
        if (!m) return;
        var label = ko() ? m.ko : m.en;
        var note = ko() ? m.koNote : m.enNote;
        var where = s.where.map(function (w) { return whereNames[w]; }).join(' · ');
        html += '<span class="shensha-tag" title="' + esc(label + ' — ' + note + ' (' + where + ')') + '">' + esc(label) + '</span>';
      });
    }
    host.innerHTML = html;
    host.hidden = false;
  }

  function renderCalcNote(chart, inp) {
    var term = chart.term;
    var solar = inp.solar || 0;
    var when = inp.y ? fmtTermTime(term.jd, inp.offset) : '';
    if (ko()) {
      $('#calc-note').textContent = '해와 달의 기둥은 절기에서 바뀝니다. 이 사주는 ' + chart.pillars.month.hanja +
        '월에 있고, 그 달은 ' + term.ko + '(' + term.name + ') ' + (when ? when + '에 시작됐습니다. ' : '절기에서 시작됩니다. ') +
        (solar === -30
          ? '한국은 진태양시 −30분을 적용해 시지를 정합니다. 그래서 시 경계와 날의 경계가 30분 늦습니다(오시 11:30–13:29, 일주 경계 23:30). '
          : '') +
        '날의 기둥은 23시(조자시)에 바뀌어 23:00–23:59 출생은 다음 날 기둥을 씁니다. 절기는 태양의 겉보기 황경으로 계산합니다.';
    } else {
      $('#calc-note').textContent = 'Year and month pillars turn on solar terms: this chart sits in the ' + chart.pillars.month.hanja +
        ' month, which ' + (when ? 'began at ' + term.name + ' (' + term.ko + ') on ' + when : 'runs inside ' + term.name + ' (' + term.ko + ')') +
        '. ' + (solar === -30
          ? 'Korea is read on true solar time (−30 min), so hour windows and the day boundary fall 30 minutes later than the clock (午時 11:30–13:29, day turn at 23:30). '
          : '') +
        'The day pillar turns at 23:00 (early Zi): a birth at 23:00–23:59 takes the next day’s pillar. Solar terms are computed from the Sun’s apparent longitude.';
    }
  }

  function renderElements(chart) {
    var max = Math.max.apply(null, chart.elements.counts) || 1;
    var bars = '';
    Saju.ELEMENTS.forEach(function (name, i) {
      bars += '<div class="bar-row">' +
        '<span class="bar-name">' + elName(i) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="--bi:' + i + ';background:' + elColor(i) + '" data-w="' + (chart.elements.counts[i] / max * 100) + '"></span></span>' +
        '<span class="bar-count">' + chart.elements.counts[i] + '</span></div>';
    });
    $('#bars').innerHTML = bars;
    $('#elements-tag').textContent = (chart.pillars.hour ? '8' : '6') + (ko() ? ' 글자' : ' characters');
    $('#radar').innerHTML = radarSVG(chart.elements.counts);

    var strongEl = 0, weakEl = 0;
    for (var i = 1; i < 5; i++) {
      if (chart.elements.counts[i] > chart.elements.counts[strongEl]) strongEl = i;
      if (chart.elements.counts[i] < chart.elements.counts[weakEl]) weakEl = i;
    }
    var dm = chart.dayMaster;
    if (ko()) {
      var strengthWord = dm.strength === 'strong' ? '든든히 지지받습니다' : dm.strength === 'delicate' ? '가볍게 지지받습니다' : '고르게 균형 잡혀 있습니다';
      $('#elements-note').textContent = elName(strongEl) + subj(elName(strongEl)) + ' 가장 많고 ' + elName(weakEl) + subj(elName(weakEl)) + ' 가장 적습니다. 일간은 ' +
        strengthWord + ' (숨은 천간과 월 계절을 반영해 ' + dm.supportRatio + '% 지지).';
    } else {
      var strengthWordEn = dm.strength === 'strong' ? 'well supported' : dm.strength === 'delicate' ? 'lightly supported' : 'evenly balanced';
      $('#elements-note').textContent = 'Most ' + elName(strongEl) + ', least ' + elName(weakEl) +
        '. Your Day Master is ' + strengthWordEn + ' (' + dm.supportRatio + '% supporting elements, counting hidden stems and the month season).';
    }
    requestAnimationFrame(function () {
      $$('.bar-fill').forEach(function (b) { b.style.width = b.getAttribute('data-w') + '%'; });
    });
  }

  function radarSVG(counts) {
    var cx = 90, cy = 92, R = 62;
    var max = Math.max.apply(null, counts) || 1;
    var pts = counts.map(function (c, i) {
      var a = (-90 + i * 72) * Math.PI / 180;
      var r = R * (0.16 + 0.84 * (c / max));
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    });
    function axis(i, r) {
      var a = (-90 + i * 72) * Math.PI / 180;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    }
    var svg = '<svg viewBox="0 0 180 184" xmlns="http://www.w3.org/2000/svg">';
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      var d = counts.map(function (_, i) { var q = axis(i, R * f); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ');
      svg += '<polygon points="' + d + '" fill="none" stroke="rgba(59,50,40,.10)" stroke-width="1"/>';
    });
    counts.forEach(function (_, i) {
      var q = axis(i, R);
      svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" stroke="rgba(59,50,40,.08)" stroke-width="1"/>';
      var l = axis(i, R + 16);
      svg += '<text x="' + l[0].toFixed(1) + '" y="' + (l[1] + 3).toFixed(1) + '" text-anchor="middle" font-size="8" font-family="Arial" letter-spacing=".5" fill="rgba(59,50,40,.45)">' + elName(i) + '</text>';
    });
    svg += '<polygon points="' + pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="rgba(233,122,94,.18)" stroke="#E97A5E" stroke-width="1.6" stroke-linejoin="round"/>';
    pts.forEach(function (q, i) {
      svg += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2.6" fill="' + elColor(i) + '"/>';
    });
    svg += '</svg>';
    return svg;
  }

  function renderDayMaster(dm, arch, teaser) {
    var dmColor = elColor(dm.element);
    var dark = dm.element === 2 || dm.element === 3; // earth and metal read better on ink
    $('#dm-hanja').textContent = dm.hanja;
    $('#dm-hanja').style.background = dmColor;
    $('#dm-hanja').style.color = dark ? '#33291F' : '#FFF8EC';
    $('#dm-name').textContent = arch.name;
    var strengthWord = dm.strength === 'strong' ? (ko() ? '강' : 'Strong') : dm.strength === 'delicate' ? (ko() ? '약' : 'Delicate') : (ko() ? '균형' : 'Balanced');
    var dmLine = ko()
      ? (dm.yinYang === 'Yang' ? '양 ' : '음 ') + elName(dm.element) + ' · ' + strengthWord
      : dm.english + ' · ' + strengthWord;
    $('#dm-sub').textContent = dmLine;
    $('#dm-sub').style.color = shade(dmColor, dark ? -0.45 : -0.12);
    $('#dm-roman').textContent = ko() ? dm.hanja + ' ' + dm.ko : dm.roman + ' · ' + dm.ko;
    $('#dm-essence').textContent = teaser.essence;
    $('#dm-keywords').innerHTML = teaser.keywords.map(function (k) { return '<li>' + esc(k) + '</li>'; }).join('');
  }

  function renderNature(arch) {
    $('#nature-tag').textContent = ko() ? '무료' : 'free';
    $('#year-goat').textContent = ko() ? '염소' : 'GOAT';
    $('#nature-text').textContent = arch.personality;
    $('#nature-strengths').innerHTML = (arch.strengths || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    $('#nature-shadow').textContent = arch.shadow;
  }

  /* ── Free viral hook: rarity, lucky colour, saju BGM ────────────────── */

  // The chart is in memory already; this adds the shareable one-liner at the
  // top of the free result. Nothing is stored and nothing leaves the page.
  function renderHook(chart) {
    if (!Viral || !chart) return;
    var h = Viral.hook(chart, state.lang);
    state.hook = h;

    $('#hook-badge').textContent = h.rarity.label;
    $('#hook-title').textContent = h.archetype.title;
    $('#hook-tier').textContent = ko()
      ? h.rarity.tier + ' · ' + h.pillar.ko + '(' + h.pillar.hanja + ') · ' + h.pillar.animal
      : h.rarity.tier + ' · ' + h.pillar.hanja + ' ' + h.pillar.roman + ' · ' + h.pillar.animal;
    $('#hook-traits').innerHTML = h.rarity.traits.map(function (x) {
      return '<li>' + esc(x) + '</li>';
    }).join('');

    $('#hook-swatch').style.background = h.color.hex;
    $('#hook-color-name').textContent = h.color.name;
    $('#hook-hex').textContent = String(h.color.hex).toUpperCase();
    $('#hook-why').textContent = h.color.why;

    $('#hook-genre').textContent = h.bgm.genre;
    $('#hook-bpm').textContent = h.bgm.tempo;
    $('#hook-track').textContent = h.bgm.track;
    $('#hook-mood-track').textContent = h.bgm.moodTrack;
    $('#hook-vibe').textContent = h.bgm.vibe + ' · ' + h.bgm.when;
    $('#hook-flower-name').textContent = h.flower.name;
    $('#hook-flower-season').textContent = ko()
      ? h.flower.season + '에 피는 꽃'
      : 'blooms in ' + h.flower.season;
    $('#hook-flower-line').textContent = h.flower.line;
    $('#hook-flower-when').textContent = h.flower.when;
    var sceneImg = $('#hook-scene-img');
    sceneImg.src = h.scene.src;
    sceneImg.alt = h.scene.caption;
    $('#hook-scene-caption').textContent = h.scene.caption;
    $('#hook-section').style.setProperty('--hook-el', h.color.hex);

    // Saju idol match: the group the chart would debut into, and the member
    // whose verified birthday chart answers it. A female reader is matched with
    // male idols, a male reader with female idols, and a reader who skipped the
    // question with everyone. Computed here, never sent.
    var idol = (typeof Idol !== 'undefined' && Idol)
      ? Idol.match(chart, state.lang, { gender: state.genderSolo })
      : null;
    if (idol) {
      h.idol = idol;
      $('#hook-debut-group').textContent = idol.debut.group;
      $('#hook-debut-position').textContent = idol.debut.position;
      $('#hook-debut-why').textContent = idol.debut.reason;
      $('#hook-debut-tags').innerHTML = idol.debut.tags.map(function (x) {
        return '<li>' + esc(x) + '</li>';
      }).join('');
      $('#hook-idol-row-debut').style.setProperty('--idol-el', idol.debut.elementHex);

      $('#hook-member-name').textContent = ko() ? idol.member.nameKo : idol.member.nameEn;
      var latin = $('#hook-member-latin');
      latin.textContent = ko() ? '(' + idol.member.nameEn + ')' : '';
      latin.hidden = !ko();
      $('#hook-member-group').textContent = idol.member.group;
      $('#hook-member-why').textContent = idol.member.reason;
      $('#hook-member-tags').innerHTML = idol.member.tags.map(function (x) {
        return '<li>' + esc(x) + '</li>';
      }).join('');
      $('#hook-member-alt').textContent = idol.member.alternates.length
        ? t('hook.idolAlt') + ' · ' + idol.member.alternates.map(function (a) {
          return ko() ? a.name + '(' + a.group + ')' : a.name + ' (' + a.group + ')';
        }).join(' · ')
        : '';
      $('#hook-idol-row-member').style.setProperty('--idol-el', idol.member.elementHex || '#E97A5E');
      $('#hook-idol-note').textContent = idol.note;
    }
    $('#hook-idol').hidden = !idol;
  }

  function renderYearTeaser(teaser, dm) {
    var theme = Reading.yearTheme(dm.stem, state.lang);
    $('#year-headline').textContent = theme.headline;
    $('#year-detail').textContent = teaser.yearDetail;
    $('#year-line').textContent = teaser.yearExtra;
  }

  /* ── Submit: lifetime love ──────────────────────────────────────────── */

  function submitLove() {
    clearFormError();
    var dt = readDate('#love-date');
    if (!dt.ok) {
      markInvalid('#love-date', true);
      $('#love-date').focus();
      showFormError(t(dateErrorKey(dt.reason)));
      return;
    }
    markInvalid('#love-date', false);
    if (!state.genderLove) { showFormError(t('form.errGender')); return; }

    var unknown = $('#love-unknown').checked;
    var timeVal = $('#love-time').value || '12:00';
    var tp = timeVal.split(':').map(Number);
    var offset = resolveOffset($('#love-tz'), dt.y, dt.m, dt.d);
    var solar = solarCorrectionFor(offset);
    var chart = Saju.computeChart({
      year: dt.y, month: dt.m, day: dt.d, hour: tp[0], minute: tp[1],
      timeKnown: !unknown, timezoneOffsetMinutes: offset, solarCorrectionMinutes: solar,
    });
    Lifetime.bindSaju(Saju);
    var data = Lifetime.compute(chart, { gender: state.genderLove });

    state.love = {
      chart: chart, data: data,
      teaser: LifetimeReading.freeTeaser(data, chart, state.lang),
      input: { y: dt.y, m: dt.m, d: dt.d, hour: tp[0], minute: tp[1], unknown: unknown, offset: offset, solar: solar },
      gender: state.genderLove,
      unlocked: hasAccess('love'),
    };
    state.reports.love = null;
    renderLove();
    show('love-result');
    requestAnimationFrame(function () { $('#love-result').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    maybeClaim('love');
  }

  function renderLove() {
    var L = state.love;
    if (!L) return;
    var data = L.data, chart = L.chart, inp = L.input;
    L.teaser = LifetimeReading.freeTeaser(data, chart, state.lang);
    var arch = Reading.archetype(chart.dayMaster.stem, state.lang);
    var teaser = L.teaser;
    var dw = data.daewoon;

    var subParts = [];
    if (inp.y) subParts.push(fmtDate(inp.y, inp.m, inp.d));
    subParts.push(L.gender === 'female' ? t('form.female') : t('form.male'));
    subParts.push(ko() ? (chart.dayMaster.yinYang === 'Yang' ? '양 ' : '음 ') + elName(chart.dayMaster.element) : chart.dayMaster.english);
    subParts.push(ko() ? '대운 ' + (dw.forward ? '순행' : '역행') + ' · ' + (dw.startAge === 0 ? '태어날 때부터' : dw.startAge + '세부터')
      : (dw.forward ? 'forward' : 'backward') + ' cycles · ' + (dw.startAge === 0 ? 'from birth' : 'from age ' + dw.startAge));
    $('#love-sub').textContent = subParts.join(' · ');

    $('#love-zodiac').innerHTML = Zodiac.img(chart.pillars.day.branch, { lang: state.lang, element: chart.dayMaster.element });
    paintZodiacBadge($('#love-zodiac'), chart.dayMaster.element);
    $('#love-archetype').textContent = arch.name;
    $('#love-summary').textContent = teaser.loveSummary;

    $('#love-spouse').textContent = data.spouse.labelKo + ' · ' + (data.spouse.count || (ko() ? '없음' : 'none'));
    if (!ko()) $('#love-spouse').textContent = data.spouse.labelEn.replace(' star', '') + ' · ' + (data.spouse.count || 'none');
    $('#love-peach').textContent = data.peach.present ? data.peach.branchHanja : (ko() ? '없음' : 'none');
    $('#love-wave-count').textContent = data.waveCount + (ko() ? '번' : '');
    $('#love-wave-line').textContent = teaser.waveLine;

    // Marriage luck, kept apart from the general love windows so a quiet
    // romance year never reads as a proposal.
    $('#love-marriage-line').textContent = teaser.marriageLine;
    var marriageList = $('#love-marriage-list');
    marriageList.innerHTML = teaser.marriageWaves.map(function (w) {
      var years = w.fromYear === w.toYear ? String(w.fromYear) : w.fromYear + '–' + w.toYear;
      return '<li><b>' + esc(w.label) + '</b><span>' + esc(years) + '</span></li>';
    }).join('');
    marriageList.hidden = !teaser.marriageWaves.length;

    renderReport($('#love-report-body'), state.reports.love, L.unlocked, { unlockTarget: 'love' });
    $('#love-unlock-bar').hidden = L.unlocked;
    $('#love-unlocked-note').hidden = !L.unlocked;
    $('#love-unlock-btn').textContent = t('unlock.cta') + ' — ' + CFG.lifetimeLovePriceLabel;
    setReportPrice('#love-report', L.unlocked);
    staggerSections($('#love-result'));
    ensureReport('love');
  }

  /* ── Submit: compatibility ──────────────────────────────────────────── */

  function chartFromFields(dateSel, timeSel, unknownSel, tzSel, gender) {
    var dt = readDate(dateSel);
    if (!dt.ok) return { error: dt.reason, dt: null };
    var unknown = $(unknownSel).checked;
    var timeVal = $(timeSel).value || '12:00';
    var tp = timeVal.split(':').map(Number);
    var offset = resolveOffset($(tzSel), dt.y, dt.m, dt.d);
    var solar = solarCorrectionFor(offset);
    var chart = Saju.computeChart({
      year: dt.y, month: dt.m, day: dt.d, hour: tp[0], minute: tp[1],
      timeKnown: !unknown, timezoneOffsetMinutes: offset, solarCorrectionMinutes: solar,
    });
    return {
      chart: chart, error: null,
      input: { y: dt.y, m: dt.m, d: dt.d, hour: tp[0], minute: tp[1], unknown: unknown, offset: offset, solar: solar },
      gender: gender,
    };
  }

  function submitCompat() {
    clearFormError();
    markInvalid('#a-date', false);
    markInvalid('#b-date', false);
    var a = chartFromFields('#a-date', '#a-time', '#a-unknown', '#a-tz', state.genderA);
    if (a.error) {
      markInvalid('#a-date', true);
      $('#a-date').focus();
      showFormError(t(dateErrorKey(a.error)));
      return;
    }
    var b = chartFromFields('#b-date', '#b-time', '#b-unknown', '#b-tz', state.genderB);
    if (b.error) {
      markInvalid('#b-date', true);
      $('#b-date').focus();
      showFormError(t(dateErrorKey(b.error)));
      return;
    }

    var facts = Compat.compute(a.chart, b.chart);
    state.compat = {
      facts: facts,
      teaser: CompatReading.freeTeaser(facts, state.lang),
      a: a, b: b,
      unlocked: hasAccess('compat'),
    };
    state.reports.compat = null;
    renderCompat();
    show('compat-result');
    requestAnimationFrame(function () { $('#compat-result').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    maybeClaim('compat');
  }

  function renderCompat() {
    var c = state.compat;
    if (!c) return;
    var f = c.facts;
    c.teaser = CompatReading.freeTeaser(f, state.lang);
    var teaser = c.teaser;
    var archA = Reading.archetype(f.a.stem, state.lang);
    var archB = Reading.archetype(f.b.stem, state.lang);
    var elA = ko() ? ['목', '화', '토', '금', '수'][f.a.element] : f.a.elementName;
    var elB = ko() ? ['목', '화', '토', '금', '수'][f.b.element] : f.b.elementName;
    var polA = ko() ? (f.a.polarity === 'Yang' ? '양' : '음') : f.a.polarity;
    var polB = ko() ? (f.b.polarity === 'Yang' ? '양' : '음') : f.b.polarity;

    $('#compat-sub').textContent = fmtDate(c.a.input.y, c.a.input.m, c.a.input.d) + ' × ' +
      fmtDate(c.b.input.y, c.b.input.m, c.b.input.d);

    $('#compat-a-char').innerHTML = Zodiac.img(f.a.branch, { lang: state.lang, element: f.a.element });
    $('#compat-b-char').innerHTML = Zodiac.img(f.b.branch, { lang: state.lang, element: f.b.element });
    paintZodiacBadge($('#compat-a-char'), f.a.element);
    paintZodiacBadge($('#compat-b-char'), f.b.element);
    $('#compat-a-name').textContent = archA.name;
    $('#compat-b-name').textContent = archB.name;
    $('#compat-a-meta').textContent = f.a.stemHanja + ' · ' + elA + ' · ' + polA;
    $('#compat-b-meta').textContent = f.b.stemHanja + ' · ' + elB + ' · ' + polB;

    $('#compat-badge').textContent = teaser.badge;
    $('#compat-title').textContent = teaser.title;
    $('#compat-score-num').textContent = f.score.total;
    $('#compat-score-band').textContent = ko() ? bandKo(f.score.band) : f.score.bandLabel;
    $('#compat-score-bar').style.width = f.score.total + '%';
    $('#compat-score-bar').style.background = 'linear-gradient(90deg,' + Zodiac.COLORS[2] + ',' + Zodiac.COLORS[1] + ')';

    $('#compat-chips').innerHTML = teaser.chips.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    $('#compat-synergy').textContent = teaser.synergy.join(' ');
    $('#compat-see-hook').textContent = teaser.seeYouHook;
    $('#compat-see-teaser').textContent = teaser.seeYouRest || teaser.seeYouTeaser;

    renderReport($('#compat-report-body'), state.reports.compat, c.unlocked, { unlockTarget: 'compat' });
    $('#compat-unlock-bar').hidden = c.unlocked;
    $('#compat-unlocked-note').hidden = !c.unlocked;
    $('#compat-unlock-btn').textContent = t('unlock.cta') + ' — ' + CFG.compatPriceLabel;
    setReportPrice('#compat-report', c.unlocked);
    staggerSections($('#compat-result'));
    ensureReport('compat');
  }

  function bandKo(key) {
    return {
      rare: '드문 케미', strong: '강한 끌림', warm: '따뜻함, 그리고 노력',
      mixed: '다른 두 사람', hard: '어렵지만 불가능하지 않음'
    }[key] || '';
  }

  /* ── Report renderer ────────────────────────────────────────────────── */

  // The locked report used to be twelve identical grey boxes. Now the first
  // chapter shows a short free opening and a line blurred behind frosted glass,
  // and the rest of the book is a contents list you can tap. Everything shown
  // here comes from outline.js (titles and one-line descriptions only).
  function renderReport(el, data, unlocked, opts) {
    opts = opts || {};
    if (!el) return;
    var target = opts.unlockTarget || 'solo';
    var items = unlocked
      ? (data ? (data.sections || data.chapters || []) : null)
      : (ReportOutline ? ReportOutline.list(target, state.lang) : []);

    if (items === null) {
      el.innerHTML = '<div class="report-loading">' + esc(t('report.loading')) + '</div>';
      return;
    }

    var html = '';
    var toc = [];

    items.forEach(function (sec, idx) {
      if (unlocked) { html += chapterHtml(sec, idx, opts); return; }
      if (idx === 0) { html += lockedFeature(sec, opts); return; }
      toc.push({ sec: sec, num: idx + 1 });
    });
    if (!unlocked && toc.length) html += tocHtml(toc, opts);

    if (opts.recap && opts.inp) {
      var inp = opts.inp, chart = opts.recap;
      var keys = chart.pillars.hour ? ['year', 'month', 'day', 'hour'] : ['year', 'month', 'day'];
      var recap = keys.map(function (k) { return chart.pillars[k].hanja; }).join(' · ');
      var timeStr = inp.unknown ? (ko() ? '시각 모름' : 'birth time unknown') : pad2(inp.hour) + ':' + pad2(inp.minute);
      var recapMeta = inp.y ? fmtDate(inp.y, inp.m, inp.d) + ' · ' + timeStr + ' · ' + offsetLabel(inp.offset) : '';
      html += '<div class="report-recap">' +
        '<span class="recap-label">' + t('result.recap') + '</span>' +
        '<span class="recap-pillars">' + recap + '</span>' +
        (recapMeta ? '<span class="recap-meta">' + recapMeta + '</span>' : '') +
        '</div>';
    }
    el.innerHTML = html;
  }

  function chapterHtml(sec, idx, opts) {
    var html = '<section class="chapter" style="--i:' + Math.min(idx, 8) + '"><h4>' + esc(sec.title) + '</h4>';
    if (sec.words) {
      html += '<div class="kw-row">' + sec.words.map(function (w) { return '<span class="kw">' + esc(w) + '</span>'; }).join('') + '</div>';
    }
    if (sec.figure) {
      html += '<div class="spouse-row">' + sec.figure.map(function (f) {
        return '<figure class="spouse-figure"><span class="spouse-frame"><img src="' + esc(f.src) + '" alt="' + esc(f.alt) +
          '" width="512" height="640" loading="eager" decoding="async" draggable="false"></span>' +
          '<figcaption>' + esc(f.caption) + '</figcaption></figure>';
      }).join('') + '</div>';
      if (sec.chips && sec.chips.length) {
        html += '<ul class="spouse-chips">' + sec.chips.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>';
      }
    }
    if (sec.months) {
      html += '<p>' + esc(sec.paras[0]) + '</p><div class="month-grid">';
      sec.months.forEach(function (m) {
        html += '<div class="month-row"><span class="month-name">' + esc(m.month) + '</span><span class="month-gz">' + esc(m.hanja) +
          '</span><span class="month-note"><strong>' + esc(m.god) + '</strong> — ' + esc(m.note) + '</span></div>';
      });
      html += '</div>';
      sec.paras.slice(1).forEach(function (p) { html += '<p>' + esc(p) + '</p>'; });
    } else {
      sec.paras.forEach(function (p) { html += '<p>' + esc(p) + '</p>'; });
    }
    return html + '</section>';
  }

  function lockedFeature(sec, opts) {
    var html = '<section class="chapter chapter--free" style="--i:0"><h4>' + esc(sec.title) + '</h4>';
    if (sec.sample) {
      html += '<p>' + esc(sec.sample) + '</p>';
    } else if (sec.preview) {
      html += '<p class="preview">' + esc(sec.preview) + '</p>';
    }
    var teaser = sec.preview ? teaserLines(sec.preview) : '';
    if (teaser) {
      html += '<div class="teaser" aria-hidden="true"><p>' + esc(teaser) + '</p>' +
        '<span class="teaser-tag">' + lockIcon() + t('lock.inFull') + '</span></div>';
    }
    return html + '</section>';
  }

  // Only two or three lines of the paid paragraph ever reach the page.
  function teaserLines(text) {
    var max = 118;
    if (text.length <= max) return text;
    var cut = text.slice(0, max);
    var dot = cut.lastIndexOf('. ');
    if (dot > 55) return cut.slice(0, dot + 1);
    return cut.replace(/\s+\S*$/, '') + '…';
  }

  function tocHtml(toc, opts) {
    var target = opts.unlockTarget || 'solo';
    var html = '<div class="toc-label"><span>' + t('lock.contents') + '</span><span>' +
      (ko() ? '잠긴 장 ' + toc.length + '개' : toc.length + ' chapters locked') + '</span></div>';
    html += '<div class="toc">';
    toc.forEach(function (item) {
      var prev = item.sec.preview || (item.sec.paras && item.sec.paras[0]) || '';
      if (prev.length > 64) prev = prev.slice(0, 62).replace(/\s+\S*$/, '') + '…';
      html += '<button type="button" class="toc-item" data-unlock-target="' + target + '">' +
        '<span class="toc-num">' + pad2(item.num) + '</span>' +
        '<span class="toc-body"><span class="toc-title">' + esc(item.sec.title) + '</span>' +
        '<span class="toc-prev">' + esc(prev) + '</span></span>' +
        lockIcon() + '</button>';
    });
    return html + '</div>';
  }

  function lockedBlock(n, label) {
    var s = '<div class="locked"><div class="blur-lines">';
    for (var i = 0; i < n; i++) s += '<span></span>';
    s += '</div><span class="lock-badge">' + lockIcon() + label + '</span></div>';
    return s;
  }

  function lockIcon() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="4"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  }

  // Once a report is open (paid or previewed) the price badge has done its job
  // and is hidden, so the result reads as content rather than as a shop page.
  function setReportPrice(reportSel, unlocked) {
    var el = $(reportSel + ' .report-price');
    if (el) el.hidden = !!unlocked;
  }

  function applySoloUnlockUI() {
    var s = state.solo;
    if (!s) return;
    $('#solo-unlock-bar').hidden = s.unlocked;
    $('#solo-unlocked-note').hidden = !s.unlocked;
    $('#solo-unlock-btn').textContent = t('unlock.cta') + ' — ' + CFG.priceLabel;
    setReportPrice('#solo-report', s.unlocked);
  }

  /* ── Unlock: the server gate ─────────────────────────────────────────────
   * The paid chapters are not in this bundle. The buyer's code is posted, with
   * the computed chart, to /.netlify/functions/unlock. That function compares a
   * SHA-256 digest of the code with a secret kept in Netlify's environment
   * variables (or validates a Creem / Polar licence key) and only then returns
   * that product's chapters. Editing this file in DevTools can skip the
   * request, but there is no paid sentence in the page to reveal — which is the
   * whole point. The birth date itself is never sent: only the calculated
   * pillars, element counts and the birth year the decade cycles need.
   */
  var GATE_URL = '/.netlify/functions/unlock';

  function productInfo(target) {
    if (target === 'love') {
      return { name: t('product.lifetime'), price: CFG.lifetimeLovePriceLabel, url: CFG.lifetimeLoveCheckoutUrl };
    }
    if (target === 'compat') {
      return { name: t('product.compat'), price: CFG.compatPriceLabel, url: CFG.compatCheckoutUrl };
    }
    return { name: t('product.solo'), price: CFG.priceLabel, url: CFG.checkoutUrl };
  }

  function localGet(key) { try { return localStorage.getItem(key) || ''; } catch (e) { return ''; } }
  function localSet(key, value) {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    } catch (e) {}
  }

  // A signed receipt from the server, not the access code: re-opening a paid
  // report after a reload does not put the buyer's code on the device.
  function gateToken(target) { return localGet(STORE.gate[target]); }
  function setGateToken(target, token) { localSet(STORE.gate[target], token); }
  function licenceId(target) { return localGet(STORE.licence[target]); }
  function setLicenceId(target, id) { localSet(STORE.licence[target], id); }
  function hasAccess(target) { return flag(STORE[target]) || !!gateToken(target); }

  // A random, non-personal id that names this browser to Creem, so a return
  // visit validates the existing activation instead of spending another one
  // (each licence allows a single activation).
  function instanceName() {
    var v = localGet(STORE.instance);
    if (v) return v;
    v = 'web-' + Date.now().toString(36) + '-' + Math.random().toString(16).slice(2, 10);
    localSet(STORE.instance, v);
    return v;
  }

  // Only the chart fields the report builder reads. In particular the birth
  // date, time and gender stay in this browser.
  function serverChart(chart) {
    return {
      pillars: chart.pillars,
      dayMaster: chart.dayMaster,
      elements: chart.elements,
      tenGods: chart.tenGods,
      strength: chart.strength,
      sajuYear: chart.sajuYear,
      term: chart.term,
      dayIndex: chart.dayIndex,
      input: { year: chart.input.year },
    };
  }

  function gateBody(target, extra) {
    var body = { product: target, lang: state.lang };
    if (target === 'love' && state.love) {
      body.chart = serverChart(state.love.chart);
      body.gender = state.love.gender === 'male' ? 'male' : 'female';
    } else if (target === 'compat' && state.compat) {
      body.chart = serverChart(state.compat.a.chart);
      body.chartB = serverChart(state.compat.b.chart);
    } else if (state.solo) {
      body.chart = serverChart(state.solo.chart);
    }
    if (extra) {
      Object.keys(extra).forEach(function (k) { if (extra[k]) body[k] = extra[k]; });
    }
    return body;
  }

  function requestReport(target, extra) {
    return fetch(GATE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(gateBody(target, extra)),
      cache: 'no-store',
      credentials: 'same-origin',
      referrerPolicy: 'no-referrer',
    }).then(function (res) {
      return res.json().catch(function () { return { ok: false, error: 'server' }; })
        .then(function (data) { return { status: res.status, data: data || {} }; });
    });
  }

  function showGateError(code) {
    var el = $('#unlock-note');
    if (!el) return;
    if (code === 'license_expired') el.textContent = t('modal.expired');
    else if (code === 'payment_pending' || code === 'payment_unpaid') el.textContent = t('modal.paymentPending');
    else if (code === 'not_configured') el.textContent = t('modal.serverNotConfigured');
    else if (code === 'server' || code === 'report_failed' || code === 'too_large' ||
             code === 'license_disabled' || code === 'license_wrong_product' ||
             code === 'license_limit' || code === 'payment_wrong_product') el.textContent = t('modal.serverError');
    else el.textContent = t('modal.error');
    el.hidden = false;
    $('#unlock-modal').hidden = false;
  }

  function entryFor(target) {
    return target === 'solo' ? state.solo : target === 'love' ? state.love : target === 'compat' ? state.compat : null;
  }

  function refresh(target) {
    if (target === 'solo') renderSolo();
    else if (target === 'love') renderLove();
    else if (target === 'compat') renderCompat();
  }

  /* ── Checkout → return: the payment is the key ───────────────────────────
   * There is no code box. The buyer pays on Dodo's hosted checkout, Dodo sends
   * the tab back to this page with ?payment_id=…, and the page posts that id to
   * the gate. The gate fetches the payment from Dodo with the server-side API
   * key, requires status === 'succeeded' and the matching product, and only
   * then returns the paid chapters plus a signed receipt.
   *
   * What survives the checkout hop is sessionStorage (same tab): the calculated
   * chart — pillars and what is derived from them — never the birth date or
   * time. See tests/privacy_check.py for the proof.
   */
  var PENDING_TTL_MS = 24 * 60 * 60 * 1000;

  function sessionGet(key) { try { return sessionStorage.getItem(key) || ''; } catch (e) { return ''; } }
  function sessionSet(key, value) {
    try { if (value) sessionStorage.setItem(key, value); else sessionStorage.removeItem(key); } catch (e) {}
  }
  function sessionJson(key) {
    try { var raw = sessionStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  /** A chart for sessionStorage: same pillars, no birth date and no birth time. */
  function storedChart(chart) {
    var copy = null;
    try { copy = JSON.parse(JSON.stringify(chart)); } catch (e) { copy = null; }
    if (copy && copy.input) copy.input = { year: copy.input.year, timeKnown: !!copy.input.timeKnown };
    return copy;
  }

  // y = 0 means "not re-entered": the header then shows the pillars only.
  function restoredInput(unknown) {
    return { y: 0, m: 0, d: 0, hour: 0, minute: 0, unknown: !!unknown, offset: null, solar: 0 };
  }

  function savePending(target) {
    var p = { target: target, ts: Date.now(), lang: state.lang };
    if (target === 'love' && state.love) {
      p.chart = storedChart(state.love.chart);
      p.data = state.love.data;
      p.gender = state.love.gender;
      p.unknown = state.love.input.unknown;
    } else if (target === 'compat' && state.compat) {
      p.chart = storedChart(state.compat.a.chart);
      p.chartB = storedChart(state.compat.b.chart);
      p.facts = state.compat.facts;
      p.unknown = state.compat.a.input.unknown;
      p.unknownB = state.compat.b.input.unknown;
    } else if (state.solo) {
      p.target = 'solo';
      p.chart = storedChart(state.solo.chart);
      p.unknown = state.solo.input.unknown;
    }
    sessionSet(STORE.pending, p.chart ? JSON.stringify(p) : '');
  }

  function restorePending(p) {
    if (p.target === 'love' && p.chart && p.data) {
      state.love = {
        chart: p.chart, data: p.data, teaser: null,
        input: restoredInput(p.unknown),
        gender: p.gender === 'male' ? 'male' : 'female',
        unlocked: false,
      };
      state.reports.love = null;
      setMode('lifetime');
      renderLove();
      show('love-result');
      return 'love';
    }
    if (p.target === 'compat' && p.chart && p.chartB && p.facts) {
      state.compat = {
        facts: p.facts, teaser: null,
        a: { chart: p.chart, input: restoredInput(p.unknown), gender: 'unspecified' },
        b: { chart: p.chartB, input: restoredInput(p.unknownB), gender: 'unspecified' },
        unlocked: false,
      };
      state.reports.compat = null;
      setMode('compat');
      renderCompat();
      show('compat-result');
      return 'compat';
    }
    if (p.chart) {
      state.solo = { chart: p.chart, input: restoredInput(p.unknown), gender: 'unspecified', unlocked: false };
      state.reports.solo = null;
      setMode('solo');
      renderSolo();
      show('solo-result');
      return 'solo';
    }
    return '';
  }

  function claimReport(target, paymentId) {
    return requestReport(target, { paymentId: paymentId, instance: instanceName() }).then(function (out) {
      var data = (out && out.data) || {};
      if (out.status === 200 && data.ok && data.sections) {
        if (data.token) setGateToken(target, data.token);
        state.reports[target] = data;
        unlock(target);
        sessionSet(STORE.claim[target], '');
        return true;
      }
      if (out.status === 403) {
        // Not (yet) a succeeded purchase of this product.
        sessionSet(STORE.claim[target], '');
        showGateError(data.error || 'server');
      }
      return false;
    }).catch(function () { return false; });
  }

  /** A paid payment kept from an earlier return: redeem it on the next submit. */
  function maybeClaim(target) {
    var claim = sessionJson(STORE.claim[target]);
    if (!claim || !claim.paymentId) return;
    if (Date.now() - (claim.ts || 0) > PENDING_TTL_MS) { sessionSet(STORE.claim[target], ''); return; }
    claimReport(target, claim.paymentId);
  }

  function banner(text) {
    var el = $('#paid-banner');
    if (!el) return;
    if (text) { var span = $('#paid-banner-text'); if (span) span.textContent = text; el.hidden = false; }
    else el.hidden = true;
  }

  /** ?payment_id=… after the checkout: verify it and open the paid report. */
  function resumeReturn() {
    var params = null;
    try { params = new URLSearchParams(window.location.search); } catch (e) { return; }
    var paymentId = String(params.get('payment_id') || params.get('dodo_payment_id') || '').replace(/[^A-Za-z0-9_\-]/g, '');
    if (!paymentId) return;
    var status = String(params.get('status') || '').toLowerCase();

    var pending = sessionJson(STORE.pending);
    var pendingFresh = !!(pending && pending.chart && (Date.now() - (pending.ts || 0)) < PENDING_TTL_MS);

    // Keep the payment parameters out of the address bar: a refresh must not
    // replay the id, and a URL is not the place for a payment handle.
    try {
      var clean = new URL(window.location.href);
      ['payment_id', 'dodo_payment_id', 'status', 'email', 'license_key', 'mode'].forEach(function (k) {
        clean.searchParams.delete(k);
      });
      window.history.replaceState({}, '', clean.pathname + clean.search + clean.hash);
    } catch (e) {}

    if (status && status !== 'succeeded' && status !== 'success') {
      banner(t('pay.pending'));
      return;
    }
    if (pendingFresh) {
      var restored = restorePending(pending);
      sessionSet(STORE.pending, '');
      if (restored) { claimReport(restored, paymentId); return; }
    }
    // No chart in this tab (another device, or storage cleared): keep the paid
    // id for 24h. Which report it bought is decided by the gate from the
    // payment's own product, so the id waits on all three modes and the next
    // submit that matches opens the report — still no code to type.
    ['solo', 'love', 'compat'].forEach(function (m) {
      sessionSet(STORE.claim[m], JSON.stringify({ paymentId: paymentId, ts: Date.now() }));
    });
    banner(t('pay.confirmed'));
  }

  function openUnlock(target) {
    state.unlockTarget = target;
    var info = productInfo(target);
    $('#unlock-title').textContent = info.name;
    $$('#unlock-modal [data-price]').forEach(function (n) { n.textContent = info.price; });
    var link = $('#checkout-link');
    var note = $('#unlock-note');
    if (note) { note.hidden = true; note.textContent = ''; }
    if (info.url && isSafeHttpUrl(info.url)) {
      link.href = info.url;
      link.textContent = t('modal.checkout') + ' — ' + info.price;
      // Same tab on purpose: sessionStorage lives with the tab, so the chart
      // survives the checkout hop and the report opens by itself on return.
      link.removeAttribute('target');
      link.setAttribute('rel', 'noopener noreferrer');
      link.classList.remove('disabled');
      link.removeAttribute('aria-disabled');
      link.style.opacity = '';
    } else {
      link.removeAttribute('href');
      link.textContent = t('modal.notConnected');
      link.setAttribute('aria-disabled', 'true');
      link.style.opacity = '.5';
    }
    $('#unlock-modal').hidden = false;
  }

  // Only ever reached after the server accepted the code (or a receipt).
  function unlock(target) {
    try { localStorage.setItem(STORE[target], '1'); } catch (e) {}
    var entry = entryFor(target);
    if (entry) entry.unlocked = true;
    refresh(target);
    closeModals();
    var sec = target === 'solo' ? '#solo-report' : target === 'love' ? '#love-report' : '#compat-report';
    var node = $(sec);
    if (node) node.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // A returning buyer: use the receipt token to fetch the report again, so the
  // code never has to be re-typed (and is never stored on the device).
  function ensureReport(target) {
    if (state.reports[target] || state.loading[target]) return;
    var entry = entryFor(target);
    if (!entry || !entry.unlocked) return;
    var token = gateToken(target);
    if (!token) { dropAccess(target); return; }
    state.loading[target] = true;
    refresh(target);
    requestReport(target, { token: token, instance: instanceName() }).then(function (out) {
      state.loading[target] = false;
      var data = out.data || {};
      if (out.status === 200 && data.ok && data.sections) {
        state.reports[target] = data;
        refresh(target);
      } else {
        dropAccess(target);
      }
    }).catch(function () {
      state.loading[target] = false;
      refresh(target);
    });
  }

  function dropAccess(target) {
    state.loading[target] = false;
    state.reports[target] = null;
    setGateToken(target, '');
    try { localStorage.removeItem(STORE[target]); } catch (e) {}
    var entry = entryFor(target);
    if (entry) entry.unlocked = false;
    refresh(target);
  }

  function closeModals() {
    $('#share-modal').hidden = true;
    $('#unlock-modal').hidden = true;
  }

  /**
   * Only https links are ever placed in an href, so a checkout URL pasted into
   * config.js can never become javascript:, data:, vbscript: — or a plain-http
   * page that would leak the buyer's click to the network.
   */
  function isSafeHttpUrl(value) {
    if (!value) return false;
    var url;
    try { url = new URL(String(value), window.location.href); } catch (e) { return false; }
    return url.protocol === 'https:';
  }

  /**
   * The page reads exactly two query parameters: the interface language and
   * which tab to open. Each is matched against a fixed list before use, and
   * nothing from the URL is ever written into markup, a style or a redirect.
   * Any other parameter, and the whole hash, is ignored.
   */
  function readInitialQuery() {
    var out = {};
    var params = null;
    try { params = new URLSearchParams(window.location.search); } catch (e) { params = null; }
    if (!params) return out;
    var lang = params.get('lang');
    if (lang === 'ko' || lang === 'en') out.lang = lang;
    var tab = params.get('tab');
    if (tab === 'solo' || tab === 'lifetime' || tab === 'compat') out.tab = tab;
    return out;
  }

  /* ── Share cards ────────────────────────────────────────────────────── */

  function openShare(type) {
    state.cardType = type;
    var compat = type === 'compat';
    var hook = type === 'hook';
    $('#share-title').textContent = t(compat ? 'share.compatTitle' : hook ? 'share.hookTitle' : 'share.title');
    $('#share-lede').textContent = t(compat ? 'share.compatLede' : hook ? 'share.hookLede' : 'share.lede');
    // The hook card is a story card by design; there is no 1:1 version.
    var ratioBox = $('.ratio-toggle');
    if (ratioBox) ratioBox.hidden = hook;
    $('#share-modal').hidden = false;
    paintCard();
  }

  function paintCard() {
    var opts = { ratio: state.ratio, lang: state.lang };
    var job;
    if (state.cardType === 'hook' && state.hook && state.solo) {
      job = KCard.renderHook(state.hook, state.solo.chart, opts);
    } else if (state.cardType === 'compat' && state.compat) {
      job = KCard.renderCompat(state.compat.facts, state.compat.teaser, opts);
    } else if (state.cardType === 'love' && state.love) {
      job = KCard.renderLove(state.love.data, state.love.chart, state.love.teaser, opts);
    } else if (state.solo) {
      var reading = {
        archetype: Reading.archetype(state.solo.chart.dayMaster.stem, state.lang),
        yearLine: Reading.freeTeaser(state.solo.chart, state.lang).yearLine,
        teaser: Reading.freeTeaser(state.solo.chart, state.lang),
      };
      job = KCard.render(state.solo.chart, reading, opts);
    }
    if (!job) return;
    job.then(function (canvas) {
      canvas.toBlob(function (b) {
        state.cardBlob = b;
        var url = URL.createObjectURL(b);
        $('#share-img').src = url;
        if (navigator.canShare && navigator.canShare({ files: [new File([b], 'card.png', { type: 'image/png' })] })) {
          $('#native-share').hidden = false;
        }
      }, 'image/png');
    });
  }

  function downloadCard() {
    if (!state.cardBlob) return;
    var base = state.cardType === 'compat' ? '4pillars-compatibility'
      : state.cardType === 'love' ? '4pillars-love'
        : state.cardType === 'hook' ? '4pillars-hook' : '4pillars-2027';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(state.cardBlob);
    a.download = base + '-' + (state.cardType === 'hook' ? 'story' : state.ratio) + '.png';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function nativeShare() {
    if (!state.cardBlob) return;
    var file = new File([state.cardBlob], '4pillars.png', { type: 'image/png' });
    var title = state.cardType === 'compat' ? (ko() ? '우리 궁합 카드' : 'Our 4pillars compatibility card')
      : state.cardType === 'love' ? (ko() ? '내 평생 연애운 카드' : 'My lifetime love card')
        : state.cardType === 'hook' ? (ko() ? '내 사주 별명 카드' : 'My 4pillars nickname card')
          : (ko() ? '내 2027 사주 카드' : 'My 4pillars 2027 card');
    navigator.share({
      files: [file],
      title: title,
      text: ko() ? '사주로 읽은 나의 카드.' : 'My Korean saju card.',
    }).catch(function () {});
  }

  /* ── Decorative strip ───────────────────────────────────────────────── */

  function renderZodiacStrip() {
    var host = $('#zodiac-strip');
    if (!host) return;
    var html = '';
    for (var i = 0; i < 12; i++) html += '<span>' + Zodiac.img(i, { label: false, cls: 'strip' }) + '</span>';
    host.innerHTML = html;
  }

  /* ── Boot ───────────────────────────────────────────────────────────── */

  function clearBirthInputs() {
    ['#birth-date', '#love-date', '#a-date', '#b-date'].forEach(function (s) { $(s).value = ''; });
    ['#birth-time', '#love-time', '#a-time', '#b-time'].forEach(function (s) { $(s).value = '12:00'; });
    ['#time-unknown', '#love-unknown', '#a-unknown', '#b-unknown'].forEach(function (s) { $(s).checked = false; });
    ['#birth-time', '#love-time', '#a-time', '#b-time'].forEach(function (s) { $(s).disabled = false; });
    $$('.seg[data-gender]').forEach(function (b) {
      var on = b.getAttribute('data-gender') === 'unspecified';
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('.seg[data-gender-love]').forEach(function (b) {
      b.classList.remove('is-on'); b.setAttribute('aria-pressed', 'false');
    });
    $$('.seg[data-gender-a]').forEach(function (b) {
      var on = b.getAttribute('data-gender-a') === 'unspecified';
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('.seg[data-gender-b]').forEach(function (b) {
      var on = b.getAttribute('data-gender-b') === 'unspecified';
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    state.genderSolo = 'unspecified';
    state.genderLove = null;
    state.genderA = 'unspecified';
    state.genderB = 'unspecified';
  }

  function boot() {
    try { state.lang = localStorage.getItem(STORE.lang) === 'ko' ? 'ko' : 'en'; } catch (e) { state.lang = 'en'; }
    // A shared link may name the language and the tab; both are whitelisted.
    var query = readInitialQuery();
    if (query.lang) state.lang = query.lang;

    ['#submit-label', '#form-head', '#form-sub', '#hero-title', '#hero-lede'].forEach(function (s) {
      var n = $(s); if (n) n.removeAttribute('data-i18n');
    });

    initForm();
    I18n.apply(state.lang);
    setMode(query.tab || 'solo');
    clearBirthInputs();
    // Back from Dodo's checkout? Verify the payment and open the report.
    resumeReturn();

    window.addEventListener('pageshow', function (e) {
      if (e.persisted) {
        clearBirthInputs();
        hideAllResults();
        state.solo = state.love = state.compat = null;
        state.cardBlob = null;
      }
    });

    window.addEventListener('scroll', function () {
      var bar = $('.topbar');
      if (bar) bar.classList.toggle('is-stuck', window.scrollY > 8);
    }, { passive: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
