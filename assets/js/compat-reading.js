/*!
 * compat-reading.js — the free layer of the compatibility report.
 *
 * The result page shows how the other person sees you, the element exchange,
 * the chips and the share card — everything a visitor gets before paying.
 * The four paid chapters are built on the server
 * (netlify/functions/lib/compat-reading.js) and arrive only after the access
 * code has been checked there. Nothing in this file states a paid sentence.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./reading.js'), require('./josa.js'));
  else root.CompatReading = factory(root.Reading, root.Josa);
})(typeof self !== 'undefined' ? self : this, function (Reading, Josa) {
  'use strict';

  var josa = Josa.josa;
  var joinKo = Josa.joinKo;

  var ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  var EL_KO = ['목', '화', '토', '금', '수'];

  /* ── How they see you, by ten god (the free hook only) ──────────────── */

  var VIEW = {
    "bigyeon": {
      "hook": "They read you as an equal — same wavelength, no translation required."
    },
    "geobjae": {
      "hook": "They see you as the person who makes them step up — attractive, and slightly unnerving."
    },
    "sikshen": {
      "hook": "They see you as ease — the person who makes an ordinary evening feel like enough."
    },
    "sanggwan": {
      "hook": "They see you as brilliant — and slightly dangerous to their composure."
    },
    "pyeonjae": {
      "hook": "They see you as a catch — worldly, generous, and hard to fully possess."
    },
    "jeongjae": {
      "hook": "They see you as someone to build with — steady, real, and a little too sensible to flirt with."
    },
    "chilsha": {
      "hook": "They see you as intensity — the person who could change the temperature of their life."
    },
    "jeonggwan": {
      "hook": "They see you as someone they want to be better for — respectable, and slightly formal."
    },
    "pyeonin": {
      "hook": "They see you as a mystery — perceptive, unconventional, not fully readable."
    },
    "jeongin": {
      "hook": "They see you as safe — kind, protective, the person who makes the room steadier."
    }
  };

  var KO = {
    view: {
    "bigyeon": {
      "hook": "당신을 동등한 사람으로 봅니다 — 같은 파장, 설명이 필요 없습니다."
    },
    "geobjae": {
      "hook": "당신은 상대를 한 단계 올라서게 만드는 사람 — 매력적이고, 조금 불안합니다."
    },
    "sikshen": {
      "hook": "당신은 여유 그 자체 — 평범한 저녁도 충분하게 만드는 사람입니다."
    },
    "sanggwan": {
      "hook": "당신을 천재적으로 봅니다 — 그리고 자기 평정이 조금 흔들립니다."
    },
    "pyeonjae": {
      "hook": "당신을 놓치기 아까운 사람으로 봅니다 — 세상이 넓고, 후하고, 완전히 소유하기 어렵습니다."
    },
    "jeongjae": {
      "hook": "당신을 함께 무언가를 지을 사람으로 봅니다 — 든든하고, 진짜이고, 조금은 너무 현실적입니다."
    },
    "chilsha": {
      "hook": "당신을 강렬한 사람으로 봅니다 — 삶의 온도를 바꿀 수 있는 사람."
    },
    "jeonggwan": {
      "hook": "당신 앞에서 더 나은 사람이 되고 싶어 합니다 — 존경하고, 조금 격식 있습니다."
    },
    "pyeonin": {
      "hook": "당신을 수수께끼로 봅니다 — 감지가 빠르고, 관습적이지 않고, 다 읽히지 않습니다."
    },
    "jeongin": {
      "hook": "당신을 안전한 사람으로 봅니다 — 친절하고, 보호하고, 방을 안정시키는 사람."
    }
  },
    titles: {
    "twin": {
      "title": "두 개의 폭풍",
      "badge": "일렉트릭"
    },
    "fit": {
      "title": "천생연분",
      "badge": "인연"
    },
    "fit2": {
      "title": "이중 매듭",
      "badge": "희귀"
    },
    "pull": {
      "title": "순간의 끌림",
      "badge": "자석"
    },
    "friction": {
      "title": "자석 같은 마찰",
      "badge": "불꽃"
    },
    "lesson": {
      "title": "반복되는 수업",
      "badge": "업보"
    },
    "brittle": {
      "title": "부서지기 쉬운 불꽃",
      "badge": "여림"
    },
    "tender": {
      "title": "작은 상처, 긴 이야기",
      "badge": "다정"
    },
    "mirror": {
      "title": "거울, 거울",
      "badge": "익숙"
    },
    "grow": {
      "title": "느리게 자라는 사이",
      "badge": "성장"
    },
    "quiet": {
      "title": "조용히 채워지는 사이",
      "badge": "안정"
    },
    "open": {
      "title": "긴 대화",
      "badge": "열림"
    }
  },
  };

  function titleOf(facts, lang) {
    var d = facts.day.primary ? facts.day.primary.type : 'none';
    var st = facts.stem.type;
    var fills = facts.elements.fillsForA.length + facts.elements.fillsForB.length;
    var key, en, ko;
    if (d === 'clash' && st === 'clash') { key = 'twin'; en = { title: 'Twin Storms', badge: 'Electric' }; }
    else if (d === 'combine') {
      if (st === 'combine') { key = 'fit2'; en = { title: 'Double Knot', badge: 'Rare' }; }
      else { key = 'fit'; en = { title: 'The Natural Fit', badge: 'Fated' }; }
    }
    else if (st === 'combine') { key = 'pull'; en = { title: 'The Instant Pull', badge: 'Magnetic' }; }
    else if (d === 'clash') { key = 'friction'; en = { title: 'Magnetic Friction', badge: 'Volatile' }; }
    else if (d === 'punish') { key = 'lesson'; en = { title: 'The Repeating Lesson', badge: 'Karmic' }; }
    else if (d === 'break') { key = 'brittle'; en = { title: 'Brittle Spark', badge: 'Fragile' }; }
    else if (d === 'harm') { key = 'tender'; en = { title: 'Small Cuts, Long Story', badge: 'Tender' }; }
    else if (d === 'same') { key = 'mirror'; en = { title: 'Mirror, Mirror', badge: 'Familiar' }; }
    else if (d === 'half') { key = 'grow'; en = { title: 'The Slow Grow', badge: 'Growing' }; }
    else if (fills >= 2) { key = 'quiet'; en = { title: 'Quietly Complementary', badge: 'Steady' }; }
    else { key = 'open'; en = { title: 'The Long Conversation', badge: 'Open' }; }
    var chosen = (lang === 'ko' && KO.titles[key]) ? KO.titles[key] : en;
    return { title: chosen.title, badge: chosen.badge, key: key };
  }

  function listWords(arr) {
    if (!arr.length) return '';
    if (arr.length === 1) return arr[0];
    return arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1];
  }

  function synergy(facts, lang) {
    if (lang === 'ko') return synergyKo(facts);
    var e = facts.elements;
    var lines = [];
    var aLack = e.aLack.map(function (i) { return ELEMENTS[i]; });
    var bLack = e.bLack.map(function (i) { return ELEMENTS[i]; });
    var aFill = e.fillsForA.map(function (i) { return ELEMENTS[i]; });
    var bFill = e.fillsForB.map(function (i) { return ELEMENTS[i]; });

    lines.push('You run thin on ' + (aLack.length ? listWords(aLack) : 'nothing much') +
      '; they run thin on ' + (bLack.length ? listWords(bLack) : 'nothing much') + '.');
    if (aFill.length && bFill.length) {
      lines.push('It runs both ways: their ' + listWords(aFill) + ' fills a gap in your chart, and your ' +
        listWords(bFill) + ' fills one in theirs. That mutual supply is the quiet engine of this pairing.');
    } else if (aFill.length) {
      lines.push('Their chart carries the ' + listWords(aFill) + ' yours runs short of. Being near them feels, over time, like a resource you did not know you were missing.');
    } else if (bFill.length) {
      lines.push('Your chart carries the ' + listWords(bFill) + ' theirs runs short of, which means you steady them more than either of you may realise.');
    } else {
      lines.push('Neither chart supplies what the other lacks. The missing element has to be built into the shared life deliberately — a practice, a place, a habit — rather than absorbed from each other.');
    }
    if (e.sharedExcess.length) {
      lines.push('You both carry a heavy ' + ELEMENTS[e.sharedExcess[0]] + ': together it doubles the strength and the blind spot, so name it before it names you.');
    }
    return lines;
  }

  function elementChips(facts, lang) {
    if (lang === 'ko') {
      var e2 = facts.elements;
      var kc = [];
      if (e2.fillsForA.length) kc.push('상대의 ' + josa(joinKo(e2.fillsForA.map(function (i) { return EL_KO[i]; })), '이', '가') + ' 당신을 채웁니다');
      if (e2.fillsForB.length) kc.push('당신의 ' + josa(joinKo(e2.fillsForB.map(function (i) { return EL_KO[i]; })), '이', '가') + ' 상대를 채웁니다');
      if (e2.sharedExcess.length) kc.push(EL_KO[e2.sharedExcess[0]] + ' 과다 공유');
      if (!kc.length) kc.push('직접적인 오행 교환 없음');
      return kc;
    }
    var e = facts.elements;
    var chips = [];
    if (e.fillsForA.length) chips.push('Their ' + listWords(e.fillsForA.map(function (i) { return ELEMENTS[i]; })) + ' fills you');
    if (e.fillsForB.length) chips.push('Your ' + listWords(e.fillsForB.map(function (i) { return ELEMENTS[i]; })) + ' fills them');
    if (e.sharedExcess.length) chips.push('Shared ' + ELEMENTS[e.sharedExcess[0]] + ' excess');
    if (!chips.length) chips.push('No direct element exchange');
    return chips;
  }

  // Korean versions of the two free helpers above.
  // Korean subtitle for the pair: which element of one feeds or reins in the other.
  function dmTextKo(type, ea, eb) {
    if (type === 'same') return '두 사람 다 ' + josa(EL_KO[ea], '이라서', '라서') + ', 같은 기운이 다른 몸에 들어간 셈입니다.';
    if (type === 'gives') return '당신의 ' + josa(EL_KO[ea], '이', '가') + ' 상대의 ' + josa(EL_KO[eb], '을', '를') + ' 살려 줍니다.';
    if (type === 'receives') return '상대의 ' + josa(EL_KO[eb], '이', '가') + ' 당신의 ' + josa(EL_KO[ea], '을', '를') + ' 살려 줍니다.';
    if (type === 'controls') return '당신의 ' + josa(EL_KO[ea], '이', '가') + ' 상대의 ' + josa(EL_KO[eb], '을', '를') + ' 제어합니다.';
    return '상대의 ' + josa(EL_KO[eb], '이', '가') + ' 당신의 ' + josa(EL_KO[ea], '을', '를') + ' 제어합니다.';
  }

  function synergyKo(facts) {
    var e = facts.elements;
    var lines = [];
    var aLack = e.aLack.map(function (i) { return EL_KO[i]; });
    var bLack = e.bLack.map(function (i) { return EL_KO[i]; });
    var aFill = e.fillsForA.map(function (i) { return EL_KO[i]; });
    var bFill = e.fillsForB.map(function (i) { return EL_KO[i]; });
    lines.push(aLack.length
      ? josa(joinKo(aLack), '이', '가') + ' 얇은 사주이고, 상대는 ' + (bLack.length ? josa(joinKo(bLack), '이', '가') + ' 얇습니다.' : '크게 부족한 오행이 없습니다.')
      : '두 사람 다 크게 부족한 오행이 없습니다.');
    if (aFill.length && bFill.length) {
      lines.push('서로가 서로의 빈자리를 채웁니다. 상대의 ' + josa(joinKo(aFill), '이', '가') + ' 당신의 빈 곳을 메우고, 당신의 ' +
        josa(joinKo(bFill), '이', '가') + ' 상대의 빈 곳을 메웁니다. 이 맞물림이 두 사람의 조용한 엔진입니다.');
    } else if (aFill.length) {
      lines.push('상대에게는 당신에게 부족한 ' + josa(joinKo(aFill), '이', '가') + ' 있습니다. 오래 곁에 있으면 없던 자원을 얻은 듯한 느낌이 듭니다.');
    } else if (bFill.length) {
      lines.push('당신에게는 상대에게 부족한 ' + josa(joinKo(bFill), '이', '가') + ' 있습니다. 생각보다 당신이 상대를 안정시키고 있습니다.');
    } else {
      lines.push('두 사주가 서로의 빈자리를 직접 메우지는 않습니다. 부족한 오행은 상대가 알아서 채워 주리라 기대하지 말고, 함께하는 생활에 일부러라도 들여야 합니다.');
    }
    if (e.sharedExcess.length) {
      lines.push('두 사람 모두 ' + josa(EL_KO[e.sharedExcess[0]], '이', '가') + ' 많습니다. 함께 있으면 장점도 맹점도 두 배가 되니, 문제가 되기 전에 먼저 말해 두세요.');
    }
    return lines;
  }

  function freeTeaser(facts, lang) {
    if (lang === 'ko') return freeTeaserKo(facts);
    var t = titleOf(facts, 'en');
    var archA = Reading.archetype(facts.a.stem);
    var archB = Reading.archetype(facts.b.stem);
    var view = VIEW[facts.tenGod.bSeesA.key];
    var second;
    if (facts.stem.type === 'combine') {
      second = 'There is a click in it — the conversation gets easy before it makes sense.';
    } else if (facts.stem.type === 'clash') {
      second = 'It also means you will test each other early, and probably enjoy it more than you admit.';
    } else if (facts.day.primary && facts.day.primary.type === 'combine') {
      second = 'Look at the day palaces and it gets more concrete: ' + facts.day.primary.label + ' — they turn toward you by default.';
    } else if (facts.day.primary && facts.day.primary.type === 'clash') {
      second = 'Underneath the first impression is a fault line: ' + facts.day.primary.label + '. Manageable, but it will not manage itself.';
    } else {
      second = 'That is the version of you that arrives before you say a word — and the one you can work with.';
    }

    return {
      title: t.title,
      badge: t.badge,
      subtitle: facts.elements.dmRelation.text.replace(/\.$/, '') + ' ' +
        (facts.a.polarity === facts.b.polarity ? 'Two ' + facts.a.polarity + ' Day Masters.' : 'One Yin, one Yang.'),
      archA: archA, archB: archB,
      seeYouHook: view.hook,
      seeYouRest: second,
      seeYouTeaser: view.hook + ' ' + second,
      synergy: synergy(facts),
      chips: elementChips(facts),
      score: facts.score
    };
  }

  function freeTeaserKo(facts) {
    var t = titleOf(facts, 'ko');
    var archA = Reading.archetype(facts.a.stem, 'ko');
    var archB = Reading.archetype(facts.b.stem, 'ko');
    var view = KO.view[facts.tenGod.bSeesA.key];
    var second;
    if (facts.stem.type === 'combine') second = '대화가 이해보다 먼저 쉬워지는 클릭이 있습니다.';
    else if (facts.stem.type === 'clash') second = '동시에 서로를 일찍 시험하게 되고, 인정하기 싫어도 그게 재미있을 것입니다.';
    else if (facts.day.primary && facts.day.primary.type === 'combine') second = '일지를 보면 더 구체적입니다. 두 일지가 육합을 이뤄 기본값이 서로를 향합니다.';
    else if (facts.day.primary && facts.day.primary.type === 'clash') second = '첫인상 아래에 단층선이 있습니다. 두 일지가 충합니다. 관리할 수 있지만 스스로 관리되지는 않습니다.';
    else second = '말을 꺼내기 전에 도착하는 당신의 버전입니다. 함께 일해 볼 수 있는 버전.';

    return {
      title: t.title, badge: t.badge,
      subtitle: dmTextKo(facts.elements.dmRelation.type, facts.a.element, facts.b.element) +
        (facts.a.polarity === facts.b.polarity
          ? ' 둘 다 ' + (facts.a.polarity === 'Yang' ? '양' : '음') + ' 일간.'
          : ' 한 사람은 음, 한 사람은 양.'),
      archA: archA, archB: archB,
      seeYouHook: view.hook,
      seeYouRest: second,
      seeYouTeaser: view.hook + ' ' + second,
      synergy: synergyKo(facts),
      chips: elementChips(facts, 'ko'),
      score: facts.score
    };
  }

  return {
    VIEW: VIEW,
    KO: KO,
    titleOf: titleOf,
    synergy: synergy,
    elementChips: elementChips,
    freeTeaser: freeTeaser,
  };
});
