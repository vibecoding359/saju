/*!
 * idol.js — the K-POP idol part of the free viral hook.
 *
 * Two playful readings, both computed from the chart already in memory and
 * matched against a curated, verified K-POP pool. Nothing is stored, nothing
 * is fetched, no idol photo or external URL is printed.
 *
 *  1. "If I were an idol?" — the group concept and the position inside it that
 *     fit the chart: the needed element, the dominant element, the dominant
 *     ten-god axis (expression · order · practical · reflection · self), the
 *     strength of the chart, the birth season and the day branch.
 *  2. "Which idol matches you best?" — a real idol member whose verified
 *     birthday chart answers this chart: needed element, heavenly-stem
 *     combination, day-branch harmony (six-harmony · three-harmony ·
 *     directional · clash), season warmth and the ten-god pairing.
 *
 * The scoring above is the chart machinery and stays internal. Everything the
 * reader sees — reasons, tags, the group and member lines — is written in
 * everyday words, because the reader may know nothing about saju and a reader
 * outside Korea knows none of the Chinese terms. No hanja, no ten-god name and
 * no element pair ever reaches the screen; the tests enforce that.
 *
 * Accuracy: every idol below is a real person whose birth date is the one
 * published on their Wikipedia article (checked 2026-12-09). Birth times are
 * not public, so an idol's chart is built from the three known pillars only —
 * the hour pillar is never invented, and the copy says so.
 *
 * UMD, no dependencies beyond Saju (bound or on the global), so the same file
 * loads in the browser and in the Node/browser test runner.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Idol = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SAJU = null;
  function bind(saju) { SAJU = saju || null; }
  function engine() {
    if (SAJU) return SAJU;
    if (typeof window !== 'undefined' && window.Saju) return window.Saju;
    if (typeof self !== 'undefined' && self.Saju) return self.Saju;
    if (typeof global !== 'undefined' && global.Saju) return global.Saju;
    throw new Error('idol.js: Saju is not loaded');
  }

  function mod(n, m) { return ((n % m) + m) % m; }

  var ELEMENT_EN = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  var ELEMENT_KO = ['목', '화', '토', '금', '수'];
  var ELEMENT_HANJA = ['木', '火', '土', '金', '水'];
  var ELEMENT_HEX = ['#6AA36F', '#E97A5E', '#DDB05B', '#B9B2A4', '#5B87AE'];
  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var STEMS_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var BRANCHES_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var STEM_ELEMENT = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  var BRANCH_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var ANIMALS_EN = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake',
    'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  var ANIMALS_KO = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  // 子丑 winter, 寅卯辰 spring, 巳午未 summer, 申酉戌 autumn
  var BRANCH_SEASON = [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3];
  var SEASON_EN = ['spring', 'summer', 'autumn', 'winter'];
  var SEASON_KO = ['봄', '여름', '가을', '겨울'];

  var TEN_GOD_GROUP = {
    '비견': 'bigyeop', '겁재': 'bigyeop',
    '식신': 'siksang', '상관': 'siksang',
    '편재': 'jaesung', '정재': 'jaesung',
    '편관': 'gwansung', '칠살': 'gwansung', '정관': 'gwansung',
    '편인': 'inseong', '정인': 'inseong'
  };
  // Plain words only: the reader may know nothing about saju, and a foreign
  // reader knows none of the Chinese terms, so the visible copy never names a
  // ten-god group. These labels are how each side feels in everyday language.
  var GROUP_EN = {
    bigyeop: 'your own colour', siksang: 'expression',
    jaesung: 'practical sense', gwansung: 'a sense of order',
    inseong: 'reflection'
  };
  var GROUP_KO = {
    bigyeop: '자기 색', siksang: '표현하는 힘', jaesung: '현실 감각',
    gwansung: '질서를 세우는 힘', inseong: '생각의 깊이'
  };
  // Which team axes each ten-god group reaches for, best first.
  var AXIS_OF = {
    siksang: ['drive', 'bright', 'mood'],
    gwansung: ['team', 'poise', 'star'],
    inseong: ['story', 'harmony', 'concept'],
    jaesung: ['craft', 'bright', 'poise'],
    bigyeop: ['star', 'drive', 'team']
  };

  /* ── The groups a chart can debut into ─────────────────────────────── */

  var GROUPS = [
    { key: 'bts', en: 'BTS', ko: '방탄소년단', element: 0, temp: 'warm', axis: 'story', intensity: 3,
      concept: { en: 'a stage built like a diary', ko: '노래가 곧 일기인, 서사로 쌓는 무대' },
      positions: {
        siksang: { en: 'main dancer & performance lead', ko: '메인댄서 & 퍼포먼스 리드' },
        gwansung: { en: 'leader & captain', ko: '리더 & 총괄' },
        inseong: { en: 'lyricist-producer', ko: '작사·프로듀서' },
        jaesung: { en: 'producer & business', ko: '프로듀싱 & 비즈니스' },
        bigyeop: { en: 'rap line & unit leader', ko: '래퍼 라인 & 유닛 리더' }
      } },
    { key: 'blackpink', en: 'BLACKPINK', ko: '블랙핑크', element: 1, temp: 'warm', axis: 'star', intensity: 3,
      concept: { en: 'one hit that flips the room', ko: '한 방에 판을 뒤집는 임팩트' },
      positions: {
        siksang: { en: 'main dancer', ko: '메인댄서' },
        gwansung: { en: 'center & leader', ko: '센터 & 리더' },
        inseong: { en: 'main vocal', ko: '메인보컬' },
        jaesung: { en: 'headline maker', ko: '화제성 메이커' },
        bigyeop: { en: 'charisma performer', ko: '카리스마 퍼포머' }
      } },
    { key: 'newjeans', en: 'NewJeans', ko: '뉴진스', element: 4, temp: 'cool', axis: 'mood', intensity: 1,
      concept: { en: 'an easy, unhurried mood', ko: '힘 빼고 자연스럽게 흐르는 무드' },
      positions: {
        siksang: { en: 'natural all-rounder', ko: '내추럴 올라운더' },
        gwansung: { en: 'center & mood setter', ko: '센터 & 무드 세터' },
        inseong: { en: 'vocal & mood maker', ko: '보컬 & 무드 메이커' },
        jaesung: { en: 'content idea bank', ko: '콘텐츠 아이디어 뱅크' },
        bigyeop: { en: 'unit & freestyle', ko: '유닛 & 프리스타일' }
      } },
    { key: 'aespa', en: 'aespa', ko: '에스파', element: 3, temp: 'cool', axis: 'concept', intensity: 3,
      concept: { en: 'a sharp, world-built concept', ko: '세계관을 입고 벼린 콘셉트' },
      positions: {
        siksang: { en: 'main performer / concept key', ko: '메인 퍼포머 / 콘셉트 키' },
        gwansung: { en: 'center & concept captain', ko: '센터 & 콘셉트 캡틴' },
        inseong: { en: 'main vocal & narrator', ko: '메인보컬 & 서사' },
        jaesung: { en: 'concept producer', ko: '콘셉트 프로듀서' },
        bigyeop: { en: 'charisma dancer', ko: '카리스마 댄서' }
      } },
    { key: 'straykids', en: 'Stray Kids', ko: '스트레이 키즈', element: 2, temp: 'cool', axis: 'craft', intensity: 3,
      concept: { en: 'a sound they build and break themselves', ko: '직접 만들고 직접 부수는 사운드' },
      positions: {
        siksang: { en: 'main rapper & performance', ko: '메인래퍼 & 퍼포먼스' },
        gwansung: { en: 'leader & producer', ko: '리더 & 프로듀서' },
        inseong: { en: 'songwriter', ko: '작사·작곡' },
        jaesung: { en: 'production & sound design', ko: '프로듀싱 & 사운드 디자인' },
        bigyeop: { en: 'rap line', ko: '래퍼 라인' }
      } },
    { key: 'seventeen', en: 'SEVENTEEN', ko: '세븐틴', element: 2, temp: 'warm', axis: 'team', intensity: 2,
      concept: { en: 'a team that moves as one body', ko: '여럿이 한 몸처럼 맞추는 호흡' },
      positions: {
        siksang: { en: 'performance center', ko: '퍼포먼스 센터' },
        gwansung: { en: 'leader & director', ko: '리더 & 총괄' },
        inseong: { en: 'main vocal', ko: '메인보컬' },
        jaesung: { en: 'album producer', ko: '앨범 프로듀서' },
        bigyeop: { en: 'unit leader', ko: '유닛 리더' }
      } },
    { key: 'twice', en: 'TWICE', ko: '트와이스', element: 1, temp: 'warm', axis: 'bright', intensity: 2,
      concept: { en: 'bright, popping energy', ko: '밝게 터지는 에너지' },
      positions: {
        siksang: { en: 'dance-break lead', ko: '댄스 브레이크 담당' },
        gwansung: { en: 'center', ko: '센터' },
        inseong: { en: 'main vocal', ko: '메인보컬' },
        jaesung: { en: 'variety & buzz', ko: '예능 & 화제성' },
        bigyeop: { en: 'playful unit', ko: '비글 유닛' }
      } },
    { key: 'ive', en: 'IVE', ko: '아이브', element: 3, temp: 'warm', axis: 'poise', intensity: 1,
      concept: { en: 'an elegant, level presence', ko: '우아하게 눌러 주는 존재감' },
      positions: {
        siksang: { en: 'performance line', ko: '퍼포먼스 라인' },
        gwansung: { en: 'visual & center', ko: '비주얼 & 센터' },
        inseong: { en: 'vocal line', ko: '보컬 라인' },
        jaesung: { en: 'buzz & brand', ko: '화제성 & 브랜드' },
        bigyeop: { en: 'unit', ko: '유닛' }
      } },
    { key: 'lesserafim', en: 'LE SSERAFIM', ko: '르세라핌', element: 1, temp: 'cool', axis: 'drive', intensity: 3,
      concept: { en: 'confidence pushed to the front', ko: '자신감으로 밀어붙이는 퍼포먼스' },
      positions: {
        siksang: { en: 'performance lead', ko: '퍼포먼스 리드' },
        gwansung: { en: 'leader & center', ko: '리더 & 센터' },
        inseong: { en: 'vocal & story', ko: '보컬 & 서사' },
        jaesung: { en: 'content & buzz', ko: '콘텐츠 & 화제성' },
        bigyeop: { en: 'charisma dancer', ko: '카리스마 댄서' }
      } },
    { key: 'exo', en: 'EXO', ko: '엑소', element: 4, temp: 'cool', axis: 'harmony', intensity: 2,
      concept: { en: 'harmonies stacked in layers', ko: '겹겹이 쌓아 올리는 화음' },
      positions: {
        siksang: { en: 'main dancer', ko: '메인댄서' },
        gwansung: { en: 'leader & center', ko: '리더 & 센터' },
        inseong: { en: 'main vocal & harmony', ko: '메인보컬 & 하모니' },
        jaesung: { en: 'production & stage design', ko: '프로듀싱 & 무대 설계' },
        bigyeop: { en: 'vocal & rap line', ko: '보컬 & 랩 라인' }
      } },
    { key: 'txt', en: 'TOMORROW X TOGETHER', ko: '투모로우바이투게더', element: 0, temp: 'cool', axis: 'story', intensity: 2,
      concept: { en: 'a stage that runs like a story', ko: '한 편의 이야기처럼 흐르는 무대' },
      positions: {
        siksang: { en: 'performance & concept frame', ko: '퍼포먼스 & 콘셉트 프레임' },
        gwansung: { en: 'center & leader', ko: '센터 & 리더' },
        inseong: { en: 'vocal & storyteller', ko: '보컬 & 서사' },
        jaesung: { en: 'content planning', ko: '콘텐츠 기획' },
        bigyeop: { en: 'freestyle unit', ko: '프리스타일 유닛' }
      } }
  ];

  /* ── The idols a chart can match with ──────────────────────────────── */
  //
  // Every `date` is the public birthday from the person's Wikipedia article
  // (checked 2026-12-09). `tz` is the standard UTC offset of the birthplace in
  // minutes; it only nudges the month pillar, and the hour pillar is never
  // used because no idol publishes a birth time.

  var IDOLS = [
    { id: 'rm', en: 'RM', ko: '알엠', group: 'bts', date: '1994-09-12', tz: 540, gender: 'm' },
    { id: 'jimin', en: 'Jimin', ko: '지민', group: 'bts', date: '1995-10-13', tz: 540, gender: 'm' },
    { id: 'jungkook', en: 'Jung Kook', ko: '정국', group: 'bts', date: '1997-09-01', tz: 540, gender: 'm' },
    { id: 'jhope', en: 'J-Hope', ko: '제이홉', group: 'bts', date: '1994-02-18', tz: 540, gender: 'm' },
    { id: 'jennie', en: 'Jennie', ko: '제니', group: 'blackpink', date: '1996-01-16', tz: 540, gender: 'f' },
    { id: 'lisa', en: 'Lisa', ko: '리사', group: 'blackpink', date: '1997-03-27', tz: 420, gender: 'f' },
    { id: 'rose', en: 'Rosé', ko: '로제', group: 'blackpink', date: '1997-02-11', tz: 720, gender: 'f' },
    { id: 'minji', en: 'Minji', ko: '민지', group: 'newjeans', date: '2004-05-07', tz: 540, gender: 'f' },
    { id: 'haerin', en: 'Haerin', ko: '해린', group: 'newjeans', date: '2006-05-15', tz: 540, gender: 'f' },
    { id: 'karina', en: 'Karina', ko: '카리나', group: 'aespa', date: '2000-04-11', tz: 540, gender: 'f' },
    { id: 'winter', en: 'Winter', ko: '윈터', group: 'aespa', date: '2001-01-01', tz: 540, gender: 'f' },
    { id: 'giselle', en: 'Giselle', ko: '지젤', group: 'aespa', date: '2000-10-30', tz: 540, gender: 'f' },
    { id: 'bangchan', en: 'Bang Chan', ko: '방찬', group: 'straykids', date: '1997-10-03', tz: 600, gender: 'm' },
    { id: 'felix', en: 'Felix', ko: '필릭스', group: 'straykids', date: '2000-09-15', tz: 600, gender: 'm' },
    { id: 'woozi', en: 'Woozi', ko: '우지', group: 'seventeen', date: '1996-11-22', tz: 540, gender: 'm' },
    { id: 'scoups', en: 'S.Coups', ko: '에스쿱스', group: 'seventeen', date: '1995-08-08', tz: 540, gender: 'm' },
    { id: 'nayeon', en: 'Nayeon', ko: '나연', group: 'twice', date: '1995-09-22', tz: 540, gender: 'f' },
    { id: 'sana', en: 'Sana', ko: '사나', group: 'twice', date: '1996-12-29', tz: 540, gender: 'f' },
    { id: 'wonyoung', en: 'Jang Wonyoung', ko: '장원영', group: 'ive', date: '2004-08-31', tz: 540, gender: 'f' },
    { id: 'yujin', en: 'An Yujin', ko: '안유진', group: 'ive', date: '2003-09-01', tz: 540, gender: 'f' },
    { id: 'sakura', en: 'Sakura', ko: '사쿠라', group: 'lesserafim', date: '1998-03-19', tz: 540, gender: 'f' },
    { id: 'chaewon', en: 'Kim Chaewon', ko: '김채원', group: 'lesserafim', date: '2000-08-01', tz: 540, gender: 'f' },
    { id: 'iu', en: 'IU', ko: '아이유', group: 'solo', date: '1993-05-16', tz: 540, gender: 'f', solo: true, groupEn: 'SOLO', groupKo: '솔로' },
    { id: 'baekhyun', en: 'Baekhyun', ko: '백현', group: 'exo', date: '1992-05-06', tz: 540, gender: 'm' },
    { id: 'taeyong', en: 'Taeyong', ko: '태용', group: 'nct', date: '1995-07-01', tz: 540, gender: 'm' }
  ];

  // Groups that only exist to label an idol, not to debut into.
  var LABELS = {
    solo: { en: 'SOLO', ko: '솔로' },
    nct: { en: 'NCT', ko: '엔시티' }
  };

  function groupOf(key) {
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].key === key) return GROUPS[i];
    return null;
  }
  function labelOf(key, lang) {
    var g = groupOf(key);
    if (g) return g[lang];
    return LABELS[key] ? LABELS[key][lang] : key;
  }

  /* ── Small helpers ─────────────────────────────────────────────────── */

  var JOSA = (function () {
    function tail(word) {
      var s = String(word == null ? '' : word);
      for (var i = s.length - 1; i >= 0; i--) {
        var c = s.charAt(i);
        if (/[가-힣]/.test(c) || (/[\u4E00-\u9FFF]/.test(c))) return c;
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
  function pick(v, lang) { return v && typeof v === 'object' ? v[lang] : v; }

  /* ── Chart facts ───────────────────────────────────────────────────── */

  // The element a chart needs, mirroring viral.js's lucky colour: a strong Day
  // Master drains into its output/wealth, a delicate one borrows resource/self,
  // a balanced one fills its thinnest element.
  function needed(chart) {
    var dm = chart.dayMaster.element;
    var strength = chart.dayMaster.strength;
    var wants, reason;
    if (strength === 'strong') { wants = [mod(dm + 1, 5), mod(dm + 2, 5)]; reason = 'drain'; }
    else if (strength === 'delicate') { wants = [mod(dm + 4, 5), dm]; reason = 'support'; }
    else {
      wants = [];
      for (var e = 0; e < 5; e++) if (e !== dm) wants.push(e);
      reason = 'thin';
    }
    var rank = function (e) { return chart.elements.scores[e] + chart.elements.counts[e]; };
    var out = wants[0];
    for (var i = 1; i < wants.length; i++) if (rank(wants[i]) < rank(out)) out = wants[i];
    if (rank(out) === rank(wants[0])) {
      var lowest = 0;
      for (var j = 1; j < 5; j++) if (rank(j) < rank(lowest)) lowest = j;
      if (wants.indexOf(lowest) >= 0) out = lowest;
    }
    return { element: out, reason: reason };
  }

  function dominantElement(chart) {
    var c = chart.elements.counts, best = 0;
    for (var i = 1; i < 5; i++) if (c[i] > c[best]) best = i;
    return best;
  }

  // Ten-god shares across the whole chart (day stem is the self, so it is not
  // counted). Stems weigh 1, the month branch 1.2 (it carries the season),
  // the other branches .8, the day branch .6.
  var TEN_GOD_SLOTS = [
    ['year', 1], ['month', 1], ['hour', 1],
    ['yearBranch', 0.8], ['monthBranch', 1.2], ['dayBranch', 0.6], ['hourBranch', 0.8]
  ];
  function tenGodShares(chart) {
    var shares = { bigyeop: 0, siksang: 0, jaesung: 0, gwansung: 0, inseong: 0 };
    TEN_GOD_SLOTS.forEach(function (slot) {
      var god = chart.tenGods[slot[0]];
      if (!god) return;
      var g = TEN_GOD_GROUP[god.ko];
      if (g) shares[g] += slot[1];
    });
    var order = ['siksang', 'inseong', 'gwansung', 'jaesung', 'bigyeop'];
    var dom = order[0];
    order.forEach(function (k) { if (shares[k] > shares[dom]) dom = k; });
    return { shares: shares, dominant: dom };
  }

  // Winter wants warmth, summer wants cool, spring wants bloom, autumn wants
  // softness. `element` is the element that carries that temperature.
  function tempNeed(chart) {
    var season = BRANCH_SEASON[mod(chart.pillars.month.branch, 12)];
    if (season === 3) return { key: 'warm', element: 1, season: season };
    if (season === 1) return { key: 'cool', element: 4, season: season };
    if (season === 0) return { key: 'bloom', element: 1, season: season };
    return { key: 'soften', element: 4, season: season };
  }

  function userFacts(chart) {
    var n = needed(chart);
    var tg = tenGodShares(chart);
    return {
      chart: chart,
      dm: chart.dayMaster.element,
      dayStem: chart.pillars.day.stem,
      dayBranch: chart.pillars.day.branch,
      strength: chart.dayMaster.strength,
      dominantElement: dominantElement(chart),
      dominant: tg.dominant,
      shares: tg.shares,
      season: BRANCH_SEASON[mod(chart.pillars.month.branch, 12)],
      needed: n.element,
      neededReason: n.reason,
      temp: tempNeed(chart)
    };
  }

  /* ── Idol charts (computed once, from the verified birthday) ───────── */

  function idolChart(idol) {
    if (!idol._chart) {
      var p = idol.date.split('-').map(Number);
      idol._chart = engine().computeChart({
        year: p[0], month: p[1], day: p[2], hour: 12, minute: 0,
        timeKnown: false, timezoneOffsetMinutes: idol.tz || 540, solarCorrectionMinutes: 0
      });
    }
    return idol._chart;
  }

  function idolFacts(idol) {
    if (!idol._facts) {
      var c = idolChart(idol);
      idol._facts = {
        chart: c,
        dayStem: c.pillars.day.stem,
        dayBranch: c.pillars.day.branch,
        dm: c.dayMaster.element,
        strength: c.dayMaster.strength,
        dominant: dominantElement(c),
        season: BRANCH_SEASON[mod(c.pillars.month.branch, 12)],
        dominantGod: tenGodShares(c).dominant
      };
    }
    return idol._facts;
  }

  /* ── Branch relations ──────────────────────────────────────────────── */

  var LIUHE = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
  var TRIADS = [[8, 0, 4], [2, 6, 10], [5, 9, 1], [11, 3, 7]];      // 申子辰 水, 寅午戌 火, 巳酉丑 金, 亥卯未 木
  var DIRECTIONAL = [[2, 3, 4], [5, 6, 7], [8, 9, 10], [11, 0, 1]];  // 寅卯辰 木, 巳午未 火, 申酉戌 金, 亥子丑 水

  function triadOf(b) {
    for (var i = 0; i < TRIADS.length; i++) if (TRIADS[i].indexOf(b) >= 0) return TRIADS[i];
    return null;
  }
  function directionalOf(b) {
    for (var i = 0; i < DIRECTIONAL.length; i++) if (DIRECTIONAL[i].indexOf(b) >= 0) return DIRECTIONAL[i];
    return null;
  }
  function triadHanja(t) { return t.map(function (b) { return BRANCHES[b]; }).join(''); }

  /**
   * branchRel(a, b) -> { key, score, hanja }
   * key: 'same' | 'liuhe' | 'sanhe' | 'fang' | 'chong' | 'none'
   */
  function branchRel(a, b) {
    if (a === b) return { key: 'same', score: 9 };
    if (LIUHE[a] === b) return { key: 'liuhe', score: 20, hanja: BRANCHES[Math.min(a, b)] + BRANCHES[Math.max(a, b)] };
    if (mod(a - b, 12) === 6) return { key: 'chong', score: 7, hanja: BRANCHES[Math.min(a, b)] + BRANCHES[Math.max(a, b)] };
    var ta = triadOf(a), tb = triadOf(b);
    if (ta && ta === tb) return { key: 'sanhe', score: 15, hanja: triadHanja(ta) };
    var da = directionalOf(a), db = directionalOf(b);
    if (da && da === db) return { key: 'fang', score: 11, hanja: da.map(function (x) { return BRANCHES[x]; }).join('') };
    return { key: 'none', score: 0 };
  }

  // 甲己 乙庚 丙辛 丁壬 戊癸
  function stemCombo(a, b) { return mod(a - b, 10) === 5; }

  /* ── Ten-god synergy between two charts ────────────────────────────── */

  // Every line is written for someone who has never read a saju chart, and
  // stays gender-neutral because the matched idol can be anyone.
  var SYNERGY = {
    'siksang|inseong': { w: 13, ko: '넘치는 표현에 상대가 뼈대를 잡아 주는 사이', en: 'their steadiness gives your expression a frame' },
    'gwansung|siksang': { w: 11, ko: '규칙을 지키는 당신 곁에서 상대가 숨을 틔워 주는 사이', en: 'their ease lets your rules breathe' },
    'jaesung|bigyeop': { w: 9, ko: '현실을 챙기는 당신의 판을 상대가 넓혀 주는 사이', en: 'they widen the board you keep in order' },
    'inseong|jaesung': { w: 9, ko: '깊게 생각하는 당신에게 상대가 손잡이를 쥐여 주는 사이', en: 'they hand your ideas something to hold' },
    'bigyeop|siksang': { w: 8, ko: '자기 색이 강한 두 사람이 서로의 무대를 넓혀 주는 사이', en: 'two strong colours that widen each other’s stage' },
    'gwansung|bigyeop': { w: 7, ko: '질서를 세우는 당신을 상대가 밀어붙이는 힘으로 받쳐 주는 사이', en: 'their push holds up the order you build' },
    'gwansung|inseong': { w: 7, ko: '해야 할 일을 아는 당신에게 상대가 이유를 붙여 주는 사이', en: 'they give your discipline a reason' },
    'jaesung|siksang': { w: 7, ko: '만드는 당신과 알리는 상대가 만나면 판이 커지는 사이', en: 'you make it, they move it' }
  };
  function synergyPair(a, b) {
    if (a === b) return { w: 6, ko: '같은 결이라 설명 없이 통하는 사이', en: 'the same grain, no explaining needed', same: true };
    return SYNERGY[a + '|' + b] || SYNERGY[b + '|' + a] || { w: 4, ko: '서로 다른 결이 맞물리는 사이', en: 'two different grains that interlock' };
  }

  /* ── Stable hash, only used to break exact ties ─────────────────────── */

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0);
  }
  function chartKey(u) {
    return [u.chart.dayIndex, u.chart.pillars.month.branch,
      (u.chart.input && u.chart.input.timeKnown) ? u.chart.pillars.hour.branch : 'x'].join('_');
  }

  /* ── Part 1: the debut group and position ──────────────────────────── */

  // Tag names read like plain compliments, not chart vocabulary.
  var AXIS_TAG = {
    siksang: { ko: '#무대에서빛나는', en: '#StagePresence' },
    gwansung: { ko: '#판을세우는', en: '#FrameSetter' },
    jaesung: { ko: '#만들어내는', en: '#Maker' },
    inseong: { ko: '#이야기를쌓는', en: '#Storyteller' },
    bigyeop: { ko: '#자기색뚜렷한', en: '#OwnColour' }
  };

  function debutFits(u, g) {
    var score = 0, tags = [];
    if (g.element === u.needed) { score += 22; tags.push({ key: 'needed', w: 22, ko: '#딱맞는기운', en: '#JustRight' }); }
    if (g.element === u.dominantElement) { score += 10; tags.push({ key: 'dominant', w: 10, ko: '#타고난결', en: '#CoreVibe' }); }
    var tempMatch = (u.temp.key === 'warm' && g.temp === 'warm') ||
      (u.temp.key === 'cool' && g.temp === 'cool') ||
      ((u.temp.key === 'bloom' || u.temp.key === 'soften') && g.temp === 'warm');
    if (tempMatch) { score += 10; tags.push({ key: 'temp', w: 10, ko: '#계절이맞는', en: '#SeasonFit' }); }
    var axisRank = AXIS_OF[u.dominant].indexOf(g.axis);
    if (axisRank === 0) { score += 16; tags.push({ key: 'axis', w: 16, ko: AXIS_TAG[u.dominant].ko, en: AXIS_TAG[u.dominant].en }); }
    else if (axisRank > 0) { score += 9; tags.push({ key: 'axis', w: 9, ko: AXIS_TAG[u.dominant].ko, en: AXIS_TAG[u.dominant].en }); }
    if (BRANCH_ELEMENT[u.dayBranch] === g.element) { score += 5; tags.push({ key: 'daybranch', w: 5, ko: '#결이같은', en: '#SameGrain' }); }
    if (u.strength === 'strong') { score += g.intensity * 2; tags.push({ key: 'strength', w: 3, ko: '#기운넘치는', en: '#HighEnergy' }); }
    else if (u.strength === 'delicate') { score += (3 - g.intensity) * 2; tags.push({ key: 'strength', w: 3, ko: '#여린결', en: '#LightTouch' }); }
    else { score += 4; tags.push({ key: 'strength', w: 3, ko: '#고른결', en: '#EvenKeel' }); }
    return { score: score, tags: tags };
  }

  // Plain-language debut reason: two sentences, no chart vocabulary. The first
  // says what kind of energy leads in this chart and how strongly it runs; the
  // second names the group, its concept and the seat inside it.
  function debutReason(u, g, lang) {
    var isKo = lang === 'ko';
    var el = isKo ? ELEMENT_KO[u.needed] : ELEMENT_EN[u.needed];
    var gEl = isKo ? ELEMENT_KO[g.element] : ELEMENT_EN[g.element];
    var groupName = isKo ? g.ko : g.en;
    var concept = pick(g.concept, lang);
    var pos = pick(g.positions[u.dominant], lang);

    var first, second;
    if (isKo) {
      var leadKo = {
        siksang: '표현하는 힘이 사주의 중심이고',
        gwansung: '질서를 세우는 힘이 사주의 중심이고',
        jaesung: '현실 감각이 사주의 중심이고',
        inseong: '생각의 깊이가 사주의 중심이고',
        bigyeop: '자기 색이 또렷한 것이 사주의 중심이고'
      }[u.dominant];
      var moodKo = u.strength === 'strong' ? '기운은 넘치는 편이라'
        : (u.strength === 'delicate' ? '기운은 가벼운 편이라' : '기운은 고른 편이라');
      var tailKo = {
        siksang: '사람들 앞에서 말하고 움직일 때 가장 살아납니다.',
        gwansung: '판을 짜고 사람을 이끌 때 가장 단단해집니다.',
        jaesung: '무대를 콘텐츠와 숫자로 바꾸는 쪽에서 힘을 냅니다.',
        inseong: '말보다 분위기로 사람을 붙드는 쪽에서 빛납니다.',
        bigyeop: '여럿 속에서도 자기 목소리를 잃지 않습니다.'
      }[u.dominant];
      first = leadKo + ' ' + moodKo + ', ' + tailKo;
      var fillKo = g.element === u.needed ? '필요한 ' + el + ' 기운까지 채워 주는 ' : '';
      second = fillKo + groupName + '의 ' + josaKo(concept, '이', '가') +
        ' 당신의 무대이고, 그 안에서 포지션은 ' + pos + '입니다.';
    } else {
      var leadEn = {
        siksang: 'Expression is the centre of your chart',
        gwansung: 'Order is the centre of your chart',
        jaesung: 'Practical sense is the centre of your chart',
        inseong: 'Reflection is the centre of your chart',
        bigyeop: 'Your own colour is the centre of your chart'
      }[u.dominant];
      var moodEn = u.strength === 'strong' ? 'with energy to spare'
        : (u.strength === 'delicate' ? 'on the lighter side' : '');
      var tailEn = {
        siksang: 'so you come alive with an audience in front of you.',
        gwansung: 'so you are steadiest when you set the frame and lead.',
        jaesung: 'so you shine when a stage turns into content and numbers.',
        inseong: 'so you hold people with atmosphere before words.',
        bigyeop: 'so you keep your own voice in a crowd.'
      }[u.dominant];
      first = leadEn + ', ' + (moodEn ? moodEn + ', ' : '') + tailEn;
      var fillEn = g.element === u.needed ? 'The ' + gEl + '-leaning ' : 'The ';
      second = fillEn + g.en + ' stage — ' + concept + ' — is where you belong, and your position is ' + pos + '.';
    }
    return first + ' ' + second;
  }

  /**
   * debut(chart, lang) -> { key, group, concept, position, element, elementName,
   *                          reason, tags, score }
   */
  function debut(chart, lang) {
    lang = lang === 'ko' ? 'ko' : 'en';
    var u = userFacts(chart);
    var key = chartKey(u);
    var best = null;
    GROUPS.forEach(function (g) {
      var fit = debutFits(u, g);
      var cand = { group: g, score: fit.score, tags: fit.tags, tie: hash(key + '|' + g.key) };
      if (!best || cand.score > best.score || (cand.score === best.score && cand.tie < best.tie)) best = cand;
    });
    var g = best.group;
    var tags = best.tags.slice().sort(function (a, b) { return b.w - a.w; }).slice(0, 3)
      .map(function (t) { return t[lang]; });
    return {
      key: g.key,
      group: g[lang],
      groupEn: g.en,
      concept: pick(g.concept, lang),
      position: pick(g.positions[u.dominant], lang),
      element: g.element,
      elementName: lang === 'ko' ? ELEMENT_KO[g.element] : ELEMENT_EN[g.element],
      elementHex: ELEMENT_HEX[g.element],
      reason: debutReason(u, g, lang),
      tags: tags,
      score: best.score
    };
  }

  /* ── Part 2: the member with the best chemistry ────────────────────── */

  function memberFits(u, i) {
    var f = idolFacts(i);
    var score = 0, factors = [];

    function add(key, w, ko, en) { score += w; factors.push({ key: key, w: w, ko: ko, en: en }); }

    // 1. The element the chart needs. Said in everyday words: a chart that runs
    // strong needs somewhere to let it out, a light one needs something steady
    // to lean on, a balanced one simply feels a gap.
    if (f.dm === u.needed) {
      var elKo = ELEMENT_KO[u.needed], elEn = ELEMENT_EN[u.needed];
      if (u.neededReason === 'drain') {
        add('needed', 24,
          '당신은 기운이 넘치는 편이라 밖으로 시원하게 풀어낼 ' + elKo + ' 기운이 필요한데, ' + i.ko + ' 님은 딱 그 기운을 타고났습니다.',
          'Your chart runs strong and needs room to let it out in ' + elEn + '; theirs is exactly that.');
      } else if (u.neededReason === 'support') {
        add('needed', 24,
          '당신은 기운이 가벼운 편이라 단단히 잡아 줄 ' + elKo + ' 기운이 필요한데, ' + i.ko + ' 님은 그 기운을 듬뿍 타고났습니다.',
          'Your chart stands light and needs something steady in ' + elEn + '; theirs is full of it.');
      } else {
        add('needed', 24,
          '당신의 사주에는 ' + elKo + ' 기운이 모자란데, ' + i.ko + ' 님은 그 기운을 타고났습니다.',
          'Your chart is short of ' + elEn + ', and theirs carries plenty.');
      }
    } else if (f.dominant === u.needed) {
      add('fills', 13,
        i.ko + ' 님의 사주에는 ' + ELEMENT_KO[u.needed] + ' 기운이 가장 두터워서, 당신에게 필요한 그 기운을 나눠 줍니다.',
        'Their chart is fullest of ' + ELEMENT_EN[u.needed] + ' — the element yours keeps asking for.');
    }

    // 2. The two core energies pull toward each other.
    if (stemCombo(u.dayStem, f.dayStem)) {
      add('stem', 26,
        '두 사람의 타고난 중심 기운이 서로를 끌어당기는 짝이라, 처음 만나도 말이 통하고 리듬이 맞습니다.',
        'Your core energies pull toward each other — the kind of pair that clicks from the first hello.');
    }

    // 3. The birth day of each chart.
    var br = branchRel(u.dayBranch, f.dayBranch);
    if (br.key === 'liuhe') {
      add('liuhe', 20,
        '태어난 날의 자리가 서로를 정확히 채워 주는 짝이라, 말하지 않아도 마음이 통합니다.',
        'Your birth days are a complementary pair — you get each other without saying much.');
    } else if (br.key === 'sanhe') {
      add('sanhe', 15,
        '태어난 날의 자리가 같은 방향으로 흘러서, 함께 있으면 호흡이 저절로 맞습니다.',
        'Your birth days flow in the same direction, so your rhythm syncs on its own.');
    } else if (br.key === 'fang') {
      add('fang', 11,
        '태어난 날의 자리가 같은 계절에 놓여 있어서, 계절감과 리듬이 닮았습니다.',
        'Your birth days sit in the same season — the same tempo and mood.');
    } else if (br.key === 'same') {
      add('same', 9,
        '태어난 날의 동물이 같은 ' + josaKo(ANIMALS_KO[u.dayBranch], '이라', '라') + '서, 같은 시계를 쓰는 사람처럼 편합니다.',
        'You share the same birth-day animal, the ' + ANIMALS_EN[u.dayBranch] + ' — same clock, same instincts.');
    } else if (br.key === 'chong') {
      add('chong', 7,
        '태어난 날의 자리가 서로 반대편에 놓여 부딪히기도 하지만, 그만큼 서로를 앞으로 밀어 줍니다.',
        'Your birth days face opposite ways — a bit of friction that keeps you both moving.');
    }

    // 4. Season and temperature.
    if ((u.temp.key === 'warm' && f.season === 1) || (u.temp.key === 'cool' && f.season === 3)) {
      add('season', 12,
        (u.temp.key === 'warm' ? '당신은 겨울에 태어나 온기가 필요한 사주인데, ' : '당신은 여름에 태어나 서늘함이 필요한 사주인데, ') +
          i.ko + ' 님은 ' + SEASON_KO[f.season] + '에 태어나 그 온도를 그대로 건넵니다.',
        (u.temp.key === 'warm' ? 'You were born in winter and need warmth, and ' : 'You were born in summer and need something cool, and ') +
          'they were born in ' + SEASON_EN[f.season] + ' — they hand you exactly that.');
    } else if (f.dominant === u.temp.element) {
      add('temp', 6,
        i.ko + ' 님의 사주에는 ' + ELEMENT_KO[f.dominant] + ' 기운이 두터워서, 당신에게 모자란 온도를 채워 줍니다.',
        'Their chart leans ' + ELEMENT_EN[f.dominant] + ', the temperature yours is missing.');
    }

    // 5. What each person leans on day to day.
    var syn = synergyPair(u.dominant, f.dominantGod);
    add('tengods', syn.w,
      '당신은 ' + josaKo(GROUP_KO[u.dominant], '이', '가') + ' 강하고 상대는 ' + josaKo(GROUP_KO[f.dominantGod], '이', '가') + ' 강해서, ' + syn.ko + '입니다.',
      'You lean ' + GROUP_EN[u.dominant] + ', they lean ' + GROUP_EN[f.dominantGod] + ' — ' + syn.en + '.');

    // 6. Strength complement.
    if ((u.strength === 'strong' && f.strength === 'delicate') || (u.strength === 'delicate' && f.strength === 'strong')) {
      add('balance', 6,
        '당신의 기운은 ' + (u.strength === 'strong' ? '넘치는' : '가벼운') + ' 편이고 상대는 ' +
          (f.strength === 'strong' ? '넘치는' : '가벼운') + ' 편이라, 만나면 서로의 온도를 맞춥니다.',
        'One chart runs high and the other runs light — together you level out.');
    }

    // 7. Element generation between the two charts.
    var rel = mod(f.dm - u.dm, 5);
    if (rel === 4) {
      add('supports', 8,
        '상대의 ' + ELEMENT_KO[f.dm] + ' 기운이 당신의 ' + ELEMENT_KO[u.dm] + ' 기운을 키워 줘서, 함께 있으면 기분이 좋아집니다.',
        'Their ' + ELEMENT_EN[f.dm] + ' feeds your ' + ELEMENT_EN[u.dm] + ' — being together just feels good.');
    } else if (rel === 1) {
      add('output', 6,
        '당신의 ' + ELEMENT_KO[u.dm] + ' 기운이 상대의 ' + ELEMENT_KO[f.dm] + ' 기운을 북돋워 주는 사이입니다.',
        'Your ' + ELEMENT_EN[u.dm] + ' lifts their ' + ELEMENT_EN[f.dm] + '.');
    }

    return { score: score, factors: factors };
  }

  // Plain tag names: what the match feels like, not which chart rule fired.
  var TAG_LABEL = {
    needed: { ko: '#부족한기운채움', en: '#ElementBoost' },
    fills: { ko: '#기운나눔', en: '#SharesEnergy' },
    stem: { ko: '#찰떡호흡', en: '#InstantClick' },
    liuhe: { ko: '#말없이통함', en: '#Wordless' },
    sanhe: { ko: '#같은물줄기', en: '#SameCurrent' },
    fang: { ko: '#같은계절', en: '#SameSeason' },
    same: { ko: '#같은동물', en: '#SameAnimal' },
    chong: { ko: '#부딪힘케미', en: '#Spark' },
    season: { ko: '#온도맞춤', en: '#TemperatureFit' },
    temp: { ko: '#기운온도', en: '#Warmth' },
    tengods: { ko: '#에너지밸런스', en: '#EnergyBalance' },
    balance: { ko: '#힘의균형', en: '#StrengthFit' },
    supports: { ko: '#서로키움', en: '#GrowTogether' },
    output: { ko: '#표현케미', en: '#ExpressionVibe' }
  };

  function memberOf(i, lang, factors, score) {
    var g = labelOf(i.group, lang);
    var name = lang === 'ko' ? i.ko + ' (' + i.en + ')' : i.en;
    var tags = factors.slice().sort(function (a, b) { return b.w - a.w; }).slice(0, 3)
      .map(function (f) { return TAG_LABEL[f.key][lang]; });
    var top = factors.slice().sort(function (a, b) { return b.w - a.w; }).slice(0, 2);
    return {
      id: i.id,
      name: name,
      nameKo: i.ko,
      nameEn: i.en,
      group: g,
      groupEn: labelOf(i.group, 'en'),
      day: STEMS_KO[idolChart(i).pillars.day.stem] + BRANCHES_KO[idolChart(i).pillars.day.branch],
      element: idolFacts(i).dm,
      elementName: lang === 'ko' ? ELEMENT_KO[idolFacts(i).dm] : ELEMENT_EN[idolFacts(i).dm],
      elementHex: ELEMENT_HEX[idolFacts(i).dm],
      dayHanja: idolChart(i).pillars.day.hanja,
      reason: top.map(function (f) { return f[lang]; }).join(' '),
      tags: tags,
      score: score
    };
  }

  /**
   * member(chart, lang, opts) -> { id, name, group, day, reason, tags, alternates }
   * The alternates are the next two named idols, kept short for the card.
   *
   * opts.gender is the reader's own gender: 'female' matches with male idols,
   * 'male' with female idols, and 'unspecified' (the default) with everyone.
   * The filter is only on the member pool — the debut group of Part 1 stays the
   * same whatever the reader answers.
   */
  function member(chart, lang, opts) {
    lang = lang === 'ko' ? 'ko' : 'en';
    opts = opts || {};
    var u = userFacts(chart);
    var key = chartKey(u);
    var pool = poolFor(opts.gender);
    var ranked = pool.map(function (i) {
      var fit = memberFits(u, i);
      return { idol: i, score: fit.score, factors: fit.factors, tie: hash(key + '|' + i.id) };
    });
    ranked.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.tie - b.tie;
    });
    var top = memberOf(ranked[0].idol, lang, ranked[0].factors, ranked[0].score);
    top.alternates = ranked.slice(1, 3).map(function (r) {
      return { name: lang === 'ko' ? r.idol.ko : r.idol.en, group: labelOf(r.idol.group, lang), score: r.score };
    });
    top.gender = opts.gender || 'unspecified';
    return top;
  }

  /* ── Both parts together ───────────────────────────────────────────── */

  // The pool a reader can be matched with. A female reader is matched with
  // male idols, a male reader with female idols, and an unspecified reader
  // (or one who skipped the question) with everyone.
  function poolFor(gender) {
    if (gender === 'female') return IDOLS.filter(function (i) { return i.gender === 'm'; });
    if (gender === 'male') return IDOLS.filter(function (i) { return i.gender === 'f'; });
    return IDOLS.slice();
  }

  function match(chart, lang, opts) {
    // match(chart, { gender: 'female' }) is accepted as well as the
    // match(chart, 'ko', { gender: 'female' }) the app uses.
    if (lang && typeof lang === 'object') { opts = lang; lang = opts.lang; }
    lang = lang === 'ko' ? 'ko' : 'en';
    opts = opts || {};
    if (!chart) return null;
    return {
      lang: lang,
      gender: opts.gender || 'unspecified',
      debut: debut(chart, lang),
      member: member(chart, lang, opts),
      note: lang === 'ko'
        ? '아이돌 사주는 공개된 생년월일로 계산했고, 출생시간은 쓰지 않았습니다. 사주 별명 놀이용이에요.'
        : 'Idol charts use the birthdays they have made public, never a guessed birth time. It is a saju nickname game.'
    };
  }

  return {
    bind: bind,
    match: match,
    debut: debut,
    member: member,
    poolFor: poolFor,
    needed: needed,
    userFacts: userFacts,
    idolChart: idolChart,
    idolFacts: idolFacts,
    tenGodShares: tenGodShares,
    branchRel: branchRel,
    stemCombo: stemCombo,
    GROUPS: GROUPS,
    IDOLS: IDOLS,
    TAG_LABEL: TAG_LABEL,
    ELEMENT_EN: ELEMENT_EN,
    ELEMENT_KO: ELEMENT_KO,
    ELEMENT_HEX: ELEMENT_HEX
  };
});
