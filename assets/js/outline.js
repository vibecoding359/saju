/*!
 * outline.js — the locked table of contents.
 *
 * These are the chapter titles and one-line descriptions that every visitor
 * already sees on the result page before paying. They are deliberately short:
 * a title, a sentence of what the chapter covers, and (for the first chapter)
 * a free opening paragraph. No paid text lives here — the chapters themselves
 * are built on the server and arrive only after the access code is checked.
 *
 * Keep the titles in step with netlify/functions/lib/*-reading.js; the test
 * suite (tests/outline.test.js) compares the two.
 */
(function (root) {
  'use strict';

  var EN = {
    solo: [
      { id: 'glance', title: '2027 at a glance', preview: 'The Fire Goat year in one page: the weather it brings, what it asks of you, and what it rewards.' },
      { id: 'keys', title: '2027 in three words', preview: 'Three words drawn from your own chart and from the year — the frame the other chapters hang on.' },
      { id: 'love', title: 'Love & relationships', preview: 'How the year’s fire meets your own chart, and what it changes about the people you keep close.' },
      { id: 'wealth', title: 'Wealth', preview: 'Where money moves this year, where it sticks, and which instinct to distrust.' },
      { id: 'career', title: 'Career & calling', preview: 'The kind of work 2027 favours for you, and the move that costs least to make now.' },
      { id: 'study', title: 'Study & exams', preview: 'How your chart takes in information this year, and the study shape that suits it.' },
      { id: 'body', title: 'Body & energy', preview: 'The element you run short of, the season it shows up, and a practice built around it.' },
      { id: 'months', title: 'Month by month', preview: 'Twelve months, each with its own stem and branch — where to schedule boldly and where to wait.' },
      { id: 'caution', title: 'The month to tread carefully', preview: 'One month of the year asks for slack in the calendar. This chapter names it and says what to postpone.' },
      { id: 'elements', title: 'Your element toolkit', preview: 'What to add, what to reduce, and the small daily things that tilt a chart back into balance.' },
      { id: 'ritual', title: 'Your 2027 luck ritual', preview: 'A short, repeatable practice matched to your Day Master — a minute a day, not a shrine.' },
      { id: 'move', title: 'Your 2027 move', preview: 'The single decision worth making in 2027, read from your chart rather than from the calendar.' },
    ],
    love: [
      { id: 'windows', title: 'When Love Arrives', preview: 'The years your chart puts real weight on relationships, counted from your spouse star, peach blossom and decade cycles.' },
      { id: 'marriage', title: 'Marriage-Luck Windows', preview: 'Out of those love years, the stretch where the signals pile up and the chart leans toward commitment rather than a first spark.' },
      { id: 'style', title: 'Your Love Style', preview: 'How you actually love — the pace, the language, and the thing you do before you let anyone close.' },
      { id: 'fit', title: 'Attraction vs Fit', preview: 'The people who pull you and the people who hold you are rarely the same chart. Which one to choose, and when.' },
      { id: 'spouse', title: 'The Face of Your Future Spouse', preview: 'The spouse palace read for look, temperament and the work they do — the chapter buyers screenshot most.' },
      { id: 'patterns', title: 'Patterns to Watch', preview: 'The mistake your chart repeats, the reason it feels like fate, and the sentence that interrupts it.' },
      { id: 'boost', title: 'How to Raise Your Love Luck', preview: 'Direction, colour, season and habit — the small levers this tradition uses to open a door sooner.' },
    ],
    compat: [
      { id: 'see', title: 'The Chemistry at a Glance', preview: 'What their Day Master sees when they look at you, and what yours sees back — before either of you speaks.' },
      { id: 'fall', title: 'When You Fall in Love', preview: 'How this pairing behaves once it is real: the tempo, the tenderness, and what each of you does under pressure.' },
      { id: 'fight', title: 'Where You Clash, How You Mend', preview: 'The fault line between your two charts, the argument it produces, and the repair that actually works.' },
      { id: 'year', title: 'Your 2027 Together', preview: 'Where the Fire Goat year pushes you both, and the one decision it makes easier to take together.' },
    ],
  };

  var KO = {
    solo: [
      { id: 'glance', title: '2027년 한눈에', preview: '화염소의 해를 한 장으로: 어떤 날씨가 오고, 무엇을 요구하며, 무엇을 돌려주는지.' },
      { id: 'keys', title: '2027 핵심 키워드', preview: '당신의 사주와 그 해에서 뽑은 세 단어 — 나머지 장을 걸어 두는 틀입니다.' },
      { id: 'love', title: '연애와 관계', preview: '한 해의 불이 당신의 사주와 만나 어디서 타오르고, 가까운 사람에게 무엇을 바꾸는지.' },
      { id: 'wealth', title: '재물과 소비', preview: '올해 돈이 움직이는 자리, 머무는 자리, 그리고 믿지 말아야 할 본능.' },
      { id: 'career', title: '일과 커리어', preview: '2027년이 당신에게 유리한 일의 종류와, 지금 옮겨도 가장 적게 잃는 한 걸음.' },
      { id: 'study', title: '학업과 시험', preview: '올해 정보를 받아들이는 방식과, 그에 맞는 공부의 모양.' },
      { id: 'body', title: '건강과 컨디션', preview: '부족한 오행, 그것이 드러나는 계절, 그리고 그 둘레에 짜는 작은 습관.' },
      { id: 'months', title: '월별 흐름', preview: '열두 달, 달마다 다른 간지 — 과감하게 잡을 달과 기다릴 달.' },
      { id: 'caution', title: '조심할 달과 행동', preview: '한 해에 한 달은 달력에 여유를 남겨야 합니다. 그 달이 언제인지, 무엇을 미룰지.' },
      { id: 'elements', title: '오행 도구함', preview: '무엇을 더하고 무엇을 덜지, 사주를 균형으로 되돌리는 매일의 작은 것들.' },
      { id: 'ritual', title: '나만의 개운 팁', preview: '일간에 맞춘 짧고 반복 가능한 습관 — 하루 1분이지 제단이 아닙니다.' },
      { id: 'move', title: '2027년의 한 수', preview: '2027년에 할 만한 단 한 가지 결정을, 달력이 아니라 사주에서 읽습니다.' },
    ],
    love: [
      { id: 'windows', title: '연애운이 들어오는 시기', preview: '배우자성과 도화, 대운이 겹치는 해를 세어, 관계에 무게가 실리는 시기를 짚습니다.' },
      { id: 'marriage', title: '결혼운이 들어오는 시기', preview: '그 연애운 중에서도 신호가 유난히 몰려, 시작보다 "정하는" 쪽으로 힘이 실리는 구간만 다시 골랐습니다.' },
      { id: 'style', title: '나의 연애 스타일', preview: '당신이 실제로 사랑하는 방식 — 속도, 언어, 누군가를 들이기 전에 하는 행동.' },
      { id: 'fit', title: '끌리는 사람 vs 잘 맞는 사람', preview: '끄는 사람과 붙잡아 주는 사람은 대개 다른 사주입니다. 언제 무엇을 고를지.' },
      { id: 'spouse', title: '미래의 배우자 프로필', preview: '배우자 자리에서 읽는 인상과 성정, 하는 일 — 구매자가 가장 많이 캡처하는 장.' },
      { id: 'patterns', title: '반복되기 쉬운 연애 실수', preview: '사주가 되풀이하는 실수, 그것이 운명처럼 느껴지는 이유, 끊어 주는 한 문장.' },
      { id: 'boost', title: '연애운을 높이는 팁', preview: '방향과 색, 계절과 습관 — 문을 조금 더 일찍 여는 전통의 작은 지렛대들.' },
    ],
    compat: [
      { id: 'see', title: '한눈에 보는 케미', preview: '상대의 일간이 당신을 볼 때 무엇을 보는지, 당신의 일간은 무엇을 보는지.' },
      { id: 'fall', title: '사랑에 빠졌을 때 모습', preview: '이 짝이 실제로 사랑할 때의 온도와 다정함, 압박이 올 때 각자가 하는 일.' },
      { id: 'fight', title: '다투는 포인트와 화해 공식', preview: '두 사주 사이의 단층선, 그것이 만드는 논쟁, 실제로 통하는 수리.' },
      { id: 'year', title: '2027년, 둘이서', preview: '화염소의 해가 두 사람을 어디로 미는지, 함께 내리기 쉬워지는 결정 하나.' },
    ],
  };

  // The free opening paragraph of chapter one — the only place a locked card
  // shows more than a title, and the same text for everyone (no chart claims).
  var SAMPLE = {
    solo: {
      en: 'Your four pillars are read together with the year’s own pillar, 丁未 — yin fire on the Goat. Nothing about 2027 explodes; it is slow warmth on cultivated ground. This chapter opens the year: the weather it brings, what it asks of you, and the one thing worth protecting while it passes.',
      ko: '당신의 네 기둥을 2027년의 간지 丁未 — 염소 위의 음화 — 와 함께 읽습니다. 2027년은 폭발하지 않습니다. 잘 가꾼 땅 위의 느린 온기입니다. 이 장은 한 해를 엽니다: 어떤 날씨가 오고, 무엇을 요구하며, 그 사이 무엇을 지켜야 하는지.',
    },
    love: {
      en: 'A love reading is not a calendar of when you will fall in love. It is a map of the years your chart puts real weight on the relationship side of your life. This chapter counts those years from your spouse star, your peach blossom and your decade cycles — how many windows open, and roughly when the first one does.',
      ko: '연애운은 “언제 사랑에 빠지는지”의 달력이 아닙니다. 사주가 관계 쪽에 진짜 무게를 싣는 해의 지도입니다. 이 장은 배우자성과 도화, 대운에서 그 해를 세어, 창이 몇 번 열리고 첫 창이 대략 언제인지 보여 줍니다.',
    },
    compat: {
      en: 'Two charts read side by side. This is the first page most couples screenshot: what the other person’s Day Master sees when they look at you, what yours sees back, and the element exchange that runs underneath both before a word is said.',
      ko: '두 사주를 나란히 읽습니다. 커플이 가장 먼저 캡처하는 첫 장입니다 — 상대의 일간이 당신을 볼 때 무엇을 보는지, 당신의 일간은 무엇을 보는지, 그리고 말을 꺼내기 전부터 두 사람 사이에서 흐르는 오행의 교환.',
    },
  };

  function list(product, lang) {
    var table = lang === 'ko' ? KO : EN;
    var rows = (table[product] || []).map(function (row) {
      return { id: row.id, title: row.title, preview: row.preview, sample: '' };
    });
    if (rows.length) rows[0].sample = (SAMPLE[product] || {})[lang] || '';
    return rows;
  }

  root.ReportOutline = { list: list, EN: EN, KO: KO, SAMPLE: SAMPLE };
})(typeof self !== 'undefined' ? self : this);
