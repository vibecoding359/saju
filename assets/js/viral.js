/*!
 * viral.js — the free viral hook of the reading: rarity, lucky colour, saju BGM.
 *
 * Everything here is computed from the chart the browser just built, in memory.
 * Nothing is stored, nothing is sent, and the share card prints only the day
 * pillar and its derived hook — never the birth date or time.
 *
 * Three deterministic pieces:
 *
 *  1. Rarity & archetype — a playful "K-Saju archetype rarity" from the 60갑자
 *     day pillar, the element balance and the season. It is a reading game, not
 *     a population statistic, and the copy says so.
 *  2. Lucky colour — the element the chart actually needs (용신/보완 오행):
 *     a strong Day Master drains into output/wealth, a delicate one borrows
 *     resource/same element, a balanced one fills its thinnest element.
 *  3. Saju BGM — a mood per day stem, tempo from the balancing element, and a
 *     time-of-day from the day branch. Plain text only: no API, no link.
 *
 * UMD, no dependencies, so the same file loads in the browser and in the
 * Node/browser test runner.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Viral = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var STEM_ELEMENT = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  // 子 Water, 丑 Earth, 寅 Wood, 卯 Wood, 辰 Earth, 巳 Fire, 午 Fire, 未 Earth, 申 Metal, 酉 Metal, 戌 Earth, 亥 Water
  var BRANCH_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

  var ELEMENT_EN = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  var ELEMENT_KO = ['목', '화', '토', '금', '수'];
  // The same five-element palette the app draws with (Zodiac.COLORS).
  var ELEMENT_HEX = ['#6AA36F', '#E97A5E', '#DDB05B', '#B9B2A4', '#5B87AE'];

  var COLOR_NAME = [
    { en: 'Jade green', ko: '옥빛 초록' },
    { en: 'Coral red', ko: '산호빛' },
    { en: 'Hanji yellow', ko: '한지빛' },
    { en: 'Silver grey', ko: '은빛 회색' },
    { en: 'Deep blue', ko: '쪽빛' }
  ];

  // The word inside an archetype title ("Midnight | Fire | Tiger").
  var ARCH_WORD = [
    { en: 'Jade', ko: '옥빛' },
    { en: 'Fire', ko: '불꽃' },
    { en: 'Amber', ko: '호박빛' },
    { en: 'Silver', ko: '은빛' },
    { en: 'Blue', ko: '물빛' }
  ];

  var ANIMALS_EN = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake',
    'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  var ANIMALS_KO = ['쥐', '소', '호랑이', '토끼', '용', '뱀',
    '말', '양', '원숭이', '닭', '개', '돼지'];
  var STEM_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var BRANCH_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];

  // The modifier of the archetype title, read from the day branch's hour.
  var TIME_MOD = [
    { en: 'Midnight', ko: '한밤의' },        // 子 23–01
    { en: 'Deep Night', ko: '깊은 밤의' },   // 丑 01–03
    { en: 'Dawn', ko: '동트는' },            // 寅 03–05
    { en: 'Morning Light', ko: '아침 햇살의' }, // 卯 05–07
    { en: 'Misty', ko: '안개 낀' },          // 辰 07–09
    { en: 'High Sun', ko: '높은 해의' },     // 巳 09–11
    { en: 'Noon', ko: '정오의' },            // 午 11–13
    { en: 'Afternoon', ko: '오후의' },       // 未 13–15
    { en: 'Golden Hour', ko: '해 질 녘의' }, // 申 15–17
    { en: 'Sunset', ko: '노을의' },          // 酉 17–19
    { en: 'Lantern', ko: '등불 켜는' },       // 戌 19–21
    { en: 'Starry', ko: '별 내리는' }        // 亥 21–23
  ];

  var TIME_OF_DAY = [
    { en: 'after midnight', ko: '자정이 지난 뒤' },
    { en: 'in the small hours', ko: '새벽 한두 시' },
    { en: 'at first light', ko: '날이 트기 전' },
    { en: 'with the early morning', ko: '이른 아침' },
    { en: 'as the fog lifts', ko: '안개가 걷힐 때' },
    { en: 'late in the morning', ko: '오전이 깊어질 때' },
    { en: 'at noon', ko: '정오' },
    { en: 'through the slow afternoon', ko: '나른한 오후' },
    { en: 'at golden hour', ko: '해 질 녘' },
    { en: 'at sunset', ko: '노을 질 때' },
    { en: 'when the lanterns come on', ko: '등불을 켤 때' },
    { en: 'under the late stars', ko: '늦은 밤 별 아래' }
  ];

  // What each day stem sounds like. One curated track per stem, plain text.
  var STEM_MOOD = [
    { en: 'Open-road folk', ko: '들길의 포크', bpm: 96,
      vibe: { en: 'wide and unhurried, a horizon in the mix', ko: '넓고 서두르지 않는, 지평선이 들리는 소리' },
      track: 'Holocene — Bon Iver' },
    { en: 'Lo-fi jazz', ko: '로파이 재즈', bpm: 84,
      vibe: { en: 'soft edges, a window seat, rain on the glass', ko: '부드러운 모서리, 창가 자리, 유리창에 내리는 비' },
      track: 'Sunset Lover — Petit Biscuit' },
    { en: 'Sunlit disco-pop', ko: '햇살 디스코팝', bpm: 118,
      vibe: { en: 'bright and social, made to be played out loud', ko: '밝고 사교적인, 크게 틀기 좋은' },
      track: 'Levitating — Dua Lipa' },
    { en: 'Candlelit R&B', ko: '촛불 아래의 알앤비', bpm: 72,
      vibe: { en: 'close and warm, a little private', ko: '가깝고 따뜻한, 조금은 사적인' },
      track: 'Through the Night — IU (밤편지)' },
    { en: 'Slow blues', ko: '느린 블루스', bpm: 78,
      vibe: { en: 'heavy and steady, one foot on the ground', ko: '묵직하고 꾸준한, 한 발은 땅에' },
      track: "Ain't No Sunshine — Bill Withers" },
    { en: 'Pastoral piano', ko: '들판의 피아노', bpm: 88,
      vibe: { en: 'gentle and practical, morning light on a table', ko: '다정하고 실용적인, 식탁 위 아침 햇살' },
      track: 'River Flows in You — Yiruma' },
    { en: 'Sharp synthwave', ko: '날 선 신스웨이브', bpm: 108,
      vibe: { en: 'clean edges, night driving, headlights', ko: '깔끔한 모서리, 밤 드라이브, 헤드라이트' },
      track: 'Blinding Lights — The Weeknd' },
    { en: 'Minimal piano', ko: '미니멀 피아노', bpm: 92,
      vibe: { en: 'precise and quiet, one note at a time', ko: '정교하고 조용한, 한 음씩' },
      track: 'Experience — Ludovico Einaudi' },
    { en: 'Ambient ocean', ko: '바다 같은 앰비언트', bpm: 104,
      vibe: { en: 'deep and wide, a slow tide, no hurry', ko: '깊고 넓은, 느린 조수, 서두름 없음' },
      track: 'An Ending (Ascent) — Brian Eno' },
    { en: 'Rainy lo-fi', ko: '비 오는 날의 로파이', bpm: 68,
      vibe: { en: 'hushed and blue, a room with the lights low', ko: '낮게 가라앉은 푸른, 불 끈 방' },
      track: 'Rainy Days — V' }
  ];

  // How much the balancing element lifts or lowers the tempo.
  var ELEMENT_TEMPO = [4, 12, -4, 8, -18];

  // What made a chart rare. Each name is a small, honest observation about the
  // chart, and the card shows the top three as chips.
  var TRAIT = {
    doubled: { en: 'day stem and branch in one element', ko: '간지가 같은 오행', w: 6 },
    aligned: { en: 'yin and yang in step', ko: '음양이 나란한 일주', w: 2 },
    cardinal: { en: 'a cardinal day branch', ko: '정방의 지지', w: 5 },
    store: { en: 'a storage day branch', ko: '고장(庫)의 지지', w: 3 },
    spread: { en: 'a chart pulled to one side', ko: '한쪽으로 기운 오행', w: 5 },
    allFive: { en: 'all five elements present', ko: '오행이 모두 있는 사주', w: 6 },
    thinSelf: { en: 'a lightly placed Day Master', ko: '일간의 기운이 얇은 사주', w: 10 },
    fullSelf: { en: 'a full Day Master', ko: '일간의 기운이 넘치는 사주', w: 5 },
    outOfSeason: { en: 'a Day Master born out of season', ko: '계절 밖에서 태어난 일간', w: 8 }
  };

  var TIER = [
    { max: 2, key: 'mythic', en: 'Mythic', ko: '신화급' },
    { max: 5, key: 'legendary', en: 'Legendary', ko: '전설급' },
    { max: 10, key: 'rare', en: 'Rare', ko: '희귀' },
    { max: 20, key: 'uncommon', en: 'Uncommon', ko: '보기 드문' },
    { max: 100, key: 'singular', en: 'Singular', ko: '유일한' }
  ];

  function mod(n, m) { return ((n % m) + m) % m; }
  function round1(n) { return Math.round(n * 10) / 10; }

  /* ── 1. Rarity ──────────────────────────────────────────────────────── */

  /**
   * rarity(chart) -> { percent, tier, key, score, traits: [{key,en,ko,w}] }
   *
   * score sums four observable things (day-pillar structure 0–22, element
   * balance 0–22, Day Master share 0–10, season 0–8), then maps to a
   * "top X%" figure. The mapping is tuned so a typical chart lands in the
   * low tens and a genuinely unusual one reaches the low single digits.
   */
  function rarity(chart) {
    var counts = chart.elements.counts;
    var total = 0, present = 0, max = 0, min = null;
    for (var i = 0; i < 5; i++) {
      total += counts[i];
      if (counts[i] > 0) present++;
      if (counts[i] > max) max = counts[i];
      if (min === null || counts[i] < min) min = counts[i];
    }
    var spread = max - (min === null ? 0 : min);
    var dmEl = chart.dayMaster.element;
    var dmShare = total ? counts[dmEl] / total : 0;

    var idx = mod(chart.dayIndex, 60);
    var stem = idx % 10;
    var branch = idx % 12;
    var seasonEl = BRANCH_ELEMENT[chart.pillars.month.branch];
    var rel = mod(seasonEl - dmEl, 5);

    var score = 9;
    var traits = [];
    function add(key) { traits.push({ key: key, en: TRAIT[key].en, ko: TRAIT[key].ko, w: TRAIT[key].w }); }

    // A. the day pillar itself (0–22)
    if (STEM_ELEMENT[stem] === BRANCH_ELEMENT[branch]) { score += 6; add('doubled'); }
    if (stem % 2 === branch % 2) { score += 2; add('aligned'); }
    var cls = branch % 3; // 0: 子卯午酉 (cardinal), 1: 丑辰未戌 (store), 2: 寅巳申亥
    if (cls === 0) { score += 5; add('cardinal'); }
    else if (cls === 1) { score += 3; add('store'); }
    else score += 1;

    // B. element balance (0–22)
    score += Math.min(spread, 4) * 4;
    if (spread >= 3) add('spread');
    if (present === 5) { score += 6; add('allFive'); }
    else if (present === 4) score += 2;

    // C. how much of the chart is the Day Master (0–10)
    if (dmShare <= 0.125) { score += 10; add('thinSelf'); }
    else if (dmShare <= 0.20) { score += 7; add('thinSelf'); }
    else if (dmShare >= 0.42) { score += 5; add('fullSelf'); }
    else score += 2;

    // D. the season against the Day Master (0–8)
    if (rel === 3) { score += 8; add('outOfSeason'); }
    else if (rel === 0 || rel === 4) score += 2;
    else score += 5;

    var x = Math.max(0, Math.min(1, score / 62));
    // The raw score is a sum of many small observations, so it clusters. Spread
    // the 0.42–0.86 band a real chart falls in across 0.5%–40% to give the
    // figure a readable range.
    var t = Math.max(0, Math.min(1, (0.86 - x) / 0.44));
    var percent = round1(Math.max(0.5, Math.min(40, 0.5 + 40 * Math.pow(t, 1.5))));

    // Strongest signals first, at most three chips on the card.
    traits.sort(function (a, b) { return b.w - a.w; });

    var tier = TIER[TIER.length - 1];
    for (var t = 0; t < TIER.length; t++) { if (percent <= TIER[t].max) { tier = TIER[t]; break; } }

    return {
      percent: percent,
      tier: tier.en,
      tierKo: tier.ko,
      key: tier.key,
      score: round1(x * 100),
      traits: traits.slice(0, 3)
    };
  }

  /* ── 2. Lucky colour ────────────────────────────────────────────────── */

  /**
   * luckyColor(chart) -> { element, reason, hex }
   * reason: 'thin' (fill the missing element), 'drain' (a strong Day Master
   * needs an outlet) or 'support' (a delicate one needs a root).
   */
  function luckyColor(chart) {
    var scores = chart.elements.scores;
    var dm = chart.dayMaster.element;
    var strength = chart.dayMaster.strength;
    var needs, reason;

    if (strength === 'strong') {
      needs = [mod(dm + 1, 5), mod(dm + 2, 5)];
      reason = 'drain';
    } else if (strength === 'delicate') {
      needs = [mod(dm + 4, 5), dm];
      reason = 'support';
    } else {
      needs = [];
      for (var e = 0; e < 5; e++) { if (e !== dm) needs.push(e); }
      reason = 'thin';
    }

    var pick = needs[0];
    // A missing element counts as a need even when its hidden stems are heavy.
    var rank = function (e) { return chart.elements.scores[e] + chart.elements.counts[e]; };
    for (var i = 1; i < needs.length; i++) {
      if (rank(needs[i]) < rank(pick)) pick = needs[i];
    }
    // On a tie, prefer the element the chart is thinnest in overall.
    if (rank(pick) === rank(needs[0])) {
      var lowest = 0;
      for (var j = 1; j < 5; j++) { if (rank(j) < rank(lowest)) lowest = j; }
      if (needs.indexOf(lowest) >= 0) pick = lowest;
    }
    return { element: pick, reason: reason, hex: ELEMENT_HEX[pick] };
  }

  function colorWhy(element, reason, lang) {
    var isKo = lang === 'ko';
    var el = isKo ? ELEMENT_KO[element] : ELEMENT_EN[element];

    var lead;
    if (reason === 'drain') {
      lead = isKo
        ? '일간의 기운이 넘쳐 ' + josaKo(el, '을', '를') + ' 밖으로 흘려보내면 균형이 잡힙니다.'
        : 'Your chart runs strong, so ' + el + ' is the outlet it needs.';
    } else if (reason === 'support') {
      lead = isKo
        ? '일간이 가볍게 서 있어 ' + josaKo(el, '이', '가') + ' 뿌리가 되어 줍니다.'
        : 'Your Day Master stands light, so ' + el + ' is the root it borrows.';
    } else {
      lead = isKo
        ? '사주에 ' + josaKo(el, '이', '가') + ' 모자랍니다.'
        : 'Your chart is short of ' + el + '.';
    }

    var tail = {
      en: [
        'Green gives the next step somewhere to start.',
        'A warm red puts what you make where people can see it.',
        'Yellow earth steadies the moment things start to sway.',
        'Silver grey keeps the line clean when it is time to cut.',
        'Blue lets you rest before the next wave.'
      ][element],
      ko: [
        '초록은 멈춰 있던 시작을 한 칸 움직입니다.',
        '따뜻한 빨강은 당신의 것을 사람들 눈에 보이게 합니다.',
        '노란 흙빛은 흔들릴 때 중심을 잡아 줍니다.',
        '은빛 회색은 복잡한 것을 정리하고 끊어 낼 힘을 줍니다.',
        '푸른빛은 다음 물결 전에 쉬게 합니다.'
      ][element]
    }[lang];

    return lead + ' ' + tail;
  }

  // The app's own particle helper when it is loaded; a local copy otherwise,
  // so the module also runs alone in Node.
  var JOSA = (function () {
    function tail(word) {
      var s = String(word == null ? '' : word);
      for (var i = s.length - 1; i >= 0; i--) {
        var c = s.charAt(i);
        if (/[가-힣]/.test(c) || /[\u4E00-\u9FFF]/.test(c)) return c;
      }
      return '';
    }
    function hasFinal(word) {
      var c = tail(word);
      if (!c) return false;
      var code = c.charCodeAt(0);
      if (code >= 0xAC00 && code <= 0xD7A3) return (code - 0xAC00) % 28 !== 0;
      return false;
    }
    return function (word, withFinal, withoutFinal) {
      return String(word) + (hasFinal(word) ? withFinal : withoutFinal);
    };
  })();

  function josaKo(word, withFinal, withoutFinal) {
    var J = (typeof window !== 'undefined' && window.Josa) ? window.Josa : null;
    return J && J.josa ? J.josa(word, withFinal, withoutFinal) : JOSA(word, withFinal, withoutFinal);
  }

  /* ── 3. Saju BGM ────────────────────────────────────────────────────── */

  function bgm(chart) {
    var stem = chart.pillars.day.stem;
    var branch = mod(chart.pillars.day.branch, 12);
    var mood = STEM_MOOD[stem];
    // The tempo follows the chart's dominant element, so the recommendation
    // sounds like the chart rather than like the colour it needs.
    var counts = chart.elements.counts;
    var dominant = 0;
    for (var i = 1; i < 5; i++) { if (counts[i] > counts[dominant]) dominant = i; }
    var bpm = Math.max(58, Math.min(132, mood.bpm + ELEMENT_TEMPO[dominant]));
    return {
      key: ['cedar', 'vine', 'sun', 'candle', 'mountain', 'field', 'blade', 'jewel', 'ocean', 'rain'][stem],
      genre: mood,
      bpm: bpm,
      dominant: dominant,
      when: TIME_OF_DAY[branch],
      vibe: mood.vibe,
      track: mood.track
    };
  }

  /* ── The assembled, localized hook ─────────────────────────────────── */

  function hook(chart, lang) {
    lang = lang === 'ko' ? 'ko' : 'en';
    var isKo = lang === 'ko';
    var r = rarity(chart);
    var c = luckyColor(chart);
    var b = bgm(chart);

    var branch = mod(chart.pillars.day.branch, 12);
    var dmEl = chart.dayMaster.element;
    var title = isKo
      ? TIME_MOD[branch].ko + ' ' + ARCH_WORD[dmEl].ko + ' ' + ANIMALS_KO[branch]
      : TIME_MOD[branch].en + ' ' + ARCH_WORD[dmEl].en + ' ' + ANIMALS_EN[branch];

    var pctText = (r.percent % 1 === 0 ? String(r.percent) : r.percent.toFixed(1));
    var label = isKo ? '상위 ' + pctText + '%' : 'Top ' + pctText + '%';
    var tier = isKo ? r.tierKo : r.tier;

    var why = colorWhy(c.element, c.reason, lang);

    return {
      lang: lang,
      rarity: {
        percent: r.percent,
        label: label,
        tier: tier,
        key: r.key,
        traits: r.traits.map(function (t) { return isKo ? t.ko : t.en; })
      },
      archetype: { title: title },
      pillar: {
        hanja: chart.pillars.day.hanja,
        ko: STEM_KO[chart.pillars.day.stem] + BRANCH_KO[chart.pillars.day.branch],
        roman: chart.pillars.day.roman,
        animal: isKo ? ANIMALS_KO[branch] : ANIMALS_EN[branch]
      },
      color: {
        element: c.element,
        elementName: isKo ? ELEMENT_KO[c.element] : ELEMENT_EN[c.element],
        name: COLOR_NAME[c.element][lang],
        hex: c.hex,
        why: why
      },
      bgm: {
        genre: b.genre[lang],
        vibe: b.vibe[lang],
        bpm: b.bpm,
        track: b.track,
        when: b.when[lang],
        tempo: b.bpm + ' BPM'
      }
    };
  }

  return {
    rarity: rarity,
    luckyColor: luckyColor,
    bgm: bgm,
    hook: hook,
    colorWhy: colorWhy,
    ELEMENT_EN: ELEMENT_EN,
    ELEMENT_KO: ELEMENT_KO,
    ELEMENT_HEX: ELEMENT_HEX,
    COLOR_NAME: COLOR_NAME,
    TIME_OF_DAY: TIME_OF_DAY,
    STEM_MOOD: STEM_MOOD,
    TIERS: TIER
  };
});
