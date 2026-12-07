/*!
 * compat.js — compatibility (궁합) calculation engine for two Four Pillars charts.
 *
 * Pure functions, no dependencies. Reads only what Saju.computeChart() already
 * produced (day master, four branches, element profile), so it can run in the
 * browser and in Node tests alike. It never sees or keeps a birth date.
 *
 * Classical rules implemented
 *  - Ten Gods both ways between the two Day Masters (how each reads the other).
 *  - Heavenly-stem 合 (甲己, 乙庚, 丙辛, 丁壬, 戊癸) and 沖 (甲庚, 乙辛, 丙壬, 丁癸).
 *  - Earthly-branch 六合, 半合 (half of a 三合), 六衝, 刑, 破, 害, identical branch.
 *  - Five-element complement: which element one chart lacks and the other supplies.
 *  - A transparent score built only from those signals, so every number can be
 *    traced back to a rule the reader can see.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Compat = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  var STEM_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];

  var GODS = {
    bigyeon: { en: 'Companion', ko: '비견', hanja: '比肩' },
    geobjae: { en: 'Rival', ko: '겁재', hanja: '劫財' },
    sikshen: { en: 'Eating God', ko: '식신', hanja: '食神' },
    sanggwan: { en: 'Hurting Officer', ko: '상관', hanja: '傷官' },
    pyeonjae: { en: 'Indirect Wealth', ko: '편재', hanja: '偏財' },
    jeongjae: { en: 'Direct Wealth', ko: '정재', hanja: '正財' },
    chilsha: { en: 'Seven Killings', ko: '칠살', hanja: '七殺' },
    jeonggwan: { en: 'Direct Officer', ko: '정관', hanja: '正官' },
    pyeonin: { en: 'Indirect Resource', ko: '편인', hanja: '偏印' },
    jeongin: { en: 'Direct Resource', ko: '정인', hanja: '正印' }
  };
  var GOD_LIST = Object.keys(GODS);

  /* ── Tables ───────────────────────────────────────────────────────────── */

  // 甲己 乙庚 丙辛 丁壬 戊癸 — and the element the pair produces.
  var STEM_COMBINE_EL = { '0-5': 2, '1-6': 3, '2-7': 4, '3-8': 0, '4-9': 1 };
  // 甲庚 乙辛 丙壬 丁癸 (戊己 have no stem clash).
  var STEM_CLASH = [[0, 6], [1, 7], [2, 8], [3, 9]];

  // 子丑 寅亥 卯戌 辰酉 巳申 午未
  var BRANCH_COMBINE = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  // 子午 丑未 寅申 卯酉 辰戌 巳亥
  var BRANCH_CLASH = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
  // 申子辰 亥卯未 寅午戌 巳酉丑 — the pair of a triple is a half-combination.
  var TRIADS = [
    { members: [8, 0, 4], element: 4, name: 'Water' },
    { members: [11, 3, 7], element: 0, name: 'Wood' },
    { members: [2, 6, 10], element: 1, name: 'Fire' },
    { members: [5, 9, 1], element: 3, name: 'Metal' }
  ];
  var TRIAD_MID = [0, 3, 6, 9]; // 子 卯 午 酉 — the branch that anchors a half
  // 寅巳 巳申 寅申 · 丑戌 戌未 丑未 · 子卯
  var PUNISH = [[2, 5], [5, 8], [2, 8], [1, 10], [10, 7], [1, 7], [0, 3]];
  var SELF_PUNISH = [4, 6, 9, 11]; // 辰 午 酉 亥
  // 子酉 卯午 巳申 寅亥 丑辰 未戌
  var BREAK = [[0, 9], [3, 6], [5, 8], [2, 11], [1, 4], [7, 10]];
  // 子未 丑午 寅巳 卯辰 申亥 酉戌
  var HARM = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];

  var REL = {
    combine: { type: 'combine', en: 'six-combination', ko: '육합', delta: 14, priority: 0 },
    half: { type: 'half', en: 'half-combination', ko: '반합', delta: 8, priority: 5 },
    clash: { type: 'clash', en: 'clash', ko: '충', delta: -12, priority: 1 },
    punish: { type: 'punish', en: 'punishment', ko: '형', delta: -7, priority: 2 },
    break: { type: 'break', en: 'break', ko: '파', delta: -5, priority: 3 },
    harm: { type: 'harm', en: 'harm', ko: '해', delta: -4, priority: 4 },
    same: { type: 'same', en: 'same branch', ko: '동일', delta: 5, priority: 6 }
  };

  function hasPair(list, a, b) {
    for (var i = 0; i < list.length; i++) {
      if ((list[i][0] === a && list[i][1] === b) || (list[i][0] === b && list[i][1] === a)) return true;
    }
    return false;
  }

  /* ── Ten Gods ─────────────────────────────────────────────────────────── */

  // Ten god of `other` as seen from the day master `day`.
  function tenGod(day, other) {
    var d = STEM_EL[day], o = STEM_EL[other];
    var same = (day % 2) === (other % 2);
    var rel = ((o - d) % 5 + 5) % 5;
    var key;
    if (rel === 0) key = same ? 'bigyeon' : 'geobjae';
    else if (rel === 1) key = same ? 'sikshen' : 'sanggwan';
    else if (rel === 2) key = same ? 'pyeonjae' : 'jeongjae';
    else if (rel === 3) key = same ? 'chilsha' : 'jeonggwan';
    else key = same ? 'pyeonin' : 'jeongin';
    return { key: key, en: GODS[key].en, ko: GODS[key].ko, hanja: GODS[key].hanja };
  }

  /* ── Relations ────────────────────────────────────────────────────────── */

  function stemRelation(a, b) {
    var key = Math.min(a, b) + '-' + Math.max(a, b);
    if (STEM_COMBINE_EL[key] !== undefined) {
      var el = STEM_COMBINE_EL[key];
      return {
        type: 'combine', en: 'combine', ko: '천간합',
        hanja: STEMS[a] + STEMS[b], element: el, elementName: ELEMENTS[el],
        delta: 12,
        label: STEMS[a] + '–' + STEMS[b] + ' combine into ' + ELEMENTS[el]
      };
    }
    if (hasPair(STEM_CLASH, a, b)) {
      return {
        type: 'clash', en: 'clash', ko: '천간충',
        hanja: STEMS[a] + STEMS[b], element: null,
        delta: -9,
        label: STEMS[a] + '–' + STEMS[b] + ' clash'
      };
    }
    if (a === b) {
      return { type: 'same', en: 'same stem', ko: '동일', hanja: STEMS[a] + STEMS[b], delta: 3, label: 'Both Day Masters are ' + STEMS[a] };
    }
    return { type: 'none', en: 'no aspect', ko: '', hanja: STEMS[a] + STEMS[b], delta: 0, label: 'No stem combination or clash' };
  }

  // All branch interactions between one branch of each chart.
  function branchRelations(a, b) {
    var out = [];
    var pair = BRANCHES[a] + BRANCHES[b];

    if (hasPair(BRANCH_COMBINE, a, b)) {
      var ce = { 0: 2, 1: 2, 2: 0, 11: 0, 3: 1, 10: 1, 4: 3, 9: 3, 5: 4, 8: 4, 6: 2, 7: 2 };
      var combEl = ce[a];
      out.push({ type: 'combine', en: 'six-combination', ko: '육합', hanja: pair,
        element: combEl, elementName: ELEMENTS[combEl], delta: REL.combine.delta, priority: 0,
        label: pair + ' six-combination into ' + ELEMENTS[combEl] });
    }
    if (hasPair(BRANCH_CLASH, a, b)) {
      out.push({ type: 'clash', en: 'clash', ko: '충', hanja: pair,
        delta: REL.clash.delta, priority: 1, label: pair + ' clash' });
    }
    if (hasPair(PUNISH, a, b)) {
      out.push({ type: 'punish', en: 'punishment', ko: '형', hanja: pair,
        delta: REL.punish.delta, priority: 2, label: pair + ' punishment' });
    }
    if (hasPair(BREAK, a, b)) {
      out.push({ type: 'break', en: 'break', ko: '파', hanja: pair,
        delta: REL.break.delta, priority: 3, label: pair + ' break' });
    }
    if (hasPair(HARM, a, b)) {
      out.push({ type: 'harm', en: 'harm', ko: '해', hanja: pair,
        delta: REL.harm.delta, priority: 4, label: pair + ' harm' });
    }
    for (var i = 0; i < TRIADS.length; i++) {
      var t = TRIADS[i];
      if (t.members.indexOf(a) >= 0 && t.members.indexOf(b) >= 0 && a !== b) {
        var anchored = TRIAD_MID.indexOf(a) >= 0 || TRIAD_MID.indexOf(b) >= 0;
        out.push({
          type: 'half', en: 'half-combination', ko: '반합', hanja: pair,
          element: t.element, elementName: t.name, delta: REL.half.delta, priority: 5,
          anchored: anchored,
          label: pair + ' half-combination into ' + t.name + (anchored ? '' : ' (latent)')
        });
      }
    }
    if (a === b) {
      out.push({
        type: 'same', en: 'same branch', ko: '동일', hanja: pair,
        delta: REL.same.delta, priority: 6,
        selfPunish: SELF_PUNISH.indexOf(a) >= 0,
        label: 'Both sit on ' + BRANCHES[a]
      });
    }

    out.sort(function (x, y) { return x.priority - y.priority; });
    return out;
  }

  function primary(rels) {
    if (!rels.length) return null;
    return rels[0];
  }

  function location(label, a, b) {
    var rels = branchRelations(a, b);
    return {
      label: label, hanja: BRANCHES[a] + BRANCHES[b],
      relations: rels, primary: primary(rels),
      delta: rels.reduce(function (sum, r) { return sum + r.delta; }, 0)
    };
  }

  /* ── Five elements between the two charts ─────────────────────────────── */

  function elementBridge(chartA, chartB) {
    var pa = chartA.elements.percent, pb = chartB.elements.percent;
    function deficits(p) {
      var out = [];
      for (var i = 0; i < 5; i++) if (p[i] < 13) out.push(i);
      out.sort(function (x, y) { return p[x] - p[y]; });
      return out.slice(0, 2);
    }
    var lackA = deficits(pa), lackB = deficits(pb);
    var fillsForA = lackA.filter(function (i) { return pb[i] >= 21; });
    var fillsForB = lackB.filter(function (i) { return pa[i] >= 21; });

    var topA = 0, topB = 0;
    for (var j = 1; j < 5; j++) {
      if (pa[j] > pa[topA]) topA = j;
      if (pb[j] > pb[topB]) topB = j;
    }
    var sharedExcess = (topA === topB && pa[topA] >= 25 && pb[topB] >= 25) ? [topA] : [];

    var ea = chartA.dayMaster.element, eb = chartB.dayMaster.element;
    var dmType;
    if (ea === eb) dmType = 'same';
    else if (eb === (ea + 1) % 5) dmType = 'gives';
    else if (eb === (ea + 4) % 5) dmType = 'receives';
    else if (eb === (ea + 2) % 5) dmType = 'controls';
    else dmType = 'controlled';

    return {
      aPercent: pa, bPercent: pb, aCounts: chartA.elements.counts, bCounts: chartB.elements.counts,
      aLack: lackA, bLack: lackB,
      fillsForA: fillsForA, fillsForB: fillsForB,
      sharedExcess: sharedExcess,
      dmRelation: {
        type: dmType,
        a: ea, b: eb,
        aName: ELEMENTS[ea], bName: ELEMENTS[eb],
        text: dmText(dmType, ELEMENTS[ea], ELEMENTS[eb])
      }
    };
  }

  function dmText(type, aName, bName) {
    if (type === 'same') return 'You are both ' + aName + ': the same element in two different bodies.';
    if (type === 'gives') return 'Your ' + aName + ' feeds their ' + bName + '.';
    if (type === 'receives') return 'Their ' + bName + ' feeds your ' + aName + '.';
    if (type === 'controls') return 'Your ' + aName + ' controls their ' + bName + '.';
    return 'Their ' + bName + ' controls your ' + aName + '.';
  }

  /* ── Score ────────────────────────────────────────────────────────────── */

  var BANDS = [
    { min: 86, key: 'rare', label: 'Rare chemistry', note: 'Two charts that fit without being identical.' },
    { min: 72, key: 'strong', label: 'Strong pull', note: 'A clear current — it carries you when you row.' },
    { min: 58, key: 'warm', label: 'Real warmth, real work', note: 'Comfortable, with a few places that need care.' },
    { min: 44, key: 'mixed', label: 'Opposites in motion', note: 'Different instincts; the difference is the point.' },
    { min: 0, key: 'hard', label: 'Hard-won, not impossible', note: 'Nothing is easy here, and nothing is decided.' }
  ];

  function score(facts) {
    var s = 50;
    var signals = [];
    function add(label, delta, code) {
      if (!delta) return;
      s += delta;
      signals.push({ code: code, label: label, delta: Math.round(delta * 10) / 10 });
    }

    var dmDelta = { same: 5, gives: 9, receives: 9, controls: -3, controlled: -3 }[facts.elements.dmRelation.type];
    add(facts.elements.dmRelation.text.replace(/\.$/, ''), dmDelta, 'dm');
    if (facts.a.polarity !== facts.b.polarity) add('Yin and Yang Day Masters', 3, 'polarity');

    if (facts.stem.type === 'combine') add(facts.stem.label, facts.stem.delta, 'stem');
    else if (facts.stem.type === 'clash') add(facts.stem.label, facts.stem.delta, 'stem');
    else if (facts.stem.type === 'same') add(facts.stem.label, facts.stem.delta, 'stem');

    [['day', 1], ['month', 0.2], ['year', 0.35]].forEach(function (l) {
      var loc = facts[l[0]];
      loc.relations.forEach(function (r) {
        var delta = r.delta * l[1];
        // A latent half-combination (no 旺支) is weaker than an anchored one.
        if (r.type === 'half' && !r.anchored) delta *= 0.6;
        add(loc.label + ': ' + r.label, delta, l[0]);
      });
    });

    var fills = facts.elements.fillsForA.length + facts.elements.fillsForB.length;
    if (fills) add(fills + ' element' + (fills > 1 ? 's' : '') + ' one supplies the other', Math.min(fills * 3, 6), 'fills');
    if (facts.elements.sharedExcess.length) add('Shared excess of ' + ELEMENTS[facts.elements.sharedExcess[0]], -2, 'excess');

    s = Math.max(5, Math.min(98, Math.round(s)));
    var band = BANDS.find(function (b) { return s >= b.min; });
    signals.sort(function (x, y) { return Math.abs(y.delta) - Math.abs(x.delta); });
    return { total: s, band: band.key, bandLabel: band.label, bandNote: band.note, signals: signals };
  }

  /* ── Chart digest ─────────────────────────────────────────────────────── */

  function digest(chart) {
    var dm = chart.dayMaster;
    return {
      stem: dm.stem,
      stemHanja: STEMS[dm.stem],
      branch: chart.pillars.day.branch,
      branchHanja: BRANCHES[chart.pillars.day.branch],
      yearBranch: chart.pillars.year.branch,
      monthBranch: chart.pillars.month.branch,
      element: dm.element,
      elementName: ELEMENTS[dm.element],
      polarity: dm.yinYang,
      strength: dm.strength,
      hanja: dm.hanja
    };
  }

  /* ── Main ─────────────────────────────────────────────────────────────── */

  function compute(chartA, chartB) {
    if (!chartA || !chartB) throw new Error('Compat.compute needs two computed charts');
    var a = digest(chartA), b = digest(chartB);

    var facts = {
      a: a,
      b: b,
      tenGod: {
        // What their Day Master reads in yours — "how they see you".
        bSeesA: tenGod(b.stem, a.stem),
        // What your Day Master reads in theirs — "how you see them".
        aSeesB: tenGod(a.stem, b.stem)
      },
      stem: stemRelation(a.stem, b.stem),
      day: location('Day palaces', a.branch, b.branch),
      month: location('Month branches', a.monthBranch, b.monthBranch),
      year: location('Year branches', a.yearBranch, b.yearBranch),
      elements: elementBridge(chartA, chartB)
    };
    facts.score = score(facts);
    return facts;
  }

  return {
    ELEMENTS: ELEMENTS,
    STEMS: STEMS,
    BRANCHES: BRANCHES,
    GODS: GODS,
    GOD_LIST: GOD_LIST,
    REL: REL,
    BANDS: BANDS,
    tenGod: tenGod,
    stemRelation: stemRelation,
    branchRelations: branchRelations,
    elementBridge: elementBridge,
    compute: compute
  };
});
