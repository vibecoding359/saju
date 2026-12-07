/*!
 * viral.js — the free viral hook of the reading: rarity, lucky colour, saju BGM.
 *
 * Everything here is computed from the chart the browser just built, in memory.
 * Nothing is stored, nothing is sent, and the share card prints only the day
 * pillar and its derived hook — never the birth date or time.
 *
 * Three deterministic pieces:
 *
 *  1. Rarity & archetype — a playful "4pillars archetype rarity" from the 60갑자
 *     day pillar, the element balance and the season. It is a reading game, not
 *     a population statistic, and the copy says so.
 *  2. Lucky colour — the element the chart actually needs (용신/보완 오행):
 *     a strong Day Master drains into output/wealth, a delicate one borrows
 *     resource/same element, a balanced one fills its thinnest element.
 *  3. Saju BGM — a K-POP pick and the instrumental mood it sits on, one mood
 *     per day stem, tempo drawn from the chart's dominant element, and a
 *     time-of-day from the day branch. Plain text only: no API, no link, no
 *     playback.
 *  4. Saju flower — one real flower per day stem, with the season it actually
 *     blooms in, compared against the season the chart was born into.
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

  // What each day stem sounds like. One K-POP pick and the instrumental mood
  // it sits on per stem, plain text. `bpm` is the K-POP pick's own tempo, so the
  // printed tempo stays close to the track that is named.
  var STEM_MOOD = [
    { en: 'Cinematic K-pop', ko: '시네마틱 케이팝', bpm: 107,
      vibe: { en: 'wide and unhurried, a horizon in the mix', ko: '넓고 서두르지 않는, 지평선이 들리는 소리' },
      track: { en: 'Spring Day — BTS', ko: '봄날 — 방탄소년단' },
      moodTrack: 'Holocene — Bon Iver' },
    { en: 'Rainy K-R&B', ko: '비 오는 날의 알앤비', bpm: 79,
      vibe: { en: 'soft edges, a window seat, rain on the glass', ko: '부드러운 모서리, 창가 자리, 유리창에 내리는 비' },
      track: { en: 'You, Clouds, Rain — Heize', ko: '비도 오고 그래서 — 헤이즈' },
      moodTrack: 'Sunset Lover — Petit Biscuit' },
    { en: 'Bright dance-pop', ko: '밝은 댄스팝', bpm: 115,
      vibe: { en: 'bright and social, made to be played out loud', ko: '밝고 사교적인, 크게 틀기 좋은' },
      track: { en: 'Spicy — aespa', ko: 'Spicy — 에스파' },
      moodTrack: 'Levitating — Dua Lipa' },
    { en: 'Candlelit K-R&B', ko: '촛불 알앤비', bpm: 61,
      vibe: { en: 'close and warm, a little private', ko: '가깝고 따뜻한, 조금은 사적인' },
      track: { en: 'Bambi — Baekhyun', ko: 'Bambi — 백현' },
      moodTrack: 'Through the Night — IU' },
    { en: 'K-rock ballad', ko: '케이록 발라드', bpm: 84,
      vibe: { en: 'heavy and steady, one foot on the ground', ko: '묵직하고 꾸준한, 한 발은 땅에' },
      track: { en: 'You Were Beautiful — DAY6', ko: '예뻤어 — DAY6' },
      moodTrack: "Ain't No Sunshine — Bill Withers" },
    { en: 'Warm acoustic pop', ko: '따뜻한 어쿠스틱 팝', bpm: 116,
      vibe: { en: 'gentle and practical, morning light on a table', ko: '다정하고 실용적인, 식탁 위 아침 햇살' },
      track: { en: 'Last Goodbye — AKMU', ko: '오랜 날 오랜 밤 — 악동뮤지션' },
      moodTrack: 'River Flows in You — Yiruma' },
    { en: 'Sharp synth-pop', ko: '날 선 신스팝', bpm: 107,
      vibe: { en: 'clean edges, night driving, headlights', ko: '깔끔한 모서리, 밤 드라이브, 헤드라이트' },
      track: { en: 'INVU — Taeyeon', ko: 'INVU — 태연' },
      moodTrack: 'Blinding Lights — The Weeknd' },
    { en: 'Minimal K-R&B', ko: '미니멀 알앤비', bpm: 100,
      vibe: { en: 'precise and quiet, one note at a time', ko: '정교하고 조용한, 한 음씩' },
      track: { en: 'Square (2017) — Yerin Baek', ko: 'Square (2017) — 백예린' },
      moodTrack: 'Experience — Ludovico Einaudi' },
    { en: 'Dreamy K-pop', ko: '몽환적인 케이팝', bpm: 100,
      vibe: { en: 'deep and wide, a slow tide, no hurry', ko: '깊고 넓은, 느린 조수, 서두름 없음' },
      track: { en: 'Hype Boy — NewJeans', ko: 'Hype Boy — 뉴진스' },
      moodTrack: 'An Ending (Ascent) — Brian Eno' },
    { en: 'Hushed K-R&B', ko: '조용한 알앤비', bpm: 88,
      vibe: { en: 'hushed and blue, a room with the lights low', ko: '낮게 가라앉은 푸른, 불 끈 방' },
      track: { en: 'Still With You — Jung Kook', ko: 'Still With You — 정국' },
      moodTrack: 'Rainy Days — V' }
  ];

  // One real flower per day stem. `season` is the season it actually blooms in,
  // compared below with the season the chart was born into. Counts run
  // spring 0, summer 1, autumn 2, winter 3.
  var SEASON = [
    { en: 'spring', ko: '봄' },
    { en: 'summer', ko: '여름' },
    { en: 'autumn', ko: '가을' },
    { en: 'winter', ko: '겨울' }
  ];
  // 子丑 winter, 寅卯辰 spring, 巳午未 summer, 申酉戌 autumn
  var BRANCH_SEASON = [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3];

  var FLOWER = [
    { en: 'White Magnolia', ko: '백목련', season: 0,
      line: {
        en: 'White magnolia lifts its cups on a bare branch: it grows straight first and worries about leaves later.',
        ko: '잎이 나오기 전 맨가지 끝에서 흰 꽃잎을 하늘로 곧추 세웁니다. 먼저 곧게 자라고, 잎은 나중에 답니다.'
      } },
    { en: 'Lily of the Valley', ko: '은방울꽃', season: 0,
      line: {
        en: 'Lily of the valley bows its small bells in the shade, soft and low, quietly taking the whole patch.',
        ko: '그늘 아래에서 작은 종을 숙이고 피어납니다. 낮고 부드럽게, 어느새 자리를 가득 채웁니다.'
      } },
    { en: 'Sunflower', ko: '해바라기', season: 1,
      line: {
        en: 'A sunflower turns its whole face to the sun and never apologises for how big it blooms.',
        ko: '해를 향해 얼굴 전체를 돌립니다. 크게 피어난 것을 미안해하지 않습니다.'
      } },
    { en: 'Red Camellia', ko: '동백꽃', season: 3,
      line: {
        en: 'Camellia keeps one red coal burning through the cold, then lets the whole flower fall instead of fading.',
        ko: '추운 계절 내내 붉은 불씨 하나를 지킵니다. 시들지 않고, 꽃째로 툭 떨어집니다.'
      } },
    { en: 'Royal Azalea', ko: '진달래', season: 0,
      line: {
        en: 'Royal azalea turns a bare mountain pink in a single week: steady ground that suddenly shows its heart.',
        ko: '민둥산을 일주일 만에 분홍으로 덮습니다. 묵직한 땅이 갑자기 마음을 드러내는 셈입니다.'
      } },
    { en: 'Hydrangea', ko: '수국', season: 1,
      line: {
        en: 'Hydrangea takes its colour from the soil it is planted in: quiet earth, quietly changing everything.',
        ko: '심긴 흙에 따라 색이 달라집니다. 조용한 땅이 조용히 모든 것을 바꿉니다.'
      } },
    { en: 'Chrysanthemum', ko: '국화', season: 2,
      line: {
        en: 'Chrysanthemum opens when the frost arrives, every petal a clean line drawn in cold air.',
        ko: '서리가 내려야 피어납니다. 꽃잎 하나하나가 찬 공기에 그은 또렷한 선입니다.'
      } },
    { en: 'Plum Blossom', ko: '매화', season: 3,
      line: {
        en: 'Plum blossom is winter\u2019s smallest jewel, set on a bare branch before anyone expects colour.',
        ko: '겨울이 품은 가장 작은 보석입니다. 아무도 색을 기대하지 않을 때 맨가지에 먼저 맺힙니다.'
      } },
    { en: 'Lotus', ko: '연꽃', season: 1,
      line: {
        en: 'Lotus rises out of deep, still water and opens without carrying the mud up with it.',
        ko: '깊고 고요한 물에서 올라와, 진흙을 묻히지 않은 채 피어납니다.'
      } },
    { en: 'Narcissus', ko: '수선화', season: 3,
      line: {
        en: 'Narcissus blooms in the coldest water: a small white light that never asks the sun for permission.',
        ko: '가장 찬 물에서 피어납니다. 해의 허락 없이 켜지는 작은 흰빛입니다.'
      } }
  ];

  // A Korean landscape wash per element, shown as the scene for a chart. The
  // element the chart is short of (its lucky colour) decides which one.
  var SCENE = [
    { key: 'wood', src: 'assets/img/landscape/wood.webp',
      caption: { en: 'Bamboo grove in the spring mist', ko: '봄 안개 낀 대나무 숲' } },
    { key: 'fire', src: 'assets/img/landscape/fire.webp',
      caption: { en: 'Camellias at sunset on a hanok wall', ko: '노을 진 한옥 담장의 동백' } },
    { key: 'earth', src: 'assets/img/landscape/earth.webp',
      caption: { en: 'A ginkgo courtyard in late autumn', ko: '늦가을 은행잎 마당' } },
    { key: 'metal', src: 'assets/img/landscape/metal.webp',
      caption: { en: 'Snow and white plum under a winter moon', ko: '눈 내린 한옥, 겨울 달과 흰 매화' } },
    { key: 'water', src: 'assets/img/landscape/water.webp',
      caption: { en: 'A lotus pond at dawn', ko: '새벽 연못의 정자' } }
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
  // A field that is either one string or { en, ko }.
  function pick(v, lang) { return v && typeof v === 'object' ? v[lang] : v; }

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

  function bgm(chart, lang) {
    lang = lang === 'ko' ? 'ko' : 'en';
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
      genre: mood[lang],
      bpm: bpm,
      tempo: bpm + ' BPM',
      dominant: dominant,
      when: TIME_OF_DAY[branch][lang],
      vibe: mood.vibe[lang],
      track: pick(mood.track, lang),
      moodTrack: mood.moodTrack
    };
  }

  /* ── 4. Saju flower ─────────────────────────────────────────────────── */

  /**
   * flower(chart, lang) -> { name, season, line, when, sameSeason }
   *
   * The day stem picks the flower; the month branch says which season the
   * chart was born into, and the line says whether the flower blooms then or
   * keeps its own calendar.
   */
  function flower(chart, lang) {
    lang = lang === 'ko' ? 'ko' : 'en';
    var stem = chart.pillars.day.stem;
    var f = FLOWER[stem];
    var born = BRANCH_SEASON[mod(chart.pillars.month.branch, 12)];
    var same = born === f.season;
    var when;
    if (lang === 'ko') {
      when = same
        ? '당신이 태어난 ' + josaKo(SEASON[born].ko, '과', '와') + ' 같은 철에 피는 꽃입니다.'
        : '당신이 태어난 ' + josaKo(SEASON[born].ko, '과', '와') + ' 다른, ' + SEASON[f.season].ko + '에 피는 꽃입니다.';
    } else {
      when = same
        ? 'It blooms in ' + SEASON[f.season].en + ', the very season you were born in.'
        : 'You were born in ' + SEASON[born].en + '; this one opens in its own ' + SEASON[f.season].en + '.';
    }
    return {
      key: STEM_KO[stem],
      name: f[lang],
      season: SEASON[f.season][lang],
      line: f.line[lang],
      when: when,
      sameSeason: same
    };
  }

  /* ── The assembled, localized hook ─────────────────────────────────── */

  function hook(chart, lang) {
    lang = lang === 'ko' ? 'ko' : 'en';
    var isKo = lang === 'ko';
    var r = rarity(chart);
    var c = luckyColor(chart);
    var b = bgm(chart, lang);
    var fl = flower(chart, lang);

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
        genre: b.genre,
        vibe: b.vibe,
        bpm: b.bpm,
        track: b.track,
        moodTrack: b.moodTrack,
        when: b.when,
        tempo: b.tempo
      },
      flower: {
        name: fl.name,
        stem: fl.key,
        season: fl.season,
        line: fl.line,
        when: fl.when,
        sameSeason: fl.sameSeason
      },
      scene: {
        key: SCENE[c.element].key,
        src: SCENE[c.element].src,
        caption: SCENE[c.element].caption[lang]
      }
    };
  }

  return {
    rarity: rarity,
    luckyColor: luckyColor,
    bgm: bgm,
    flower: flower,
    hook: hook,
    colorWhy: colorWhy,
    ELEMENT_EN: ELEMENT_EN,
    ELEMENT_KO: ELEMENT_KO,
    ELEMENT_HEX: ELEMENT_HEX,
    COLOR_NAME: COLOR_NAME,
    TIME_OF_DAY: TIME_OF_DAY,
    STEM_MOOD: STEM_MOOD,
    FLOWER: FLOWER,
    SCENE: SCENE,
    TIERS: TIER
  };
});
