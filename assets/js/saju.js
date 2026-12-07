/*!
 * saju.js — Four Pillars (Saju) calculation engine
 * Pure JavaScript, no dependencies. Works in the browser and in Node.
 *
 * Conventions
 *  - Year pillar changes at Lichun (立春, solar longitude 315°), computed astronomically.
 *  - Month pillar changes at the 12 "jie" solar terms (立春, 驚蟄, 清明 ... 小寒).
 *  - Day pillar changes at 23:00 (early Zi / 조자시), the convention used by standard
 *    almanacs and most bazi software. A birth at 23:00–23:59 takes the next day's pillar
 *    and the Rat (子) hour of that day.
 *  - Hour pillar uses the Five Rats rule (五鼠遁).
 *  - `solarCorrectionMinutes` (option, default 0) shifts the clock time used for the
 *    hour branch and the day boundary, for true-solar-time conventions such as Korea's
 *    −30 minutes. With −30, the clock windows move half an hour later than the classical
 *    ones (午時 11:30–13:29, day turn at 23:30). The birth instant itself is not shifted,
 *    so solar terms keep their real timing.
 *  - Solar terms are computed from the Sun's apparent geocentric longitude (Meeus,
 *    low-precision series). Accuracy is about ±1 minute for 1900–2100, far below the
 *    day-level precision of any published almanac table.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Saju = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var STEMS_ROMAN = ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'];
  var BRANCHES_ROMAN = ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'];
  var STEMS_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var BRANCHES_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var ANIMALS = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];

  // 0 Wood, 1 Fire, 2 Earth, 3 Metal, 4 Water
  var ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  var ELEMENT_COLORS = ['#3E6B4F', '#C8452C', '#B08A4F', '#8A8F98', '#2F5D7C'];
  var STEM_ELEMENT = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  var BRANCH_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

  // Hidden stems inside each branch (main, middle, residual) — the Korean jijanggan table.
  var HIDDEN = [
    [8], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 6, 4],
    [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]
  ];
  var HIDDEN_WEIGHTS = {
    1: [1],
    2: [0.7, 0.3],
    3: [0.6, 0.3, 0.1]
  };

  var MONTH_TERMS = [
    { deg: 315, month: 2, day: 4, branch: 2, name: 'Lichun', ko: '입춘' },
    { deg: 345, month: 3, day: 6, branch: 3, name: 'Jingzhe', ko: '경칩' },
    { deg: 15, month: 4, day: 5, branch: 4, name: 'Qingming', ko: '청명' },
    { deg: 45, month: 5, day: 6, branch: 5, name: 'Lixia', ko: '입하' },
    { deg: 75, month: 6, day: 6, branch: 6, name: 'Mangzhong', ko: '망종' },
    { deg: 105, month: 7, day: 7, branch: 7, name: 'Xiaoshu', ko: '소서' },
    { deg: 135, month: 8, day: 8, branch: 8, name: 'Liqiu', ko: '입추' },
    { deg: 165, month: 9, day: 8, branch: 9, name: 'Bailu', ko: '백로' },
    { deg: 195, month: 10, day: 8, branch: 10, name: 'Hanlu', ko: '한로' },
    { deg: 225, month: 11, day: 7, branch: 11, name: 'Lidong', ko: '입동' },
    { deg: 255, month: 12, day: 7, branch: 0, name: 'Daxue', ko: '대설' },
    { deg: 285, month: 1, day: 5, branch: 1, name: 'Xiaohan', ko: '소한' }
  ];

  var MS_PER_DAY = 86400000;
  var J1970 = 2440587.5;

  function mod(n, m) { return ((n % m) + m) % m; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function deg2rad(d) { return d * Math.PI / 180; }

  /* ---------- Julian day helpers ---------- */

  // Gregorian calendar date + fractional day -> Julian Day (UTC).
  function julianDay(y, m, d, hours) {
    hours = hours || 0;
    var yy = y, mm = m;
    if (mm <= 2) { yy -= 1; mm += 12; }
    var A = Math.floor(yy / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + B - 1524.5 + hours / 24;
  }

  // Julian Day -> {y, m, d, h, mi} (UTC)
  function fromJulianDay(jd) {
    var z = Math.floor(jd + 0.5);
    var f = jd + 0.5 - z;
    var A = z;
    if (z >= 2299161) {
      var alpha = Math.floor((z - 1867216.25) / 36524.25);
      A = z + 1 + alpha - Math.floor(alpha / 4);
    }
    var B = A + 1524;
    var C = Math.floor((B - 122.1) / 365.25);
    var D = Math.floor(365.25 * C);
    var E = Math.floor((B - D) / 30.6001);
    var day = B - D - Math.floor(30.6001 * E) + f;
    var month = E < 14 ? E - 1 : E - 13;
    var year = month > 2 ? C - 4716 : C - 4715;
    var dayInt = Math.floor(day);
    var hours = (day - dayInt) * 24;
    var h = Math.floor(hours);
    var mi = Math.round((hours - h) * 60);
    if (mi === 60) { mi = 0; h += 1; }
    return { y: year, m: month, d: dayInt, h: h, mi: mi };
  }

  /* ---------- Solar longitude & solar terms ---------- */

  // Apparent geocentric ecliptic longitude of the Sun, in degrees [0, 360).
  function sunLongitude(jd) {
    var T = (jd - 2451545.0) / 36525.0;
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(deg2rad(M)) +
      (0.019993 - 0.000101 * T) * Math.sin(deg2rad(2 * M)) +
      0.000289 * Math.sin(deg2rad(3 * M));
    var trueLong = L0 + C;
    var omega = 125.04 - 1934.136 * T;
    var lambda = trueLong - 0.00569 - 0.00478 * Math.sin(deg2rad(omega));
    return mod(lambda, 360);
  }

  function norm180(x) { return mod(x + 180, 360) - 180; }

  // Instant (JD, UTC) when the Sun's apparent longitude equals `degree`, near `guessJD`.
  function solveLongitude(degree, guessJD) {
    var jd = guessJD;
    for (var i = 0; i < 8; i++) {
      var lon = sunLongitude(jd);
      var diff = norm180(degree - lon);
      if (Math.abs(diff) < 1e-7) break;
      jd += diff / 0.98564736;
    }
    return jd;
  }

  var termCache = {};

  // The 12 month-starting solar terms of a given civil year, as UTC Julian Days.
  function termsForYear(year) {
    if (termCache[year]) return termCache[year];
    var list = MONTH_TERMS.map(function (t) {
      var guess = julianDay(year, t.month, t.day, 12);
      var jd = solveLongitude(t.deg, guess);
      return { deg: t.deg, jd: jd, branch: t.branch, name: t.name, ko: t.ko };
    });
    list.sort(function (a, b) { return a.jd - b.jd; });
    termCache[year] = list;
    return list;
  }

  // The month-starting term that was most recently in effect at `jd`.
  function activeTerm(jd) {
    var d = fromJulianDay(jd);
    var candidates = [];
    [d.y - 1, d.y, d.y + 1].forEach(function (y) {
      termsForYear(y).forEach(function (t) { candidates.push(t); });
    });
    candidates.sort(function (a, b) { return a.jd - b.jd; });
    var found = null;
    for (var i = 0; i < candidates.length; i++) {
      if (candidates[i].jd <= jd) found = candidates[i];
      else break;
    }
    return found || candidates[0];
  }

  // The first month-starting term strictly after `jd`.
  function nextTermAfter(jd) {
    var d = fromJulianDay(jd);
    var candidates = [];
    [d.y - 1, d.y, d.y + 1].forEach(function (y) {
      termsForYear(y).forEach(function (t) { candidates.push(t); });
    });
    candidates.sort(function (a, b) { return a.jd - b.jd; });
    for (var i = 0; i < candidates.length; i++) {
      if (candidates[i].jd > jd) return candidates[i];
    }
    return candidates[candidates.length - 1];
  }

  /* ---------- Pillars ---------- */

  function jdnFromCivil(y, m, d) {
    // Julian Day Number (integer; the JD at noon).
    return Math.floor(julianDay(y, m, d, 12) + 0.5);
  }

  function dayPillarIndex(y, m, d) {
    // Verified against the standard almanac: JDN + 49 ≡ sexagenary day number (mod 60).
    return mod(jdnFromCivil(y, m, d) + 49, 60);
  }

  function pillarFromIndex(idx) {
    return {
      stem: mod(idx, 10),
      branch: mod(idx, 12),
      stemHanja: STEMS[mod(idx, 10)],
      branchHanja: BRANCHES[mod(idx, 12)],
      hanja: STEMS[mod(idx, 10)] + BRANCHES[mod(idx, 12)],
      roman: STEMS_ROMAN[mod(idx, 10)] + ' ' + BRANCHES_ROMAN[mod(idx, 12)],
      stemElement: STEM_ELEMENT[mod(idx, 10)],
      branchElement: BRANCH_ELEMENT[mod(idx, 12)]
    };
  }

  function yearPillar(sajuYear) {
    var idx = mod(sajuYear - 4, 60);
    var p = pillarFromIndex(idx);
    p.animal = ANIMALS[mod(sajuYear - 4, 12)];
    p.sajuYear = sajuYear;
    return p;
  }

  function monthPillar(yearStem, branch) {
    // 五虎遁: the stem of the Tiger month by year stem.
    var firstStem = [2, 4, 6, 8, 0, 2, 4, 6, 8, 0][yearStem];
    var offset = mod(branch - 2, 12);
    var stem = mod(firstStem + offset, 10);
    var p = pillarFromIndex(0);
    p.stem = stem; p.branch = branch;
    p.stemHanja = STEMS[stem]; p.branchHanja = BRANCHES[branch];
    p.hanja = STEMS[stem] + BRANCHES[branch];
    p.roman = STEMS_ROMAN[stem] + ' ' + BRANCHES_ROMAN[branch];
    p.stemElement = STEM_ELEMENT[stem];
    p.branchElement = BRANCH_ELEMENT[branch];
    return p;
  }

  // The hour branch from the minute of the day (0–1439, already corrected for
  // true solar time). Each branch spans two hours with its midpoint at the
  // odd hour: 23:00–00:59 → 子, 01:00–02:59 → 丑, … 11:00–12:59 → 午.
  function hourBranch(minutesOfDay) {
    var t = mod(Math.round(minutesOfDay), 1440);
    return Math.floor(mod(t + 60, 1440) / 120) % 12;
  }

  function hourPillar(dayStem, minutesOfDay) {
    var branch = hourBranch(minutesOfDay);
    // 五鼠遁: stem of the Rat hour by day stem.
    var stem = mod((dayStem % 5) * 2 + branch, 10);
    var p = pillarFromIndex(0);
    p.stem = stem; p.branch = branch;
    p.stemHanja = STEMS[stem]; p.branchHanja = BRANCHES[branch];
    p.hanja = STEMS[stem] + BRANCHES[branch];
    p.roman = STEMS_ROMAN[stem] + ' ' + BRANCHES_ROMAN[branch];
    p.stemElement = STEM_ELEMENT[stem];
    p.branchElement = BRANCH_ELEMENT[branch];
    return p;
  }

  /* ---------- Ten Gods ---------- */

  var TEN_GODS = {
    bigyeon: { en: 'Companion', ko: '비견' },
    geobjae: { en: 'Rival', ko: '겁재' },
    sikshen: { en: 'Eating God', ko: '식신' },
    sanggwan: { en: 'Hurting Officer', ko: '상관' },
    pyeonjae: { en: 'Indirect Wealth', ko: '편재' },
    jeongjae: { en: 'Direct Wealth', ko: '정재' },
    chilsha: { en: 'Seven Killings', ko: '칠살' },
    jeonggwan: { en: 'Direct Officer', ko: '정관' },
    pyeonin: { en: 'Indirect Resource', ko: '편인' },
    jeongin: { en: 'Direct Resource', ko: '정인' }
  };

  function tenGod(dayStem, otherStem) {
    var d = STEM_ELEMENT[dayStem], o = STEM_ELEMENT[otherStem];
    var same = (dayStem % 2) === (otherStem % 2);
    var rel = mod(o - d, 5);
    if (rel === 0) return same ? TEN_GODS.bigyeon : TEN_GODS.geobjae;
    if (rel === 1) return same ? TEN_GODS.sikshen : TEN_GODS.sanggwan;
    if (rel === 2) return same ? TEN_GODS.pyeonjae : TEN_GODS.jeongjae;
    if (rel === 3) return same ? TEN_GODS.chilsha : TEN_GODS.jeonggwan;
    return same ? TEN_GODS.pyeonin : TEN_GODS.jeongin;
  }

  /* ---------- Five elements ---------- */

  function elementProfile(pillars) {
    var counts = [0, 0, 0, 0, 0];
    var scores = [0, 0, 0, 0, 0];
    var list = [pillars.year, pillars.month, pillars.day];
    if (pillars.hour) list.push(pillars.hour);

    list.forEach(function (p) {
      counts[p.stemElement] += 1;
      counts[p.branchElement] += 1;
      scores[p.stemElement] += 1.0;
      var hidden = HIDDEN[p.branch];
      var weights = HIDDEN_WEIGHTS[hidden.length];
      // The month branch carries the season and counts extra.
      var branchWeight = (p === pillars.month) ? 1.6 : 1.0;
      hidden.forEach(function (h, i) {
        scores[STEM_ELEMENT[h]] += weights[i] * branchWeight;
      });
    });

    var total = scores.reduce(function (a, b) { return a + b; }, 0);
    var percent = scores.map(function (s) { return Math.round((s / total) * 1000) / 10; });
    return { counts: counts, scores: scores, percent: percent, total: total };
  }

  /* ---------- Chart ---------- */

  function computeChart(input) {
    var y = input.year, m = input.month, d = input.day;
    var timeKnown = input.timeKnown !== false;
    var hour = timeKnown ? (input.hour || 0) : 12;
    var minute = timeKnown ? (input.minute || 0) : 0;
    var offsetMin = (typeof input.timezoneOffsetMinutes === 'number') ? input.timezoneOffsetMinutes : 540;
    // True-solar-time correction for the *hour and day* pillars only (Korea: −30 min).
    // The birth instant itself is untouched, so solar terms keep their real timing.
    var solarCorrection = (typeof input.solarCorrectionMinutes === 'number') ? input.solarCorrectionMinutes : 0;

    // Absolute instant of birth (UTC JD)
    var localJD = julianDay(y, m, d, hour + minute / 60);
    var birthJD = localJD - offsetMin / 1440;

    var term = activeTerm(birthJD);
    var lichunY = null;
    var termsY = termsForYear(y);
    for (var i = 0; i < termsY.length; i++) {
      if (termsY[i].branch === 2) { lichunY = termsY[i]; break; }
    }
    var sajuYear = (birthJD < lichunY.jd) ? y - 1 : y;

    var yearP = yearPillar(sajuYear);
    var monthP = monthPillar(yearP.stem, term.branch);
    var dayIdx = dayPillarIndex(y, m, d);
    var hourP = null;
    var dayShift = 0;
    var correctedMinutes = null;
    if (timeKnown) {
      // Apply the correction to the clock time, which may tip it over midnight.
      var corrected = hour * 60 + minute + solarCorrection;
      dayShift = Math.floor(corrected / 1440);
      correctedMinutes = mod(corrected, 1440);
      if (dayShift !== 0) dayIdx = mod(dayIdx + dayShift, 60);
      // Early-Zi convention: from 23:00 (corrected) the next day's pillar takes over.
      if (correctedMinutes >= 23 * 60) dayIdx = mod(dayIdx + 1, 60);
    }
    var dayP = pillarFromIndex(dayIdx);
    dayP.roman = STEMS_ROMAN[dayP.stem] + ' ' + BRANCHES_ROMAN[dayP.branch];
    if (timeKnown) hourP = hourPillar(dayP.stem, correctedMinutes);

    var pillars = { year: yearP, month: monthP, day: dayP, hour: hourP };
    var elements = elementProfile(pillars);

    // Strength: how much of the chart supports the Day Master (same element + resource).
    var dEl = STEM_ELEMENT[dayP.stem];
    var support = elements.scores[dEl] + elements.scores[(dEl + 4) % 5];
    var ratio = support / elements.total;
    var strength = ratio >= 0.52 ? 'strong' : (ratio <= 0.38 ? 'delicate' : 'balanced');

    var dayMaster = {
      stem: dayP.stem,
      hanja: STEMS[dayP.stem],
      ko: STEMS_KO[dayP.stem],
      roman: STEMS_ROMAN[dayP.stem],
      english: (dayP.stem % 2 === 0 ? 'Yang ' : 'Yin ') + ELEMENTS[dEl],
      element: dEl,
      yinYang: dayP.stem % 2 === 0 ? 'Yang' : 'Yin',
      animal: ANIMALS[mod(sajuYear - 4, 12)],
      strength: strength,
      supportRatio: Math.round(ratio * 100)
    };

    var tenGods = {
      year: tenGod(dayP.stem, yearP.stem),
      month: tenGod(dayP.stem, monthP.stem),
      hour: hourP ? tenGod(dayP.stem, hourP.stem) : null,
      yearBranch: tenGod(dayP.stem, HIDDEN[yearP.branch][0]),
      monthBranch: tenGod(dayP.stem, HIDDEN[monthP.branch][0]),
      dayBranch: tenGod(dayP.stem, HIDDEN[dayP.branch][0]),
      hourBranch: hourP ? tenGod(dayP.stem, HIDDEN[hourP.branch][0]) : null
    };

    // The month term that governs the chart (for transparency in the UI).
    var termInfo = {
      name: term.name,
      ko: term.ko,
      jd: term.jd,
      utc: fromJulianDay(term.jd),
      branch: term.branch
    };

    return {
      input: {
        year: y, month: m, day: d,
        hour: timeKnown ? hour : null,
        minute: timeKnown ? minute : null,
        timeKnown: timeKnown,
        timezoneOffsetMinutes: offsetMin,
        solarCorrectionMinutes: timeKnown ? solarCorrection : 0,
        correctedMinutes: timeKnown ? correctedMinutes : null,
        dayShift: timeKnown ? dayShift : 0
      },
      pillars: pillars,
      dayMaster: dayMaster,
      elements: elements,
      tenGods: tenGods,
      strength: strength,
      sajuYear: sajuYear,
      term: termInfo,
      dayIndex: dayIdx
    };
  }

  /* ---------- Daewoon (10-year luck cycles) ---------- */

  // Sexagenary index from a stem/branch pair.
  function pillarIndex(stem, branch) {
    for (var i = 0; i < 60; i++) {
      if (i % 10 === mod(stem, 10) && i % 12 === mod(branch, 12)) return i;
    }
    return 0;
  }

  // 桃花 (peach blossom) branch of a 삼합 group, from its anchor branch.
  // 申子辰 → 酉, 寅午戌 → 卯, 巳酉丑 → 午, 亥卯未 → 子
  var PEACH = { 8: 9, 0: 9, 4: 9, 2: 3, 6: 3, 10: 3, 5: 6, 9: 6, 1: 6, 11: 0, 3: 0, 7: 0 };

  function peachBlossomOf(branch) { return PEACH[mod(branch, 12)]; }

  /**
   * The ten-year luck cycles (대운) that follow a chart.
   * Direction: a yang year stem with a male chart, or a yin year stem with a
   * female chart, runs forward (순행); the other two combinations run backward
   * (역행). The first cycle starts at the distance to the next (forward) or
   * previous (backward) month term, counted at three days per year.
   *
   * Returns { forward, startAge, cycles[], approximate }. Each cycle carries the
   * pillar, the ages and calendar years it covers, and the ten god it brings.
   */
  function computeDaewoon(chart, opts) {
    opts = opts || {};
    var gender = opts.gender || chart.gender || 'unspecified';
    var inp = chart.input;
    var hour = inp.timeKnown ? inp.hour : 12;
    var minute = inp.timeKnown ? (inp.minute || 0) : 0;
    var birthJD = julianDay(inp.year, inp.month, inp.day, hour + minute / 60) -
      (inp.timezoneOffsetMinutes || 0) / 1440;

    var yangYear = chart.pillars.year.stem % 2 === 0;
    var forward;
    if (gender === 'male') forward = yangYear;
    else if (gender === 'female') forward = !yangYear;
    else forward = yangYear; // unspecified: use the yang-year default

    var spanDays;
    if (forward) spanDays = nextTermAfter(birthJD).jd - birthJD;
    else spanDays = birthJD - activeTerm(birthJD).jd;

    var exactYears = spanDays / 3; // three days per year, one day per four months
    var startYears = Math.floor(exactYears);
    var startMonths = Math.round((exactYears - startYears) * 12);
    if (startMonths === 12) { startYears += 1; startMonths = 0; }

    var mi = pillarIndex(chart.pillars.month.stem, chart.pillars.month.branch);
    var dmStem = chart.pillars.day.stem;
    var cycles = [];
    for (var i = 1; i <= 10; i++) {
      var idx = mod(mi + (forward ? i : -i), 60);
      var p = pillarFromIndex(idx);
      var fromAge = Math.round(exactYears + (i - 1) * 10);
      cycles.push({
        n: i, stem: p.stem, branch: p.branch, hanja: p.hanja, roman: p.roman,
        fromAge: fromAge, toAge: fromAge + 9,
        fromYear: inp.year + fromAge, toYear: inp.year + fromAge + 9,
        tenGod: tenGod(dmStem, p.stem),
        branchTenGod: tenGod(dmStem, HIDDEN[p.branch][0])
      });
    }

    return {
      gender: gender, forward: forward, yangYear: yangYear,
      startAge: startYears, startMonths: startMonths, startExact: exactYears,
      spanDays: spanDays, approximate: !inp.timeKnown,
      monthHanja: chart.pillars.month.hanja,
      cycles: cycles
    };
  }

  /* ---------- Shensha (신살, the classical "stars") ---------- */

  // The Korean almanac tradition names a handful of branches as "stars": a
  // peach blossom for charm, a travelling horse for movement, a canopy for the
  // solitary or artistic streak, and the two noble branches. They are read from
  // the day branch and the year branch (the triad tables) and from the day
  // stem (the stem tables), which is the convention used by Korean 만세력 apps.
  var TRIAD_PEACH = { 8: 9, 0: 9, 4: 9, 2: 3, 6: 3, 10: 3, 5: 6, 9: 6, 1: 6, 11: 0, 3: 0, 7: 0 };
  var TRIAD_HORSE = { 8: 2, 0: 2, 4: 2, 2: 8, 6: 8, 10: 8, 5: 11, 9: 11, 1: 11, 11: 5, 3: 5, 7: 5 };
  var TRIAD_CANOPY = { 8: 4, 0: 4, 4: 4, 2: 10, 6: 10, 10: 10, 5: 1, 9: 1, 1: 1, 11: 7, 3: 7, 7: 7 };

  // 天乙貴人: 甲戊庚牛羊, 乙己鼠猴鄉, 丙丁猪雞位, 壬癸兔蛇藏, 六辛逢馬虎.
  var NOBLE = [
    [1, 7], [0, 8], [11, 9], [11, 9], [1, 7],
    [0, 8], [1, 7], [6, 2], [3, 5], [3, 5]
  ];
  // 文昌貴人: the branch that carries the scholar star for each day stem.
  var LITERARY = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  // 紅艶: 甲午 乙午 丙寅 丁未 戊辰 己辰 庚戌 辛亥 壬子 癸申.
  var RED_BEAUTY = [6, 6, 2, 7, 4, 4, 10, 11, 0, 8];
  // 羊刃 exists for the yang stems only.
  var YANG_BLADE = { 0: 3, 2: 6, 4: 6, 6: 9, 8: 0 };

  var SHENSHA_META = {
    peach: { ko: '도화', en: 'Peach Blossom', koNote: '사람을 끄는 매력과 인기', enNote: 'charm and popularity that draw people' },
    horse: { ko: '역마', en: 'Travelling Horse', koNote: '이동·여행·새 환경의 기운', enNote: 'movement, travel and new ground' },
    canopy: { ko: '화개', en: 'Canopy', koNote: '예술·공부·혼자만의 깊이', enNote: 'art, study and a solitary depth' },
    noble: { ko: '천을귀인', en: 'Heavenly Noble', koNote: '어려울 때 도와주는 사람', enNote: 'help arriving when it is needed' },
    literary: { ko: '문창귀인', en: 'Literary Noble', koNote: '글과 학업의 재능', enNote: 'a gift for words and study' },
    blade: { ko: '양인', en: 'Yang Blade', koNote: '강한 추진력, 날카로움', enNote: 'strong drive, a sharp edge' },
    redBeauty: { ko: '홍염', en: 'Red Beauty', koNote: '분위기 있는 매력', enNote: 'a quietly magnetic presence' }
  };

  /**
   * The classical stars present in a chart.
   * Returns [{ key, where: ['year','month',...], base: 'day'|'year' }] in a
   * stable order. `where` lists the pillars that actually carry the branch.
   */
  function shensha(chart) {
    var p = chart.pillars;
    var slots = [['year', p.year], ['month', p.month], ['day', p.day]];
    if (p.hour) slots.push(['hour', p.hour]);
    function hits(branch) {
      return slots.filter(function (s) { return s[1].branch === branch; }).map(function (s) { return s[0]; });
    }
    var out = [];
    var seen = {};
    function add(key, branch, base) {
      var where = hits(branch);
      if (!where.length) return;
      if (seen[key]) {
        where.forEach(function (w) { if (seen[key].where.indexOf(w) < 0) seen[key].where.push(w); });
        return;
      }
      var item = { key: key, where: where, base: base };
      seen[key] = item;
      out.push(item);
    }

    var bases = [{ base: 'day', branch: p.day.branch }];
    if (p.year.branch !== p.day.branch) bases.push({ base: 'year', branch: p.year.branch });
    bases.forEach(function (b) {
      add('peach', TRIAD_PEACH[b.branch], b.base);
      add('horse', TRIAD_HORSE[b.branch], b.base);
      add('canopy', TRIAD_CANOPY[b.branch], b.base);
    });

    NOBLE[p.day.stem].forEach(function (br) { add('noble', br, 'day'); });
    add('literary', LITERARY[p.day.stem], 'day');
    add('redBeauty', RED_BEAUTY[p.day.stem], 'day');
    if (YANG_BLADE[p.day.stem] !== undefined) add('blade', YANG_BLADE[p.day.stem], 'day');
    return out;
  }

  function shenshaMeta(key) { return SHENSHA_META[key] || null; }

  return {
    STEMS: STEMS, BRANCHES: BRANCHES, STEMS_ROMAN: STEMS_ROMAN, BRANCHES_ROMAN: BRANCHES_ROMAN,
    STEMS_KO: STEMS_KO, BRANCHES_KO: BRANCHES_KO, ANIMALS: ANIMALS,
    ELEMENTS: ELEMENTS, ELEMENT_COLORS: ELEMENT_COLORS,
    STEM_ELEMENT: STEM_ELEMENT, BRANCH_ELEMENT: BRANCH_ELEMENT, HIDDEN: HIDDEN,
    julianDay: julianDay, fromJulianDay: fromJulianDay, sunLongitude: sunLongitude,
    termsForYear: termsForYear, activeTerm: activeTerm,
    jdnFromCivil: jdnFromCivil, dayPillarIndex: dayPillarIndex, hourBranch: hourBranch,
    tenGod: tenGod, TEN_GODS: TEN_GODS,
    computeChart: computeChart,
    nextTermAfter: nextTermAfter, pillarIndex: pillarIndex,
    peachBlossomOf: peachBlossomOf, computeDaewoon: computeDaewoon,
    shensha: shensha, shenshaMeta: shenshaMeta
  };
});
