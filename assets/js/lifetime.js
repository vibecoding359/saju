/*!
 * lifetime.js — lifetime love-cycle analysis for one chart.
 *
 * Uses only what Saju.computeChart already calculated, plus Saju.computeDaewoon
 * for the ten-year cycles and Compat.branchRelations for branch interactions.
 * It reads no birth date directly and prints none: everything below is derived
 * from stems, branches and element weights.
 *
 *  - Spouse star: 財星 for a male chart, 官星 for a female chart.
 *  - 桃花 (peach blossom) from the year and day branches.
 *  - Strong love windows: calendar years where the annual pillar, the decade
 *    cycle and the day palace line up on those signals.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./compat.js'));
  else root.Lifetime = factory(root.Compat);
})(typeof self !== 'undefined' ? self : this, function (Compat) {
  'use strict';

  var ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BRANCHES_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var HIDDEN = [
    [8], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 6, 4],
    [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]
  ];
  var STEM_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  var GOD_KO = {
    bigyeon: '비견', geobjae: '겁재', sikshen: '식신', sanggwan: '상관',
    pyeonjae: '편재', jeongjae: '정재', chilsha: '칠살', jeonggwan: '정관',
    pyeonin: '편인', jeongin: '정인'
  };
  var GOD_EN = {
    bigyeon: 'Companion', geobjae: 'Rival', sikshen: 'Eating God', sanggwan: 'Hurting Officer',
    pyeonjae: 'Indirect Wealth', jeongjae: 'Direct Wealth', chilsha: 'Seven Killings', jeonggwan: 'Direct Officer',
    pyeonin: 'Indirect Resource', jeongin: 'Direct Resource'
  };

  function mod(n, m) { return ((n % m) + m) % m; }
  function tenGodKey(dayStem, otherStem) {
    var d = STEM_EL[dayStem], o = STEM_EL[otherStem];
    var same = (dayStem % 2) === (otherStem % 2);
    var rel = mod(o - d, 5);
    if (rel === 0) return same ? 'bigyeon' : 'geobjae';
    if (rel === 1) return same ? 'sikshen' : 'sanggwan';
    if (rel === 2) return same ? 'pyeonjae' : 'jeongjae';
    if (rel === 3) return same ? 'chilsha' : 'jeonggwan';
    return same ? 'pyeonin' : 'jeongin';
  }

  /* ── Spouse star ──────────────────────────────────────────────────────── */

  function spouseStar(chart, gender) {
    var dm = chart.dayMaster.element;
    var male = gender !== 'female';
    var element = male ? (dm + 2) % 5 : (dm + 3) % 5;
    var gods = male ? ['jeongjae', 'pyeonjae'] : ['jeonggwan', 'chilsha'];
    var count = 0;
    var inDayPalace = false;

    ['year', 'month', 'hour'].forEach(function (k) {
      var p = chart.pillars[k];
      if (!p) return;
      if (gods.indexOf(tenGodKey(chart.pillars.day.stem, p.stem)) >= 0) count++;
      if (gods.indexOf(tenGodKey(chart.pillars.day.stem, HIDDEN[p.branch][0])) >= 0) count++;
    });
    var dayHiddenKey = tenGodKey(chart.pillars.day.stem, HIDDEN[chart.pillars.day.branch][0]);
    if (gods.indexOf(dayHiddenKey) >= 0) { count++; inDayPalace = true; }

    return {
      male: male, element: element, elementName: ELEMENTS[element],
      gods: gods, godEn: GOD_EN[gods[0]], godKo: GOD_KO[gods[0]],
      count: count, inDayPalace: inDayPalace,
      labelEn: male ? 'Wealth star' : 'Officer star',
      labelKo: male ? '재성' : '관성'
    };
  }

  /* ── Peach blossom ───────────────────────────────────────────────────── */

  function peach(chart) {
    var branches = ['year', 'month', 'day', 'hour'].map(function (k) {
      return chart.pillars[k] ? chart.pillars[k].branch : null;
    });
    var fromYear = Compat.TEN_GODS ? null : null; // placeholder, computed below
    var pYear = peachOfRaw(chart.pillars.year.branch);
    var pDay = peachOfRaw(chart.pillars.day.branch);
    var count = branches.filter(function (b) { return b !== null && (b === pYear || b === pDay); }).length;
    return {
      branch: pYear, branchHanja: BRANCHES[pYear], branchKo: BRANCHES_KO[pYear],
      dayBranch: pDay, dayBranchHanja: BRANCHES[pDay], dayBranchKo: BRANCHES_KO[pDay],
      present: branches.indexOf(pYear) >= 0 || branches.indexOf(pDay) >= 0,
      count: count
    };
  }

  // 申子辰 → 酉, 寅午戌 → 卯, 巳酉丑 → 午, 亥卯未 → 子
  var PEACH = { 8: 9, 0: 9, 4: 9, 2: 3, 6: 3, 10: 3, 5: 6, 9: 6, 1: 6, 11: 0, 3: 0, 7: 0 };
  function peachOfRaw(branch) { return PEACH[mod(branch, 12)]; }

  /* ── Year pillar of a calendar year ──────────────────────────────────── */

  function yearPillarOf(year) {
    var idx = mod(year - 4, 60);
    return { stem: mod(idx, 10), branch: mod(idx, 12), hanja: STEMS[mod(idx, 10)] + BRANCHES[mod(idx, 12)] };
  }

  function branchHitWith(a, b) {
    var rels = Compat.branchRelations(a, b);
    var types = rels.map(function (r) { return r.type; });
    return {
      combine: types.indexOf('combine') >= 0,
      half: types.indexOf('half') >= 0,
      clash: types.indexOf('clash') >= 0,
      punish: types.indexOf('punish') >= 0,
      harm: types.indexOf('harm') >= 0,
      same: types.indexOf('same') >= 0,
      types: types
    };
  }

  /* ── Love and marriage windows ───────────────────────────────────────── */
  //
  // One pass scores every year from 16 to 62. Two readings come out of it:
  //   waves         — every year with real romance weight (score >= 2), so a
  //                   chart gets its early-20s and ordinary love seasons too,
  //   marriageWaves — the years where the signals pile up (score >= 4), the
  //                   seasons the tradition calls marriage luck.
  // Keeping them apart stops a quiet romance year from reading as a proposal.

  // Group consecutive years (a one-year gap stays inside the same window).
  function groupYears(years, birthYear) {
    var groups = [];
    years.forEach(function (item) {
      var last = groups[groups.length - 1];
      if (last && item.year - last.toYear <= 2) {
        last.toYear = item.year;
        last.years.push(item);
        if (item.score > last.peak.score) last.peak = item;
      } else {
        groups.push({ fromYear: item.year, toYear: item.year, years: [item], peak: item });
      }
    });

    return groups.map(function (g) {
      var codes = {};
      g.years.forEach(function (it) { it.signals.forEach(function (s) { codes[s] = (codes[s] || 0) + 1; }); });
      var ordered = Object.keys(codes).sort(function (a, b) { return codes[b] - codes[a]; });
      return {
        fromYear: g.fromYear, toYear: g.toYear,
        fromAge: g.fromYear - birthYear, toAge: g.toYear - birthYear,
        peakYear: g.peak.year, peakAge: g.peak.age, peakScore: g.peak.score,
        peakPillar: g.peak.pillar.hanja,
        daewoonHanja: g.peak.cycle ? g.peak.cycle.hanja : null,
        daewoonGod: g.peak.cycle ? tenGodKey(g.peak.dayStem, g.peak.cycle.stem) : null,
        signals: ordered
      };
    });
  }

  function waves(chart, gender, spouse, peachInfo, daewoon) {
    var birthYear = chart.input.year;
    var dayStem = chart.pillars.day.stem;
    var dayBranch = chart.pillars.day.branch;
    var years = [];
    var spouseGods = spouse.gods;
    var peachBranches = [peachInfo.branch, peachInfo.dayBranch];

    for (var y = birthYear + 16; y <= birthYear + 62; y++) {
      var age = y - birthYear;
      var yp = yearPillarOf(y);
      var cycle = null;
      for (var i = 0; i < daewoon.cycles.length; i++) {
        if (age >= daewoon.cycles[i].fromAge && age <= daewoon.cycles[i].toAge) { cycle = daewoon.cycles[i]; break; }
      }
      var score = 0;
      var signals = [];

      if (spouseGods.indexOf(tenGodKey(dayStem, yp.stem)) >= 0) { score += 2; signals.push('spouse-se'); }
      if (spouseGods.indexOf(tenGodKey(dayStem, HIDDEN[yp.branch][0])) >= 0) { score += 1; signals.push('spouse-se'); }
      if (peachBranches.indexOf(yp.branch) >= 0) { score += 2; signals.push('peach'); }

      var yHit = branchHitWith(dayBranch, yp.branch);
      if (yHit.combine) { score += 2; signals.push('day-combine'); }
      else if (yHit.half) { score += 1; signals.push('day-half'); }
      if (yHit.clash) { score += 1; signals.push('day-clash'); }

      if (cycle) {
        if (spouseGods.indexOf(tenGodKey(dayStem, cycle.stem)) >= 0) { score += 1; signals.push('daewoon-spouse'); }
        if (peachBranches.indexOf(cycle.branch) >= 0) { score += 1; signals.push('daewoon-peach'); }
        var dHit = branchHitWith(dayBranch, cycle.branch);
        if (dHit.combine) { score += 1; signals.push('daewoon-combine'); }
      }

      if (score >= 2) {
        years.push({ year: y, age: age, score: score, signals: signals, pillar: yp, cycle: cycle,
          dayStem: dayStem });
      }
    }

    return {
      waves: groupYears(years, birthYear),
      marriageWaves: groupYears(years.filter(function (it) { return it.score >= 4; }), birthYear)
    };
  }

  /* ── Ideal partner & cautions ────────────────────────────────────────── */

  function ideal(chart, spouse, peachInfo) {
    var pct = chart.elements.percent;
    var weakest = 0;
    for (var i = 1; i < 5; i++) if (pct[i] < pct[weakest]) weakest = i;
    var dayBranch = chart.pillars.day.branch;
    var compatible = [];
    for (var b = 0; b < 12; b++) {
      if (b === dayBranch) continue;
      var hit = branchHitWith(dayBranch, b);
      if (hit.combine) compatible.push({ branch: b, type: 'combine', hanja: BRANCHES[b], ko: BRANCHES_KO[b] });
      else if (hit.half) compatible.push({ branch: b, type: 'half', hanja: BRANCHES[b], ko: BRANCHES_KO[b] });
    }
    return {
      element: weakest, elementName: ELEMENTS[weakest],
      spouseElement: spouse.element, spouseElementName: spouse.elementName,
      branches: compatible,
      peachBranch: peachInfo.branch, peachHanja: peachInfo.branchHanja, peachKo: peachInfo.branchKo
    };
  }

  function cautions(chart, spouse, peachInfo) {
    var out = [];
    var dm = chart.pillars.day.stem;
    var counts = {};
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = chart.pillars[k];
      if (!p || k === 'day') return;
      var key = tenGodKey(dm, p.stem);
      counts[key] = (counts[key] || 0) + 1;
    });
    if (spouse.count === 0) out.push('spouse-weak');
    if (spouse.count >= 3) out.push('spouse-many');
    if (peachInfo.count >= 2) out.push('peach-many');
    if ((counts.bigyeon || 0) + (counts.geobjae || 0) >= 2) out.push('rivals');
    if (counts.sanggwan >= 1) out.push('sanggwan');
    var yh = branchHitWith(chart.pillars.day.branch, chart.pillars.year.branch);
    if (yh.clash || yh.punish || yh.harm) out.push('family-friction');
    return out;
  }

  /* ── Main ────────────────────────────────────────────────────────────── */

  function compute(chart, opts) {
    opts = opts || {};
    var gender = opts.gender || 'unspecified';
    var spouse = spouseStar(chart, gender);
    var peachInfo = peach(chart);
    var daewoon = computeDaewoon(chart, gender);
    var found = waves(chart, gender, spouse, peachInfo, daewoon);

    return {
      gender: gender,
      spouse: spouse,
      peach: peachInfo,
      daewoon: daewoon,
      waves: found.waves,
      waveCount: found.waves.length,
      firstWave: found.waves[0] || null,
      marriageWaves: found.marriageWaves,
      marriageCount: found.marriageWaves.length,
      firstMarriage: found.marriageWaves[0] || null,
      ideal: ideal(chart, spouse, peachInfo),
      cautions: cautions(chart, spouse, peachInfo)
    };
  }

  // Requires Saju's engine; injected on first use in the browser.
  var SajuRef = null;
  function bindSaju(Saju) { SajuRef = Saju; }
  function computeDaewoon(chart, gender) {
    if (!SajuRef) throw new Error('Lifetime.bindSaju(Saju) must be called before compute');
    return SajuRef.computeDaewoon(chart, { gender: gender });
  }

  return {
    ELEMENTS: ELEMENTS,
    BRANCHES: BRANCHES,
    bindSaju: bindSaju,
    compute: compute,
    spouseStar: spouseStar,
    peach: peach,
    yearPillarOf: yearPillarOf,
    GOD_EN: GOD_EN,
    GOD_KO: GOD_KO
  };
});
