/*!
 * lifetime-reading.js — interpretation layer for the lifetime love report.
 * Built only from Lifetime.compute() output plus the archetype text in
 * reading.js. No date, name or time is printed.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./reading.js'), require('./josa.js'));
  else root.LifetimeReading = factory(root.Reading, root.Josa);
})(typeof self !== 'undefined' ? self : this, function (Reading, Josa) {
  'use strict';

  var josa = Josa.josa;
  var joinKo = Josa.joinKo;

  var EL_KO = ['목', '화', '토', '금', '수'];
  var EL_EN = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

  /* ── Wave language ──────────────────────────────────────────────────── */

  var SIGNAL_EN = {
    'spouse-se': 'the spouse star in the annual pillar',
    'peach': 'a peach-blossom year',
    'day-combine': 'a combination with your day palace',
    'day-half': 'a half-combination with your day palace',
    'day-clash': 'a clash with your day palace',
    'daewoon-spouse': 'the spouse star in the decade cycle',
    'daewoon-peach': 'the peach blossom in the decade cycle',
    'daewoon-combine': 'a combination in the decade cycle'
  };
  var SIGNAL_KO = {
    'spouse-se': '세운의 배우자성',
    'peach': '도화',
    'day-combine': '일지와의 육합',
    'day-half': '일지와의 반합',
    'day-clash': '일지와의 충',
    'daewoon-spouse': '대운의 배우자성',
    'daewoon-peach': '대운의 도화',
    'daewoon-combine': '대운과 일지의 합'
  };

  var WAVE_TAIL_EN = {
    'spouse-se': 'A relationship that starts here tends to ask for a definition faster than you expected — that is the star doing its work, not the person rushing you.',
    'peach': 'Attention arrives before you have done anything to earn it. Use it to be seen by the right people rather than by everyone.',
    'day-combine': 'Someone tends to enter through the ordinary door — work, a friend, a repeated errand — rather than through a dramatic meeting.',
    'day-half': 'The connection grows through shared projects. It will look unremarkable for a season and then suddenly not be.',
    'day-clash': 'Change is part of this window: a move, a break, a sudden clarity. Do not sign a long lease on a short feeling.',
    'daewoon-spouse': 'The whole decade is tuned toward partnership, so this window is less a lightning strike than a season in which commitment is the natural next step.',
    'daewoon-peach': 'The decade itself is attractive — you are more visible for ten years, not ten weeks. Choose carefully who gets that access.',
    'daewoon-combine': 'The decade favours being part of a pair, and the annual trigger is what makes it concrete.'
  };
  var WAVE_TAIL_KO = {
    'spouse-se': '여기서 시작된 관계는 생각보다 빨리 정의를 요구하는 경향이 있습니다. 재촉이 아니라 별이 하는 일입니다.',
    'spouse-se-1': '만남이 빨리 진지해집니다. 어중간하게 시작하면 오히려 오래 못 가니, 이 시기에 시작한 인연은 처음부터 서로의 조건을 말해 두세요.',
    'spouse-se-2': '배우자성이 힘을 받는 구간이라, 오래 만난 사이에 결혼이나 동거처럼 관계의 형태를 정하는 이야기가 나오기 쉽습니다.',
    'peach': '무언가를 해서 얻기 전에 관심이 먼저 옵니다. 모두에게 보이기보다 맞는 사람에게 보이는 데 쓰세요.',
    'day-combine': '극적인 만남보다 평범한 문 — 일, 친구, 반복되는 볼일 — 으로 누군가 들어옵니다.',
    'day-half': '공유한 프로젝트로 자랍니다. 한 철은 눈에 안 띄다가 갑자기 아니게 됩니다.',
    'day-clash': '이 시기에는 변화가 함께 옵니다. 이사, 이별, 갑작스러운 명료함. 짧은 감정에 긴 계약을 하지 마세요.',
    'daewoon-spouse': '십 년 전체가 관계 쪽으로 맞춰져 있어, 이 시기는 벼락보다 헌신이 자연스러운 다음 단계인 계절입니다.',
    'daewoon-peach': '대운 자체가 매력적입니다. 열 주가 아니라 십 년 동안 더 보입니다. 그 접근을 누구에게 줄지 신중히 고르세요.',
    'daewoon-combine': '십 년이 둘로 있는 쪽에 유리하고, 세운의 방아쇠가 그것을 구체화합니다.'
  };

  /* ── Cautions ───────────────────────────────────────────────────────── */

  var CAUTION_EN = {
    'spouse-weak': {
      title: 'The star is quiet in your chart',
      text: 'Your chart carries the spouse star lightly, which does not mean a life without love — it means you may not recognise a good partner by instinct, because the signal is quiet. You tend to be drawn to intensity instead. Let the steady person stay long enough to become interesting.'
    },
    'spouse-many': {
      title: 'Too many doors',
      text: 'The spouse star appears more than once, which classical readers call a chart with options. Attraction is not your problem; choosing is. Notice when you keep a possibility open because closing it feels like losing something.'
    },
    'peach-many': {
      title: 'Peach blossom, twice',
      text: 'The peach blossom repeats in your chart. Attention, flirtation and being noticed come easily — which is pleasant and can blur discernment. The useful question in a new connection is not “do they want me” but “do I like who I am around them”.'
    },
    'rivals': {
      title: 'Rivals around the relationship',
      text: 'Companion and Rival stars are strong, so friends, colleagues and competitors sit close to your romantic life. Some of your relationships will be negotiated in public. Keep the private part private, and do not let a friend’s opinion outvote your own experience.'
    },
    'sanggwan': {
      title: 'The sharp tongue',
      text: 'The Hurting Officer star is present, which gives you clarity and a fast tongue when you feel hurt. In a relationship it can read as criticism even when you mean observation. Say what you noticed, then say what you wanted — the second sentence is the one that lands.'
    },
    'family-friction': {
      title: 'Family weather',
      text: 'Your day branch meets your year branch in a friction aspect — the classical signature of a pull between the family you come from and the life you are building. Partners may feel they are negotiating with a committee. Name the boundary early, kindly.'
    }
  };
  var CAUTION_KO = {
    'spouse-weak': {
      title: '배우자성이 조용한 사주',
      text: '사주에 배우자성이 가볍게 있습니다. 사랑이 없는 삶이라는 뜻이 아니라, 신호가 조용해서 좋은 사람을 본능으로 알아보기 어렵다는 뜻입니다. 대신 강렬함에 끌리기 쉽습니다. 꾸준한 사람이 흥미로워질 때까지 곁에 있게 해 주세요.'
    },
    'spouse-many': {
      title: '문이 너무 많음',
      text: '배우자성이 두 번 이상 나타납니다. 고전에서 선택지가 많은 사주라고 부릅니다. 끌림이 문제가 아니라 고르는 것이 문제입니다. 닫는 것이 무언가를 잃는 것처럼 느껴져 가능성을 열어 두는 순간을 알아채세요.'
    },
    'peach-many': {
      title: '도화가 두 번',
      text: '도화가 반복됩니다. 관심과 설렘, 눈에 띄는 일이 쉽게 옵니다. 즐겁고, 동시에 분별을 흐립니다. 새 인연에서 유용한 질문은 “저 사람이 나를 원하나”가 아니라 “이 사람 곁의 내가 마음에 드나”입니다.'
    },
    'rivals': {
      title: '관계 주변의 경쟁자',
      text: '비견과 겁재가 강해 친구, 동료, 경쟁자가 연애 생활 가까이에 앉습니다. 어떤 관계는 공개석에서 협상됩니다. 사적인 부분은 사적으로 두고, 친구의 의견이 당신의 경험을 이기게 하지 마세요.'
    },
    'sanggwan': {
      title: '날카로운 말',
      text: '상관이 있어 상처받을 때 명료함과 빠른 말이 나옵니다. 관계에서는 관찰이어도 비판으로 들립니다. 무엇을 봤는지 말한 뒤, 무엇을 원했는지 말하세요. 착지하는 것은 두 번째 문장입니다.'
    },
    'family-friction': {
      title: '가족이라는 날씨',
      text: '일지와 년지가 마찰 각도로 만납니다. 태어난 가족과 짓고 있는 삶 사이의 당김 — 고전적 표식입니다. 파트너는 위원회와 협상한다고 느낄 수 있습니다. 경계를 일찍, 다정하게 말하세요.'
    }
  };

  /* ── Free teaser ────────────────────────────────────────────────────── */

  // '유(酉)' — the reading and the hanja together, so a particle after it
  // follows the spoken syllable (도화 유(酉)가, not 도화 酉이).
  function peachLabel(p) {
    if (!p) return '';
    return (p.branchKo || '') + '(' + (p.branchHanja || '') + ')';
  }

  function freeTeaser(data, chart, lang) {
    var ko = lang === 'ko';
    var arch = Reading.archetype(chart.dayMaster.stem, lang);
    var spouse = data.spouse;
    var waveLine;
    if (!data.waveCount) {
      waveLine = ko ? '아주 강한 연애 파동은 뚜렷하지 않고, 대신 오래 쌓는 쪽에 힘이 있습니다.'
        : 'No single overwhelming window stands out; your love life is built by accumulation rather than by lightning.';
    } else if (data.waveCount === 1) {
      waveLine = ko ? '인생에 큰 연애 파동이 한 번, ' + data.firstWave.fromAge + '세 무렵에 들어옵니다.'
        : 'One strong love window in this life, opening around age ' + data.firstWave.fromAge + '.';
    } else {
      waveLine = ko ? '인생에 큰 연애 파동이 ' + data.waveCount + '번, 첫 번째는 ' + data.firstWave.fromAge + '세 무렵입니다.'
        : data.waveCount + ' strong love windows in this life, the first around age ' + data.firstWave.fromAge + '.';
    }
    var spouseLine = ko
      ? josa(spouse.male ? '여성 배우자상' : '남성 배우자상', '을', '를') + ' 보는 별은 ' + spouse.labelKo + '(' + spouse.godKo + ')입니다. ' +
        (spouse.count ? '사주에 ' + spouse.count + '번 나오니, 인연이 들어올 문이 여러 개 열려 있습니다.'
          : '사주에 거의 없어서, 좋은 사람을 알아보는 감각을 일부러 길러야 합니다.')
      : 'Read with a ' + (spouse.male ? 'male' : 'female') + ' orientation, your spouse star is the ' + spouse.labelEn + ' (' + spouse.godEn + '), and it appears ' + (spouse.count ? spouse.count + ' time' + (spouse.count > 1 ? 's' : '') : 'barely at all') + '.';
    var peachName = ko ? peachLabel(data.peach) : '';
    var peachLine = data.peach.present
      ? (ko ? josa('도화 ' + peachName, '이', '가') + ' 사주에 있어 사람을 끄는 힘이 기본 장착되어 있습니다.'
        : 'Your chart carries the peach blossom ' + data.peach.branchHanja + ', so the pull is installed at the factory.')
      : (ko ? '도화는 크게 드러나지 않았습니다. 첫눈에 끄는 타입이 아니라, 알수록 매력이 올라가는 쪽입니다.'
        : 'The peach blossom is not prominent, so you are the kind who becomes attractive rather than arrives attractive.');

    return {
      archetypeName: arch.name,
      loveSummary: arch.love,
      spouseLine: spouseLine,
      peachLine: peachLine,
      waveLine: waveLine,
      waveCount: data.waveCount,
      chips: [
        (ko ? spouse.labelKo : spouse.labelEn) + ' ×' + spouse.count,
        (ko ? '도화 ' : 'Peach ') + data.peach.branchHanja,
        (data.daewoon.forward ? (ko ? '대운 순행' : 'Forward cycles') : (ko ? '대운 역행' : 'Backward cycles'))
      ]
    };
  }

  /* ── Paid report ────────────────────────────────────────────────────── */

  function waveParagraph(w, lang, i) {
    var ko = lang === 'ko';
    var main = w.signals[0];
    var ages = w.fromAge === w.toAge
      ? (ko ? w.fromAge + '세' : 'Age ' + w.fromAge)
      : (ko ? w.fromAge + '–' + w.toAge + '세' : 'Ages ' + w.fromAge + '–' + w.toAge);
    var years = w.fromYear === w.toYear ? String(w.fromYear) : w.fromYear + '–' + w.toYear;
    var cycle = w.daewoonHanja ? (ko ? ' (대운 ' + w.daewoonHanja + ')' : ' (cycle ' + w.daewoonHanja + ')') : '';
    var head = ko
      ? ages + '(' + years + '년) — ' + (SIGNAL_KO[main] || main) + cycle + '. '
      : ages + ' (' + years + ') — ' + (SIGNAL_EN[main] || main) + cycle + '. ';
    var second = w.signals[1]
      ? (ko ? '여기에 ' + (SIGNAL_KO[w.signals[1]] || w.signals[1]) + '도 함께 옵니다. '
        : 'Also in the mix: ' + (SIGNAL_EN[w.signals[1]] || w.signals[1]) + '. ')
      : '';
    var key = main;
    if (i && main === 'spouse-se') key = main + '-' + ((i % 2) + 1);
    var tail = (ko ? WAVE_TAIL_KO[key] : WAVE_TAIL_EN[key]) || (ko ? WAVE_TAIL_KO[main] : WAVE_TAIL_EN[main]) || '';
    return head + second + tail;
  }

  function buildReport(data, chart, lang) {
    var ko = lang === 'ko';
    var arch = Reading.archetype(chart.dayMaster.stem, lang);
    var chapters = [];

    /* 1. The windows */
    var paras = [];
    if (ko) {
      paras.push('연애운은 "언제 사랑에 빠지나"를 알려 주는 달력이 아닙니다. 사주가 어느 시기에 관계 쪽으로 힘을 싣는지의 흐름입니다. ' +
        '배우자성(' + data.spouse.labelKo + '), 도화, 일지의 합과 충이 세운·대운과 겹치는 해를 세어 보니, 강하게 겹치는 구간이 ' +
        data.waveCount + '번 나옵니다.');
      paras.push('아래 구간은 정해진 운명이 아니라 날씨입니다. 같은 비가 와도 우산을 챙기는 사람과 아닌 사람이 다르듯, 문은 열려 있을 때 들어가야 합니다.');
    } else {
      paras.push('A love reading is not a calendar of when you will fall in love; it is a map of when the chart puts weight on the relationship side of your life. ' +
        'I counted the years where the spouse star (' + data.spouse.labelEn + '), the peach blossom and the day-palace combinations line up with the decade cycle and the annual pillar. ' +
        'They cluster into ' + data.waveCount + ' strong windows.');
      paras.push('These windows are weather, not fate. The same rain falls on people with and without umbrellas; the door is open only while it is open.');
    }
    data.waves.forEach(function (w, i) {
      paras.push(waveParagraph(w, lang, i));
    });
    if (!data.waves.length) {
      paras.push(ko ? '강하게 겹치는 구간이 뚜렷하지 않습니다. 이 사주는 큰 파동보다 매일의 선택으로 관계를 쌓는 쪽이고, 그 편이 오래갑니다.'
        : 'No window is strong enough to call. This chart builds relationships through daily choice rather than through a big wave — and that kind of bond tends to last.');
    }
    chapters.push({
      id: 'windows',
      title: ko ? '강한 연애운이 들어오는 시기' : 'When Love Arrives',
      paras: paras,
      waves: data.waves,
      preview: ko ? '큰 연애 파동 ' + data.waveCount + '번 — 첫 문은 ' + (data.firstWave ? data.firstWave.fromAge + '세 무렵' : '천천히') + '에 열립니다.'
        : data.waveCount + ' strong windows — the first opens around age ' + (data.firstWave ? data.firstWave.fromAge : '—') + '.'
    });

    /* 2. Love style */
    var style = [
      {
        ko: '당신은 ' + arch.keywords[0] + ' · ' + arch.keywords[1] + ' · ' + arch.keywords[2] + Josa.part(arch.keywords[2], '으로', '로') + ' 사랑합니다. ' + arch.love,
        en: 'You love as ' + arch.keywords[0] + ', ' + arch.keywords[1] + ', ' + arch.keywords[2] + '. ' + arch.love
      },
      {
        ko: '그래서 연애가 시작될 때는 ' + TEMPO_KO[chart.dayMaster.element][chart.dayMaster.yinYang === 'Yang' ? 'yang' : 'yin'] + ' 다만 이 속도는 상대에게 설명되지 않으면 무관심이나 집착으로 읽힙니다. 시작할 때 한 번만 말해 두세요. "나는 이 정도 속도로 가까워지는 사람이야."',
        en: 'So when love starts, ' + TEMPO_EN[chart.dayMaster.element][chart.dayMaster.yinYang === 'Yang' ? 'yang' : 'yin'] + ' Unless you name that pace, it reads as indifference or as pressure. Say it once, early: "this is how fast I get close."'
      }
    ];
    chapters.push({
      id: 'style',
      title: ko ? '나의 연애 스타일' : 'Your Love Style',
      words: [arch.keywords[0], arch.keywords[1], arch.keywords[2]],
      paras: style.map(function (s) { return ko ? s.ko : s.en; }),
      preview: ko ? arch.keywords.join(' · ') : arch.keywords.join(' · ')
    });

    /* 3. Who fits you */
    var ideal = data.ideal;
    var compatible = ideal.branches.map(function (b) { return (b.ko || '') + '(' + b.hanja + ')'; });
    var paras2 = [];
    if (ko) {
      paras2.push('잘 맞는 사람은 "성격이 좋은 사람"이 아니라, 당신의 사주가 비어 있는 곳을 채워 주는 사람입니다. ' +
        '당신에게 가장 얇은 기운은 ' + EL_KO[ideal.element] + '입니다. 일간이 ' + EL_KO[ideal.element] + '인 사람과 있으면 없던 안정이 생깁니다. ' +
        '한편 먼저 끌리는 사람은 배우자성이 가리키는 ' + EL_KO[ideal.spouseElement] + ' 쪽입니다. 끌림과 궁합은 다른 문제입니다.');
      if (compatible.length) {
        paras2.push('배우자 자리인 일지로 보면 ' + joinKo(compatible) + '의 사람이 편합니다. ' +
          '이 지지의 사람과는 설명하지 않아도 통하는 부분이 생기고, 싸워도 돌아오는 길이 짧습니다. ' +
          '여기에 도화 ' + josa(peachLabel({ branchKo: ideal.peachKo, branchHanja: ideal.peachHanja }), '을', '를') + ' 가진 사람이라면 첫 끌림이 크게 시작될 수 있습니다.');
      } else {
        paras2.push('일지와 직접 합하는 지지가 많지 않아, 궁합은 첫눈보다 쌓이는 쪽에서 옵니다. 오래 볼수록 편해지는 사람이 맞습니다.');
      }
    } else {
      paras2.push('The right person is not "someone nice"; it is someone who fills the place your chart leaves empty. ' +
        'Your thinnest element is ' + EL_EN[ideal.element] + '. A person whose Day Master carries ' + EL_EN[ideal.element] +
        ' brings a steadiness you do not manufacture yourself. Your spouse star sits in ' + EL_EN[ideal.spouseElement] +
        ', so the people who attract you first tend to carry it.');
      if (compatible.length) {
        paras2.push('By the day branch — the spouse seat — the comfortable branches are ' + compatible.join(', ') + '. ' +
          'With those, understanding happens without explanation, and the road back from an argument is short. ' +
          'A partner carrying the peach blossom ' + ideal.peachHanja + ' may start with a stronger pull; attraction and ease are different things, so look at both.');
      } else {
        paras2.push('Few branches combine directly with your day branch, so compatibility here accumulates rather than clicks. The right person gets easier the longer you look.');
      }
    }
    chapters.push({
      id: 'type',
      title: ko ? '끌리는 사람 vs 잘 맞는 사람' : 'Attraction vs Fit',
      paras: paras2,
      preview: ko ? '끌리는 사람은 ' + EL_KO[ideal.spouseElement] + ', 잘 맞는 사람은 ' + EL_KO[ideal.element] + '.' : 'Attraction is ' + EL_EN[ideal.spouseElement] + '; fit is ' + EL_EN[ideal.element] + '.'
    });

    /* 4. The future spouse */
    var sp = spouseProfile(chart, data, ko);
    chapters.push({
      id: 'spouse',
      title: ko ? '미래의 배우자 프로필' : 'The Face of Your Future Spouse',
      paras: ko ? [sp.look, sp.job, sp.character] : [sp.look, sp.job, sp.character],
      figure: sp.figure,
      chips: sp.chips,
      preview: ko ? sp.summary : sp.summary
    });

    /* 5. Patterns */
    var paras3 = [];
    var cautions = data.cautions.length ? data.cautions : ['none'];
    if (ko) {
      paras3.push('사주가 반복해서 지적하는 패턴입니다. 예언이 아니라, 같은 자리에서 또 넘어지지 않기 위한 지도입니다.');
    } else {
      paras3.push('Finally, the patterns your chart keeps pointing at. Not predictions — a map of where you have tripped before.');
    }
    cautions.forEach(function (code) {
      var c = ko ? CAUTION_KO[code] : CAUTION_EN[code];
      if (c) paras3.push(ko ? c.title + ' — ' + c.text : c.title + '. ' + c.text);
    });
    chapters.push({
      id: 'patterns',
      title: ko ? '반복되기 쉬운 연애 실수' : 'Patterns to Watch',
      paras: paras3,
      preview: ko ? '사주가 반복해서 가리키는 것.' : 'What the chart keeps pointing at.'
    });

    /* 6. How to raise the luck */
    var tips = [];
    if (ko) {
      tips.push('연애운은 기다린다고 오지 않습니다. 사주가 가리키는 문 앞에 서 있으려면 세 가지를 준비하세요.');
      tips.push('첫째, 부족한 ' + EL_KO[ideal.element] + '의 기운을 일상에 들이세요. ' + ELEMENT_TIP_KO[ideal.element]);
      tips.push('둘째, 강한 구간이 오기 전에 내 조건을 정리해 두세요. ' + (data.firstWave ? data.firstWave.fromAge + '세 무렵' : '앞으로 몇 년 안') + '에 문이 열리면 그때 판단할 것이 아니라, 지금 기준을 적어 두어야 흔들리지 않습니다.');
      tips.push('셋째, 도화 ' + josa(peachLabel(data.peach), '을', '를') + ' 살리세요. ' + (data.peach.present
        ? '이미 끄는 힘이 있는 사주이니, 새로운 자리에 나가는 것만으로 충분합니다.'
        : '도화가 약하게 드러났습니다. 모임, 전시, 낯선 취미처럼 사람을 만나는 자리를 일부러 만들어 보세요.'));
      tips.push('마지막으로 기억하세요. 사주는 누가 들어오는지를 정하지 않고, 어떤 문이 열려 있는지만 알려 줍니다. 문 앞에서 서성일지 들어갈지는 당신의 몫입니다.');
    } else {
      tips.push('Love luck does not arrive by waiting. To be standing at the door the chart opens, prepare three things.');
      tips.push('First, bring the element you lack into your daily life. ' + ELEMENT_TIP_EN[ideal.element]);
      tips.push('Second, write your terms down before the strong window. When the door opens around age ' + (data.firstWave ? data.firstWave.fromAge : '—') + ', the decision should meet a standard you set in calmer weather.');
      tips.push('Third, wake up your peach blossom ' + data.peach.branchHanja + '. ' + (data.peach.present
        ? 'The pull is already in your chart; putting yourself in new rooms is enough.'
        : 'It shows quietly, so build rooms on purpose: gatherings, exhibitions, a hobby that puts you among strangers.'));
      tips.push('And remember: the chart does not decide who arrives, only which doors open. Standing outside, or walking through, stays your choice.');
    }
    chapters.push({
      id: 'tips',
      title: ko ? '연애운을 높이는 팁' : 'How to Raise Your Love Luck',
      paras: tips,
      preview: ko ? '부족한 기운 + 문이 열리기 전의 기준 + 도화.' : 'The missing element, your written terms, and the peach blossom.'
    });

    return { chapters: chapters, lang: ko ? 'ko' : 'en' };
  }

  /* ── The future spouse: look, work, character + portrait ─────────────── */

  var EL_INDEX_KO = ['목', '화', '토', '금', '수'];
  var TEMPO_KO = [
    { yang: '곧게 밀어붙입니다. 마음이 정해지면 표현이 빠르고, 상대가 따라오는지 자주 확인합니다.', yin: '천천히 스며듭니다. 좋아하는 티를 잘 안 내고, 상대가 먼저 알아채 주기를 기다립니다.' },
    { yang: '불처럼 뜨겁게 시작합니다. 연락이 잦고 표현이 크며, 식는 것도 빠릅니다.', yin: '온도를 낮게 오래 유지합니다. 작은 관심을 꾸준히 보내고, 그걸 알아채는 사람에게 마음이 갑니다.' },
    { yang: '책임을 먼저 지려 합니다. 관계를 오래 갈 것으로 정해 두고 움직입니다.', yin: '챙기고 돌보는 쪽입니다. 말보다 행동이 앞서서, 표현이 없다고 서운해하는 상대를 만나기 쉽습니다.' },
    { yang: '결정이 빠릅니다. 좋다 싫다가 분명하고, 애매한 관계를 오래 두지 못합니다.', yin: '기준이 높고 신중합니다. 마음을 열기까지 오래 걸리지만, 한번 열면 쉽게 닫지 않습니다.' },
    { yang: '흐르듯 넓게 만납니다. 사람이 많고, 인연이 여러 곳에서 시작됩니다.', yin: '깊게 한 사람에게 잠깁니다. 겉으로는 조용한데 속으로는 오래 생각합니다.' }
  ];
  var TEMPO_EN = [
    { yang: 'you push straight ahead: once decided, you say it fast and check often that they are following.', yin: 'you seep in slowly: rarely showing it, waiting for them to notice first.' },
    { yang: 'you start hot, messaging often and saying it out loud — and cool just as fast.', yin: 'you keep a low, steady temperature and notice the person who notices your small attentions.' },
    { yang: 'you take responsibility first, treating the relationship as something built to last.', yin: 'you look after people; actions come before words, which reads as silence to someone who needs them said.' },
    { yang: 'you decide quickly; you cannot keep a vague relationship going for long.', yin: 'you are careful and exacting: slow to open, and then very hard to close.' },
    { yang: 'you meet people widely; love begins in many places.', yin: 'you settle deep into one person: quiet outside, thinking about it constantly inside.' }
  ];
  var ELEMENT_TIP_KO = [
    '답장 전에 5분 걷기, 매주 한 줄 계획, 초록 식물 하나.',
    '땀이 날 만큼 움직이기, 아침 햇빛, 웃게 만드는 사람 곁에 두기.',
    '먹는 시간 정하기, 집 한쪽 치우기, 실제로 보는 가계부.',
    '싫다는 말 미리 적어 두기, 길게 내쉬는 호흡, 적고 확실한 약속.',
    '잠을 마감처럼 지키기, 하나를 깊게, 물과 파란색.'
  ];
  var ELEMENT_TIP_EN = [
    'Walk five minutes before replying, keep a one-line weekly plan, own one green plant.',
    'Move until you sweat, catch morning light, keep people who make you laugh close.',
    'Eat at set hours, keep one corner of home clear, look at a budget you actually keep.',
    'Write the boundary before you need it, breathe out longer, keep commitments few and clear.',
    'Protect sleep like a deadline, go deep on one thing, keep water and blue nearby.'
  ];
  var LOOK_BASE_KO = {
    strong: '이목구비가 또렷하고, 처음 만났을 때 눈이 먼저 가는 사람입니다. 말수가 많지 않아도 존재감이 남습니다.',
    lively: '키가 크거나 움직임이 시원시원한, 생기가 도는 사람입니다. 웃음소리가 크고 어색함을 빨리 풉니다.',
    calm: '인상이 차분하고 어깨가 넓은, 보면 마음이 놓이는 사람입니다. 처음엔 무뚝뚝해 보여도 정이 깊습니다.'
  };
  var LOOK_BASE_EN = {
    strong: 'sharp-featured and magnetic; your eye finds them first in a room, and their presence stays after they stop talking.',
    lively: 'tall or loose-limbed, with obvious energy — a big laugh that dissolves awkwardness fast.',
    calm: 'steady-faced and broad-shouldered, the kind of person who makes a room feel safe; reserved at first, warm underneath.'
  };
  var LOOK_EL_KO = [
    '눈매가 부드럽고 목소리가 낮은 편입니다. 자연스러운 색의 옷이 잘 어울립니다.',
    '표정이 밝고 웃을 때 눈이 접힙니다. 사람들 사이에서 먼저 눈에 띄는 쪽입니다.',
    '피부가 깨끗하고 인상이 안정적입니다. 화려하진 않지만 오래 보면 편안합니다.',
    '선이 단정하고 옷맵시가 깔끔합니다. 말수는 적어도 목소리에 힘이 있습니다.',
    '눈빛이 깊고 분위기가 차분합니다. 조용한데 자꾸 생각나는 타입입니다.'
  ];
  var LOOK_EL_EN = [
    'soft eyes and a low voice; natural colours suit them.',
    'a bright face whose eyes crease when they smile; they are the one you notice first.',
    'clear skin and a settled expression: not flashy, and increasingly easy to be around.',
    'clean lines and tidy clothes; few words, but a voice with weight.',
    'deep eyes and a quiet atmosphere — silent, and hard to stop thinking about.'
  ];
  var JOB_KO = [
    '기획, 교육, 콘텐츠, 출판, 디자인처럼 사람을 자라게 하는 일. 직함보다 만들어 내는 것이 분명한 자리에 있습니다.',
    '마케팅, 광고, 미디어, 디자인, 뷰티처럼 사람들 앞에 서는 일. 발표와 영업처럼 말이 곧 실력인 자리도 잘 맞습니다.',
    '경영, 부동산, 운영, 물류, 교육·돌봄처럼 굴러가게 만드는 일. 눈에 띄지 않아도 없으면 안 되는 자리를 맡습니다.',
    '금융, 법·회계, 엔지니어링, 의료기기처럼 정확성이 곧 신뢰인 일. 전문직이나 기술직 쪽 가능성이 큽니다.',
    '연구, IT, 컨설팅, 무역·글로벌, 데이터처럼 생각하고 분석하는 일. 재택이나 이동이 많은 일도 어울립니다.'
  ];
  var JOB_EN = [
    'planning, education, content, publishing or design — work that grows people, judged by what they make.',
    'marketing, advertising, media, design or beauty — in front of people, where speaking is the skill.',
    'management, property, operations, logistics or care work — the person who keeps something running.',
    'finance, law, accounting, engineering or medical devices — where precision is the product.',
    'research, IT, consulting, global trade or data — thinking work, often with remote or travelling rhythms.'
  ];
  var CHAR_KO = [
    '성장하려는 사람입니다. 관계에서도 서로 자라게 하는 쪽을 좋아하고, 가만히 있는 관계를 답답해합니다.',
    '표현이 분명한 사람입니다. 좋다 싫다를 숨기지 않아 관계가 빨리 깊어지고, 대신 다툼도 빨리 드러납니다.',
    '약속을 지키는 사람입니다. 말보다 행동으로 오래 쌓고, 한번 정한 사람은 쉽게 놓지 않습니다.',
    '기준이 분명한 사람입니다. 예의와 선을 중요하게 여기고, 선을 넘으면 조용히 멀어집니다.',
    '생각이 깊은 사람입니다. 말수가 적어도 결론은 단단하고, 혼자 있는 시간을 이해해 주는 사람이 필요합니다.'
  ];
  var CHAR_EN = [
    'someone who wants to grow, and wants the relationship to be a place where both do; stillness frustrates them.',
    'someone who says it plainly: intimacy deepens fast, and so do the arguments.',
    'someone who keeps promises, building by action rather than words, and slow to let go.',
    'someone with clear standards; courteous, and quietly gone once a line is crossed.',
    'someone who thinks deeply, speaks little and decides firmly, and needs a partner who respects solitude.'
  ];
  var CAT_NAME_KO = ['목', '화', '토', '금', '수'];
  var CAT_NAME_EN = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  var MOOD_NAME_KO = { soft: '부드럽고 다정한', sharp: '또렷하고 카리스마 있는' };
  var MOOD_NAME_EN = { soft: 'soft and warm', sharp: 'sharp and magnetic' };
  var SLUG = ['wood', 'fire', 'earth', 'metal', 'water'];

  // Three chips that sit under the portrait: one for the atmosphere, one for
  // the work they are drawn to, one for the character underneath.
  var MOOD_CHIP_KO = { soft: '#차분한 분위기', sharp: '#또렷한 카리스마' };
  var MOOD_CHIP_EN = { soft: '#calm presence', sharp: '#clear charisma' };
  var EL_CHIP_KO = ['#성장·교육형', '#표현·무대형', '#운영·중심형', '#정확·전문형', '#분석·연구형'];
  var EL_CHIP_EN = ['#growth-minded', '#expressive', '#steadfast operator', '#precise professional', '#analytical mind'];
  var GROUP_CHIP_KO = { strong: '#단단한 내면', lively: '#밝은 에너지', calm: '#깊은 눈빛' };
  var GROUP_CHIP_EN = { strong: '#firm inner core', lively: '#bright energy', calm: '#deep eyes' };

  function spouseProfile(chart, data, ko) {
    var el = data.spouse.element;               // the spouse star's element
    var br = chart.pillars.day.branch;          // the spouse seat
    var group = [0, 6, 3, 9].indexOf(br) >= 0 ? 'strong'
      : [2, 8, 5, 11].indexOf(br) >= 0 ? 'lively' : 'calm';
    // The 正 star carries the opposite polarity to the Day Master: a yang chart
    // gets a yin spouse star (softer portrait), a yin chart a yang one.
    var mood = chart.dayMaster.yinYang === 'Yang' ? 'soft' : 'sharp';
    var userGender = data.gender;
    var portraits = userGender === 'male' ? ['f'] : userGender === 'female' ? ['m'] : ['m', 'f'];
    var base = 'assets/img/spouse/';
    var figure = portraits.map(function (g) {
      var who = ko ? (g === 'm' ? '남성 배우자상' : '여성 배우자상') : (g === 'm' ? 'Male portrait' : 'Female portrait');
      return {
        src: base + SLUG[el] + '-' + mood + '-' + g + '.webp',
        alt: (ko ? CAT_NAME_KO[el] + ' 기운의 ' : CAT_NAME_EN[el] + ' ') + (ko ? MOOD_NAME_KO[mood] : MOOD_NAME_EN[mood]) + ' ' + who,
        caption: who
      };
    });

    var look, job, character, summary, chips;
    if (ko) {
      look = '외모와 분위기 — ' + LOOK_BASE_KO[group] + ' 배우자성의 기운이 ' + CAT_NAME_KO[el] + ' 쪽이라 ' + LOOK_EL_KO[el] +
        ' ' + MOOD_NAME_KO[mood] + ' 분위기로 그렸습니다.';
      job = '직업과 일 스타일 — ' + JOB_KO[el] + ' 일을 대하는 태도는 ' + (mood === 'soft'
        ? '사람을 먼저 챙기고 분위기를 맞추는 쪽입니다. 직장에서도 없으면 굴러가지 않는 사람 소리를 듣습니다.'
        : '기준과 속도가 분명한 쪽입니다. 결정을 미루지 않아 신뢰를 얻고, 대신 답답한 조직에서는 답이 나오기 전에 움직입니다.');
      character = '성격 — ' + CHAR_KO[el] + ' ' + (mood === 'soft'
        ? '다정함이 기본값이라 싸워도 먼저 손을 내미는 쪽입니다. 다만 속마음을 잘 말하지 않아 서운함이 쌓이면 한 번에 터집니다.'
        : '할 말은 하는 사람이라 관계가 깔끔합니다. 다만 그 직설이 상대에게는 차갑게 닿을 수 있어, 말투 하나를 부드럽게 만드는 것이 오래 가는 비결입니다.');
      summary = LOOK_BASE_KO[group].split(',')[0] + ' · ' + JOB_KO[el].split(',')[0];
      chips = [
        MOOD_CHIP_KO[mood],
        EL_CHIP_KO[el],
        GROUP_CHIP_KO[group]
      ];
    } else {
      look = 'Look and atmosphere — ' + LOOK_BASE_EN[group] + ' With a ' + CAT_NAME_EN[el] + ' spouse star, ' + LOOK_EL_EN[el] +
        ' I drew them ' + MOOD_NAME_EN[mood] + '.';
      job = 'Work and style — ' + JOB_EN[el] + ' At work they are ' + (mood === 'soft'
        ? 'the one who looks after people and keeps the mood workable; the person a team quietly depends on.'
        : 'fast, clear and decisive; trusted for not delaying, and quick to move where a slow organisation stalls.');
      character = 'Character — ' + CHAR_EN[el] + ' ' + (mood === 'soft'
        ? 'Warmth is their default, so they reach out first after a fight; they rarely say what hurts until it all comes out at once.'
        : 'They say what they think, which keeps things clean, though the directness can land cold — softening one sentence is the trick.');
      summary = LOOK_BASE_EN[group].split(',')[0] + ' · ' + JOB_EN[el].split(',')[0];
      chips = [
        MOOD_CHIP_EN[mood],
        EL_CHIP_EN[el],
        GROUP_CHIP_EN[group]
      ];
    }
    return { look: look, job: job, character: character, figure: figure, summary: summary, element: el, mood: mood, chips: chips };
  }

  return {
    SIGNAL_EN: SIGNAL_EN, SIGNAL_KO: SIGNAL_KO,
    CAUTION_EN: CAUTION_EN, CAUTION_KO: CAUTION_KO,
    freeTeaser: freeTeaser,
    buildReport: buildReport,
    waveParagraph: waveParagraph
  };
});
