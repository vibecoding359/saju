/*!
 * compat-reading.js — interpretation layer for the compatibility report.
 *
 * Every sentence is built from what Compat.compute() calculated (ten gods,
 * stem and branch interactions, element profile) plus the archetype text in
 * reading.js. No birth date, name or time is ever printed, so the same chart
 * pair always reads the same way — and nothing personal can leak into copy.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./reading.js'), require('./josa.js'));
  else root.CompatReading = factory(root.Reading, root.Josa);
})(typeof self !== 'undefined' ? self : this, function (Reading, Josa) {
  'use strict';

  var josa = Josa.josa;
  var joinKo = Josa.joinKo;

  var ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

  /* ── How they see you, and how you see them, by ten god ─────────────── */

  var VIEW = {
    bigyeon: {
      hook: 'They read you as an equal — same wavelength, no translation required.',
      seenBy: 'Their Day Master meets yours as its Companion, the chart’s word for a peer. They do not experience you as a puzzle to solve or a prize to win; they experience you as someone who already speaks their language. That is rarer than it sounds, and it has one blind spot: neither of you naturally takes the lead, so decisions can sit in the middle of the table for weeks.',
      readThem: 'Read back, they land in your chart as your Companion too — familiar, legible, easy to be around. You will recognise their habits because several of them are versions of yours.',
      gift: 'the friendship underneath the attraction. Nothing has to be performed.',
      risk: 'two people waiting for the other to decide.'
    },
    geobjae: {
      hook: 'They see you as the person who makes them step up — attractive, and slightly unnerving.',
      seenBy: 'As your Rival star, you land in their chart as competition and charisma at the same time. They notice your nerve before they notice your kindness, and something in them immediately wants to match it. The pull is real; so is the reflex to keep score.',
      readThem: 'From your side they read as your Rival as well — magnetic, a little exhausting, never quite neutral. You will find yourselves negotiating over who is ahead even when nobody is racing.',
      gift: 'a relationship that keeps both of you awake and improving.',
      risk: 'turning affection into a scoreboard.'
    },
    sikshen: {
      hook: 'They see you as ease — the person who makes an ordinary evening feel like enough.',
      seenBy: 'Their Day Master reads yours as its Eating God: the star of enjoyment, appetite and unhurried craft. Around you they relax a gear they did not know they were holding. You make life taste good, and they are quietly grateful for it — though gratitude is not the same as attention, and they may assume the ease is simply how you are.',
      readThem: 'Read back, they show up in your chart as your Eating God too: comfortable, warm, the person you would happily do nothing with. The comfort is mutual, which is exactly why it can go unspoken.',
      gift: 'a shared everyday that actually feels good to live in.',
      risk: 'taking the ease for granted until one of you is bored.'
    },
    sanggwan: {
      hook: 'They see you as brilliant — and slightly dangerous to their composure.',
      seenBy: 'Their Day Master reads yours as its Hurting Officer: the star of expression, invention and refusal to perform politeness. They admire how quickly you see through a thing and say it. They also feel faintly judged, because your clarity does not come with a cushion. What they call your sharpness is mostly your honesty arriving at speed.',
      readThem: 'Read back, they appear in your chart as your Hurting Officer: stimulating, opinionated, never dull. You sharpen each other, and you can also cut each other without noticing.',
      gift: 'conversation that stays interesting for years.',
      risk: 'winning the point and losing the evening.'
    },
    pyeonjae: {
      hook: 'They see you as a catch — worldly, generous, and hard to fully possess.',
      seenBy: 'Their Day Master reads yours as its Indirect Wealth: the star of opportunity, reach and charm that moves through people. To them you look like someone with a wider life than the room you are standing in, and they are drawn to it. The shadow is subtle: they may feel they are competing with your world rather than being chosen inside it.',
      readThem: 'Read back, they read as your Indirect Wealth too — an opportunity that arrived through people, a connection that widened your map. It keeps its shine because it never feels entirely settled.',
      gift: 'a partnership that widens both your worlds.',
      risk: 'never quite saying “you, not the room”.'
    },
    jeongjae: {
      hook: 'They see you as someone to build with — steady, real, and a little too sensible to flirt with.',
      seenBy: 'Their Day Master reads yours as its Direct Wealth: the star of earned things, proper commitments and a life with numbers in it. To them you look like the person who would still be there in three years, which is the highest compliment this chart gives — and also why they may skip the chase and go straight to planning.',
      readThem: 'Read back, they appear in your chart as your Direct Wealth: dependable, tangible, someone whose affection shows up as logistics. You will feel cared for in practical ways long before anyone says a romantic sentence.',
      gift: 'a bond that can carry weight — money, family, a lease, a plan.',
      risk: 'mistaking reliability for the whole conversation.'
    },
    chilsha: {
      hook: 'They see you as intensity — the person who could change the temperature of their life.',
      seenBy: 'Their Day Master reads yours as its Seven Killings: the star of pressure, power and transformation. You do not feel neutral to them. They register you as someone with teeth, and the attraction arrives with a flicker of alarm that they will probably call chemistry. Handled well, you make them braver; handled badly, you make them defensive.',
      readThem: 'Read back, they read as your Seven Killings: compelling, a little destabilising, the person you cannot quite be casual about. The stakes feel personal before anything has happened.',
      gift: 'a charge that makes both of you more alive.',
      risk: 'mistaking anxiety for proof of love.'
    },
    jeonggwan: {
      hook: 'They see you as someone they want to be better for — respectable, and slightly formal.',
      seenBy: 'Their Day Master reads yours as its Direct Officer: the star of principle, responsibility and recognised authority. In your presence they sit up straighter. They want your good opinion, which makes them kinder and also less spontaneous around you. That formality is respect that has not yet found a relaxed body.',
      readThem: 'Read back, they appear in your chart as your Direct Officer: principled, structured, the person whose word you would take seriously. You will feel held by their standards and occasionally managed by them.',
      gift: 'a relationship with a spine — shared rules that actually hold.',
      risk: 'performing the good version instead of the true one.'
    },
    pyeonin: {
      hook: 'They see you as a mystery — perceptive, unconventional, not fully readable.',
      seenBy: 'Their Day Master reads yours as its Indirect Resource: the star of intuition, unusual study and a private inner room. You interest them in a way that does not resolve. They keep getting close to a definition of you and finding the definition slightly wrong, which is precisely why they keep looking.',
      readThem: 'Read back, they read as your Indirect Resource: intriguing, sideways, someone whose mind works at an angle to everyone else’s. You understand each other in flashes rather than in steady daylight.',
      gift: 'a conversation that never becomes predictable.',
      risk: 'mistaking distance for depth, or depth for distance.'
    },
    jeongin: {
      hook: 'They see you as safe — kind, protective, the person who makes the room steadier.',
      seenBy: 'Their Day Master reads yours as its Direct Resource: the star of nurture, learning and protection. They come to you when something has gone wrong, and they may not notice how much they lean until they are leaning hard. Your kindness is legible to them; your own needs are less so.',
      readThem: 'Read back, they appear in your chart as your Direct Resource: supportive, thoughtful, someone who takes care of the practical kindnesses. You will feel held — and you may end up doing more of the holding.',
      gift: 'a refuge you both actually use.',
      risk: 'care that quietly becomes a one-way arrangement.'
    }
  };

  /* ── Day-palace (spouse palace) readings ────────────────────────────── */

  var DAY_PALACE = {
    combine: 'The two day branches — the seat of partnership in each chart — sit in a six-combination. Classically that is the signature of a couple that feels like a unit: you turn toward each other by default, and other people notice it before you do. The work is not creating closeness; it is keeping your own shape inside it.',
    half: 'The two day branches form a half-combination, which is a quieter thing than a six-combination and often more durable: the bond grows out of shared projects, routines and a slow accumulation of trust rather than out of a single magnetic click. It rewards patience in the first year and compounds afterwards.',
    clash: 'The two day branches clash. In classical reading this is not a verdict, it is a description of a fault line: two people with the same seat in life and different instincts about what belongs in it — time, space, family, money, how loud a Sunday should be. Managed consciously, the friction keeps the relationship honest. Left alone, it becomes the argument you have every eighteen months.',
    punish: 'The two day branches form a punishment aspect, the chart’s word for a pattern that keeps returning. Usually it is inherited rather than invented: a family script about loyalty, silence or obligation that neither of you wrote but both of you can recite. Naming the pattern out loud is more than half of disarming it.',
    break: 'The two day branches break. This is the aspect of sudden changes of plan and small ruptures of trust — the cancelled evening, the message left unanswered at the wrong moment. Nothing here is fatal; it simply means the relationship needs more explicit agreements than most, because it does not run on assumption.',
    harm: 'The two day branches harm each other. There is no open war in a harm — only small omissions that accumulate: the thing not mentioned, the favour not acknowledged, the guest invited without asking. It frays rather than breaks, which is why it is easy to ignore until it is a mood neither of you can name.',
    same: 'Both day branches are identical. You recognise each other immediately, and you also amplify the same flaw: the same impatience, the same avoidance, the same refusal to ask for help. Two of the same note can be a chord or a volume problem, depending on the day.',
    none: 'The two day branches have no direct aspect. That is not a weak bond; it is a less automatic one — the relationship is built from choice and daily habit rather than from a magnetic fit. Couples with this structure tend to stay because they keep deciding to, which is a sturdier foundation than it sounds.'
  };

  /* ── Emotional tempo by element and polarity ────────────────────────── */

  var TEMPO = {
    0: {
      yang: 'moves toward you in a straight line and at a steady pace: they decide, then they build, and they expect the same clarity back.',
      yin: 'moves toward you indirectly and persistently — small attentions, patient timing, a long game they rarely announce.'
    },
    1: {
      yang: 'runs hot and visible: they say it before they have decided it, and their affection arrives as light and momentum.',
      yin: 'burns privately and precisely: they notice everything, say a fraction of it, and need you to read the warmth in the detail.'
    },
    2: {
      yang: 'loves by holding the ground — practical, constant, unglamorous, and extremely hard to move once committed.',
      yin: 'loves by arranging: feeding, fixing, remembering, making the day workable. Their affection is in the logistics.'
    },
    3: {
      yang: 'decides fast and says so: their care looks like protection, clarity and an edge that does not apologise.',
      yin: 'is exacting and contained: they show love by noticing the flaw and staying anyway, and by giving you something well made.'
    },
    4: {
      yang: 'is tidal — wide, curious, all-in and then briefly elsewhere. Their love needs room to move or it goes stale.',
      yin: 'is deep and quiet: they absorb your weather, remember what you said at 2 a.m., and need solitude to recharge.'
    }
  };

  var RECOVERY = {
    0: 'movement — a walk, a plan with a direction, something growing',
    1: 'being seen — saying it out loud to someone who does not flinch',
    2: 'routine and food — a proper meal, an early night, the ordinary shape of home',
    3: 'space and precision — writing it down, naming the boundary, silence without punishment',
    4: 'water and solitude — sleep, a long shower, time near something larger than the argument'
  };

  var CONFLICT = {
    combine: 'Your conflict style is avoidance with a delayed fuse. Because the bond feels natural, neither of you raises the small thing early, and then it arrives all at once, out of proportion to its cause. The argument is rarely about the actual subject; it is about having been left alone with it.',
    half: 'You argue in slow motion. Disagreements start as logistics — whose week, whose family, whose plan — and only later reveal the real question underneath. The good news is that neither of you needs to win; the risk is that you let a practical fix stand in for the honest conversation.',
    clash: 'You clash on tempo and territory rather than on values. One of you wants the decision now, the other wants it right, and each reads the other’s pace as a judgement. In the moment it feels like a fight about the thing; afterwards it is usually a fight about being rushed or being stalled.',
    punish: 'You have a repeating argument, and it is older than the relationship. It tends to arrive around obligation — who owes whom, who is being selfish, whose family sets the rules. It cools down and comes back. Its function is to make you both say the thing you were trained not to say.',
    break: 'You fracture over broken arrangements rather than over big betrayals: the plan changed without a message, the promise treated as a preference. One of you reads it as carelessness, the other as an overreaction. The repair is unromantic and effective — confirm the small things out loud.',
    harm: 'You do not fight so much as accumulate. Small unacknowledged things stack up on both sides until the atmosphere is heavier than the facts justify. The fight, when it comes, surprises you both because no single cause looks big enough.',
    same: 'You argue the way siblings do: fast, fluent, and with an uncomfortable knowledge of exactly where the other is tender. Because your defaults match, neither of you provides the brake. One of you has to be the one who names the pattern mid-argument.',
    none: 'Without a direct aspect, conflict is not structural — it is habit. You will not have a recurring chart-driven fight, which means whatever fights you do have are yours to keep or retire. That is more freedom than most couples get, and less excuse.'
  };

  var REPAIR = {
    combine: 'Repair by raising the small thing within a day, before the fuse is long enough to be dangerous.',
    half: 'Repair by naming the real question under the logistics — once per disagreement, out loud.',
    clash: 'Repair by separating pace from intent: “I am not rushing you” or “I am not stalling you” said early does more than an hour of arguing later.',
    punish: 'Repair by naming the old script — whose voice is speaking, whose rule is being enforced — and then choosing one small deviation from it together.',
    break: 'Repair by over-confirming: the plan, the time, the change of plan. Consistency is the love language here.',
    harm: 'Repair by acknowledging the small thing before it becomes atmosphere. A sentence at the time is worth a summit later.',
    same: 'Repair by appointing one of you to call the pattern in the moment. The other agrees in advance not to defend it.',
    none: 'Repair is entirely on you two: choose a way to close a disagreement and use it every time, so the relationship has a procedure even where the chart has no aspect.'
  };

  /* ── 2027 movement for the pair ─────────────────────────────────────── */

  var YEAR_DIRECTION = {
    forward: ['combine', 'support', 'repeat'],
    friction: ['clash', 'punish', 'harm']
  };

  function yearCategory(tag) {
    if (YEAR_DIRECTION.forward.indexOf(tag) >= 0) return 'forward';
    if (YEAR_DIRECTION.friction.indexOf(tag) >= 0) return 'friction';
    return 'neutral';
  }

  var YEAR_TOGETHER = {
    'forward-forward': 'The year moves both of you in the same direction. 丁未 is warm, slow and cultivating, and neither of your day palaces is being pushed against it, which makes 2027 unusually good for a decision you have both been circling: a move, a public commitment, a shared plan with a date on it. The risk of a generous year is inertia — take the step while the weather agrees.',
    'friction-friction': 'The year applies pressure to both charts at once. That does not mean the relationship fails; it means the relationship will be where the pressure is felt, because that is where both of you keep your attention. Decide in advance what the two of you protect — sleep, a weekly evening, one uncomplicated ritual — and treat it as infrastructure rather than luxury.',
    'forward-friction': 'The year is generous to one of you and demanding of the other, and that asymmetry is the thing to manage. One of you will want to launch; the other will want to hold on. Neither instinct is wrong. Name which is which out loud in the first quarter, or the difference will get read as opposition.',
    'friction-forward': 'The year pushes one of you and feeds the other. The one under pressure will need the other to be steady rather than enthusiastic. If the comfortable one keeps suggesting new plans, the pressured one will hear it as a lack of attention. Slow the calendar down deliberately in 2027.',
    'forward-neutral': 'The year supports one of you directly and leaves the other free. That is a good combination for a shared project led by the person the year is feeding — let them take the wheel, and let the other one be the steady hand rather than a second driver.',
    'neutral-forward': 'The year leaves one chart alone and lifts the other. The unsupported one may feel a little invisible in 2027 even though nothing is wrong. Say it plainly rather than waiting to be noticed; the year is not going to do that work for you.',
    'friction-neutral': 'One of you is being pushed by 2027 and the other is not, which can make the pressured one feel alone in it. The single most useful thing the free one can do is ask a specific question once a week instead of offering general reassurance.',
    'neutral-friction': 'The year is quiet for one of you and abrasive for the other. Do not read the difference as a difference in commitment. The quiet one’s job in 2027 is to keep the ordinary things running while the other is being rearranged.',
    'neutral-neutral': 'The year neither lifts nor pushes either chart directly, which makes 2027 a year of your own making. Nothing external will decide the relationship for you this year — which is a clean kind of freedom, and a fair amount of responsibility.'
  };

  /* ── 한국어 (Korean) ─────────────────────────────────────────────────── */

  var KO = {
    view: {
      bigyeon: {
        hook: '당신을 동등한 사람으로 봅니다 — 같은 파장, 설명이 필요 없습니다.',
        seenBy: '상대의 일간에서 당신은 비견으로 읽힙니다. 사주에서 비견은 동료를 뜻합니다. 상대는 당신을 풀어야 할 퍼즐이나 차지해야 할 상으로 느끼지 않고, 이미 같은 언어를 쓰는 사람으로 느낍니다. 드문 일이고 편안한 일이며, 맹점이 하나 있습니다. 둘 다 자연스럽게 리드를 잡지 않아 결정이 몇 주씩 탁자 가운데에 놓입니다.',
        readThem: '반대로 상대도 당신 사주에서 비견으로 보입니다 — 익숙하고 읽기 쉬운 사람. 상대의 습관 몇 가지가 당신의 것과 닮아 있어 알아볼 것입니다.',
        gift: '끌림 아래 깔린 우정. 아무것도 연기하지 않아도 됩니다.',
        risk: '서로가 먼저 결정해 주기를 기다리는 것.'
      },
      geobjae: {
        hook: '당신은 상대를 한 단계 올라서게 만드는 사람 — 매력적이고, 조금 불안합니다.',
        seenBy: '겁재로 읽히는 자리에서 당신은 경쟁이자 카리스마로 들어옵니다. 상대는 당신의 친절보다 배짱을 먼저 알아채고, 무언가로 맞서고 싶어집니다. 끌림은 진짜지만, 점수를 세려는 반사도 진짜입니다.',
        readThem: '당신 쪽에서도 상대는 겁재로 읽힙니다. 자석 같고, 조금 피곤하고, 끝내 중립적이지 않은 사람. 경주를 하지 않아도 누가 앞서는지 협상하게 됩니다.',
        gift: '둘 다 깨어 있고 나아지게 하는 관계.',
        risk: '애정이 성적표가 되는 것.'
      },
      sikshen: {
        hook: '당신은 여유 그 자체 — 평범한 저녁도 충분하게 만드는 사람입니다.',
        seenBy: '상대의 일간은 당신을 식신으로 읽습니다. 즐거움과 식욕, 서두르지 않는 손재주의 별입니다. 당신 옆에서 상대는 자기가 쥐고 있던 기어 하나를 내려놓습니다. 당신은 삶의 맛을 좋게 만듭니다. 다만 감사와 관심은 다르고, 상대는 편안함이 그냥 당신의 성격이라고 넘길 수 있습니다.',
        readThem: '상대도 당신 사주에서 식신으로 보입니다. 편안하고 따뜻하고, 아무것도 하지 않아도 함께 있고 싶은 사람. 그 편안함이 상호적이라 더 말하지 않게 됩니다.',
        gift: '실제로 살 만한 일상을 함께 갖는 것.',
        risk: '한쪽이 지루해질 때까지 당연하게 여기는 것.'
      },
      sanggwan: {
        hook: '당신을 천재적으로 봅니다 — 그리고 자기 평정이 조금 흔들립니다.',
        seenBy: '상관으로 읽히는 당신은 표현과 발명, 예의를 연기하지 않는 별입니다. 상대는 당신이 상황을 얼마나 빨리 꿰뚫고 말하는지 존경합니다. 동시에 당신의 명료함에 쿠션이 없어서 은근히 판단받는다고 느낍니다. 상대가 말하는 당신의 날카로움은 대개 속도로 도착한 솔직함입니다.',
        readThem: '상대도 당신 사주에서 상관으로 보입니다. 자극적이고, 주관이 세고, 지루할 틈이 없는 사람. 서로를 날카롭게 만들고, 알아채지 못한 채 베일 수도 있습니다.',
        gift: '몇 년이 지나도 흥미로운 대화.',
        risk: '요점을 이기고 저녁을 잃는 것.'
      },
      pyeonjae: {
        hook: '당신을 놓치기 아까운 사람으로 봅니다 — 세상이 넓고, 후하고, 완전히 소유하기 어렵습니다.',
        seenBy: '편재로 읽히는 당신은 기회와 인맥, 사람을 통해 움직이는 매력입니다. 상대에게 당신은 지금 이 방보다 넓은 삶을 가진 사람으로 보이고, 그래서 끌립니다. 그림자는 미묘합니다. 당신의 세계와 경쟁하는 느낌을 받으면서, 그 안에서 선택받았다고 느끼지 못할 수 있습니다.',
        readThem: '상대도 당신 사주에서 편재로 보입니다. 사람을 통해 온 기회, 지도를 넓혀 준 인연. 늘 조금 미완이라서 빛이 바래지 않습니다.',
        gift: '두 사람의 세계를 넓히는 관계.',
        risk: '“이 방이 아니라 당신”이라고 끝내 말하지 못하는 것.'
      },
      jeongjae: {
        hook: '당신을 함께 무언가를 지을 사람으로 봅니다 — 든든하고, 진짜이고, 조금은 너무 현실적입니다.',
        seenBy: '정재로 읽히는 당신은 근로 소득과 제대로 된 약속, 숫자가 있는 삶의 별입니다. 상대에게 당신은 3년 뒤에도 거기 있을 사람 — 이 사주가 주는 최고의 칭찬이고, 동시에 쫓는 과정을 건너뛰고 바로 계획으로 갈 수 있는 이유입니다.',
        readThem: '상대도 당신 사주에서 정재로 보입니다. 믿을 만하고, 손에 잡히고, 애정이 물류로 나타나는 사람. 로맨틱한 문장보다 실용적인 돌봄을 먼저 느낄 것입니다.',
        gift: '무게를 견디는 관계 — 돈, 가족, 집, 계획.',
        risk: '안정감을 대화의 전부로 착각하는 것.'
      },
      chilsha: {
        hook: '당신을 강렬한 사람으로 봅니다 — 삶의 온도를 바꿀 수 있는 사람.',
        seenBy: '칠살로 읽히는 당신은 압박과 힘, 변형의 별입니다. 상대에게 당신은 중립적이지 않습니다. 이빨이 있는 사람으로 인식되고, 끌림은 경보와 함께 도착해서 아마 화학작용이라 불릴 것입니다. 잘 다루면 상대를 용감하게 만들고, 잘못 다루면 방어적으로 만듭니다.',
        readThem: '상대도 당신 사주에서 칠살로 보입니다. 강렬하고 조금 불안정하게 만들고, 아무 일도 없었는데 판이 개인적으로 느껴지는 사람.',
        gift: '둘 다 더 살아 있게 만드는 전류.',
        risk: '불안을 사랑의 증거로 착각하는 것.'
      },
      jeonggwan: {
        hook: '당신 앞에서 더 나은 사람이 되고 싶어 합니다 — 존경하고, 조금 격식 있습니다.',
        seenBy: '정관으로 읽히는 당신은 원칙과 책임, 인정받는 권위의 별입니다. 당신 앞에서 상대는 허리를 폅니다. 당신의 좋은 평가를 원해서 더 친절해지고, 동시에 덜 자연스러워집니다. 그 격식은 아직 편한 몸을 찾지 못한 존경입니다.',
        readThem: '상대도 당신 사주에서 정관으로 보입니다. 원칙 있고, 구조가 있고, 말을 진지하게 받아들일 사람. 기준에 붙잡히는 느낌과 때로 관리받는 느낌이 함께 올 것입니다.',
        gift: '척추가 있는 관계 — 실제로 지켜지는 공동의 규칙.',
        risk: '진짜 모습 대신 좋은 모습을 연기하는 것.'
      },
      pyeonin: {
        hook: '당신을 수수께끼로 봅니다 — 감지가 빠르고, 관습적이지 않고, 다 읽히지 않습니다.',
        seenBy: '편인으로 읽히는 당신은 직관과 별난 공부, 사적인 내면의 방의 별입니다. 상대는 당신에게 흥미를 갖는데 해소되지 않습니다. 당신에 대한 정의에 계속 가까워지다가 조금씩 틀리고, 그래서 계속 봅니다.',
        readThem: '상대도 당신 사주에서 편인으로 보입니다. 흥미롭고, 옆으로 생각하고, 남들과 각도가 다른 사람. 햇빛 아래의 꾸준함보다 번쩍임으로 서로를 이해합니다.',
        gift: '예측 가능해지지 않는 대화.',
        risk: '거리를 깊이로, 깊이를 거리로 착각하는 것.'
      },
      jeongin: {
        hook: '당신을 안전한 사람으로 봅니다 — 친절하고, 보호하고, 방을 안정시키는 사람.',
        seenBy: '정인으로 읽히는 당신은 돌봄과 배움, 보호의 별입니다. 상대는 일이 틀어지면 당신에게 오고, 얼마나 기대는지 모른 채 기대다가 뒤늦게 알아챕니다. 당신의 친절은 상대에게 잘 보이지만, 당신의 필요는 덜 보입니다.',
        readThem: '상대도 당신 사주에서 정인으로 보입니다. 지지하고, 생각이 깊고, 실용적인 친절을 챙기는 사람. 붙잡히는 느낌이 들 것이고, 붙잡는 일은 당신 몫이 더 될 수 있습니다.',
        gift: '둘 다 실제로 쓰는 피난처.',
        risk: '조용히 한쪽으로 흐르는 돌봄.'
      }
    },
    dayPalace: {
      combine: '두 사람의 일지 — 각자의 배우자 자리 — 가 육합을 이룹니다. 고전적으로 이는 한 몸처럼 느껴지는 커플의 표식입니다. 기본값이 서로를 향하고, 당신들보다 주변이 먼저 알아챕니다. 일은 친밀함을 만드는 것이 아니라 그 안에서 각자의 모양을 지키는 것입니다.',
      half: '두 일지가 반합을 이룹니다. 육합보다 조용하고 종종 더 오래갑니다. 한 번의 자석 같은 클릭이 아니라 공유한 프로젝트와 루틴, 느리게 쌓이는 신뢰에서 자랍니다. 첫해의 인내를 보상하고 그 뒤에 복리로 불어납니다.',
      clash: '두 일지가 충합니다. 고전에서 이것은 판결이 아니라 단층선의 묘사입니다. 삶의 같은 자리를 가진 두 사람이 그 자리에 무엇이 들어가야 하는지에 대해 다른 본능을 가진 것 — 시간, 공간, 가족, 돈, 일요일의 소음. 의식해서 다루면 마찰이 관계를 정직하게 만들고, 내버려 두면 18개월마다 반복하는 논쟁이 됩니다.',
      punish: '두 일지가 형을 이룹니다. 계속 돌아오는 패턴을 가리키는 말입니다. 대개 물려받은 것이지 발명한 것이 아닙니다. 충성과 침묵, 의무에 대한 가족의 대본으로, 둘 다 쓰지 않았지만 둘 다 외울 수 있습니다. 그 패턴을 소리 내어 부르는 것만으로 절반은 해체됩니다.',
      break: '두 일지가 파합니다. 갑작스러운 계획 변경과 작은 신뢰의 균열 — 취소된 저녁, 하필 그 순간 답이 없는 메시지. 치명적인 것은 없지만, 유추가 아니라 명시적 합의 위에서 돌아가야 하는 관계입니다.',
      harm: '두 일지가 해합니다. 해에는 공개전이 없고 작은 생략이 쌓입니다. 말하지 않은 것, 고마움을 표시하지 않은 호의, 묻지 않고 부른 손님. 끊기지 않고 풀어져서, 분위기가 될 때까지 무시하기 쉽습니다.',
      same: '두 일지가 같습니다. 서로를 즉시 알아보고, 동시에 같은 결점을 증폭합니다. 같은 조급함, 같은 회피, 같은 도움 요청 거부. 같은 음 두 개는 화음이 될 수도, 음량 문제가 될 수도 있습니다.',
      none: '두 일지에 직접 각도가 없습니다. 약한 인연이 아니라 자동적이지 않은 인연입니다. 관계는 자석 같은 궁합보다 선택과 매일의 습관으로 쌓입니다. 이 구조의 커플은 계속 선택하기 때문에 오래갑니다. 생각보다 튼튼한 기초입니다.'
    },
    tempo: {
      0: { yang: '곧은 선으로 일정한 속도로 다가갑니다. 정하고, 짓고, 같은 명료함을 기대합니다.', yin: '간접적이고 끈질기게 다가갑니다. 작은 관심, 인내하는 타이밍, 거의 선언하지 않는 긴 게임.' },
      1: { yang: '뜨겁고 보이게 달립니다. 정하기 전에 말하고, 애정은 빛과 탄력으로 도착합니다.', yin: '사적으로, 정확하게 탑니다. 모든 것을 알아채고 일부만 말하며, 디테일에서 온기를 읽어 주기를 바랍니다.' },
      2: { yang: '자리를 지키며 사랑합니다. 실용적이고 꾸준하고 화려하지 않으며, 한 번 마음을 정하면 움직이기 매우 어렵습니다.', yin: '정리하며 사랑합니다. 먹이고, 고치고, 기억하고, 하루를 굴러가게 만듭니다. 애정은 물류에 있습니다.' },
      3: { yang: '빨리 정하고 말합니다. 보호와 명료함, 사과하지 않는 날로 돌봄을 보입니다.', yin: '까다롭고 절제되어 있습니다. 흠을 알아채고도 남는 것, 잘 만든 것을 건네는 것으로 사랑을 보입니다.' },
      4: { yang: '조수 같습니다. 넓고 호기심 많고, 전부 들어갔다가 잠시 다른 곳에 있습니다. 움직일 공간이 없으면 상합니다.', yin: '깊고 조용합니다. 상대의 날씨를 흡수하고, 새벽 2시에 한 말을 기억하고, 충전하려면 혼자가 필요합니다.' }
    },
    recovery: {
      0: '움직임 — 산책, 방향이 있는 계획, 자라는 것',
      1: '보여 지는 것 — 움찔하지 않는 사람에게 소리 내어 말하기',
      2: '규칙과 음식 — 제대로 된 한 끼, 일찍 자는 밤, 집의 평범한 모양',
      3: '공간과 정확함 — 글로 쓰기, 경계에 이름 붙이기, 벌하지 않는 침묵',
      4: '물과 혼자 — 잠, 긴 샤워, 논쟁보다 큰 무언가 곁의 시간'
    },
    conflict: {
      combine: '갈등 방식은 회피와 지연된 도화선입니다. 인연이 자연스러워서 둘 다 작은 일을 일찍 꺼내지 않고, 그러다 한꺼번에 옵니다. 원인에 비해 과하게. 논쟁은 대개 실제 사건이 아니라, 그것을 혼자 견디게 했다는 데 대한 것입니다.',
      half: '슬로모션으로 다툽니다. 의견 충돌은 물류 — 누구의 주, 누구의 가족, 누구의 계획 — 로 시작해 나중에 진짜 질문을 드러냅니다. 좋은 소식은 둘 다 이길 필요가 없다는 것, 위험은 실용적 해결이 솔직한 대화를 대신하는 것입니다.',
      clash: '가치가 아니라 속도와 영역에서 부딪힙니다. 한 사람은 지금 정하고 싶고, 다른 사람은 제대로 정하고 싶고, 각자는 상대의 속도를 판단으로 읽습니다. 그 순간에는 사건 싸움처럼 느껴지고, 끝나고 보면 재촉당함과 지체됨에 대한 싸움입니다.',
      punish: '반복하는 논쟁이 있고, 그것은 관계보다 오래됐습니다. 의무 — 누가 누구에게 빚졌는지, 누가 이기적인지, 누구의 가족이 규칙을 정하는지 — 주변에서 옵니다. 식었다가 다시 옵니다. 그 기능은 둘 다 말하지 못하게 훈련받은 것을 말하게 하는 것입니다.',
      break: '큰 배신보다 깨진 약속에서 갈라집니다. 메시지 없이 바뀐 계획, 취향처럼 취급된 약속. 한 사람은 부주의로, 다른 사람은 과민반응으로 읽습니다. 로맨틱하지 않고 효과적인 수리는 작은 것들을 소리 내어 확인하는 것입니다.',
      harm: '싸우기보다 쌓입니다. 양쪽의 작은 것들이 표시되지 않은 채 쌓여, 사실이 설명하지 못하는 분위기가 됩니다. 싸움이 왔을 때 둘 다 놀라는 이유는 어느 하나 원인이 크지 않아서입니다.',
      same: '형제처럼 다툽니다. 빠르고 유창하고, 상대의 어디가 약한지 불편할 만큼 잘 압니다. 기본값이 같아서 누구도 브레이크가 되지 않습니다. 한 사람이 논쟁 중간에 패턴을 불러야 합니다.',
      none: '직접 각도가 없으면 갈등은 구조가 아니라 습관입니다. 사주가 시키는 반복 싸움은 없으니, 실제 싸움은 지킬지 버릴지 당신들의 선택입니다. 자유가 크고 변명이 적습니다.'
    },
    repair: {
      combine: '작은 일을 하루 안에 꺼내는 것으로 수리합니다. 도화선이 길어지기 전에.',
      half: '물류 아래의 진짜 질문을, 불일치마다 한 번, 소리 내어 말합니다.',
      clash: '속도와 의도를 분리해 말합니다. “재촉하는 게 아니야”, “미루는 게 아니야”를 일찍 말하는 것이 한 시간의 논쟁보다 낫습니다.',
      punish: '오래된 대본에 이름을 붙입니다. 지금 말하는 건 누구의 목소리이고 누구의 규칙인지. 그리고 함께 작은 이탈 하나를 고릅니다.',
      break: '과하게 확인합니다. 계획, 시간, 계획 변경. 이곳에서 일관성이 사랑의 언어입니다.',
      harm: '분위기가 되기 전에 작은 것을 인정합니다. 나중의 정상회담보다 그때의 한 문장이 낫습니다.',
      same: '한 사람이 그 자리에서 패턴을 부르도록 정합니다. 다른 사람은 미리 방어하지 않기로 동의합니다.',
      none: '수리는 전적으로 두 사람 몫입니다. 불일치를 닫는 방식을 하나 정해 매번 쓰면, 각도가 없는 곳에도 절차가 생깁니다.'
    },
    yearTogether: {
      'forward-forward': '해가 둘을 같은 방향으로 밉니다. 丁未는 따뜻하고 느리게 가꾸는 해이고, 두 사람의 일지 모두 그에 밀리지 않습니다. 2027년은 맴돌던 결정 — 이사, 공개적 약속, 날짜가 있는 공동 계획 — 에 유난히 좋습니다. 좋은 해의 위험은 관성입니다. 날씨가 맞을 때 걸으세요.',
      'friction-friction': '해가 두 사주에 동시에 압력을 넣습니다. 관계가 실패한다는 뜻이 아니라, 둘 다 관심을 두는 곳이 관계라서 압력이 관계에서 느껴진다는 뜻입니다. 미리 지킬 것 — 잠, 주 1회의 저녁, 단순한 의식 하나 — 을 정하고 인프라처럼 다루세요.',
      'forward-friction': '해가 한 사람에게 후하고 다른 사람에게 까다롭습니다. 관리할 것은 그 비대칭입니다. 한 사람은 시작하고 싶고, 다른 사람은 붙잡고 싶어 합니다. 어느 쪽도 틀리지 않았습니다. 1분기에 누가 어느 쪽인지 말하지 않으면 차이가 대립으로 읽힙니다.',
      'friction-forward': '해가 한 사람을 밀고 다른 사람을 먹입니다. 압박받는 쪽은 상대가 열정보다 안정이 되기를 원합니다. 편한 쪽이 새 계획을 계속 꺼내면 압박받는 쪽은 관심 부족으로 들을 것입니다. 2027년에는 달력을 의식적으로 느리게 하세요.',
      'forward-neutral': '해가 한 사람을 직접 돕고 다른 사람은 비워 둡니다. 해가 힘을 실어 주는 사람이 이끄는 공동 프로젝트에 좋습니다. 그 사람에게 핸들을 맡기고, 다른 사람은 두 번째 운전자가 아니라 든든한 손이 되세요.',
      'neutral-forward': '해가 한 사주는 그대로 두고 다른 사주를 들어 올립니다. 지지받지 않는 쪽은 아무 문제가 없는데도 2027년에 조금 투명하게 느낄 수 있습니다. 알아봐 주기를 기다리지 말고 분명히 말하세요. 해가 그 일을 대신하지 않습니다.',
      'friction-neutral': '한 사람만 2027년에 밀리고 다른 사람은 아닙니다. 압박받는 쪽이 혼자라고 느끼기 쉽습니다. 자유로운 쪽의 가장 유용한 일은 일반적인 위로 대신 구체적인 질문을 주 1회 하는 것입니다.',
      'neutral-friction': '한 사람에게는 조용하고 다른 사람에게는 거친 해입니다. 그 차이를 헌신의 차이로 읽지 마세요. 조용한 쪽의 2027년 역할은 다른 사람이 재편되는 동안 평범한 일들을 굴러가게 하는 것입니다.',
      'neutral-neutral': '해가 어느 사주도 직접 밀거나 들지 않아, 2027년은 두 사람이 만드는 해입니다. 외부가 관계를 대신 결정하지 않습니다. 깨끗한 자유이고, 공평한 책임입니다.'
    },
    titles: {
      twin: { title: '두 개의 폭풍', badge: '일렉트릭' },
      fit: { title: '천생연분', badge: '인연' },
      fit2: { title: '이중 매듭', badge: '희귀' },
      pull: { title: '순간의 끌림', badge: '자석' },
      friction: { title: '자석 같은 마찰', badge: '불꽃' },
      lesson: { title: '반복되는 수업', badge: '업보' },
      brittle: { title: '부서지기 쉬운 불꽃', badge: '여림' },
      tender: { title: '작은 상처, 긴 이야기', badge: '다정' },
      mirror: { title: '거울, 거울', badge: '익숙' },
      grow: { title: '느리게 자라는 사이', badge: '성장' },
      quiet: { title: '조용히 채워지는 사이', badge: '안정' },
      open: { title: '긴 대화', badge: '열림' }
    },
    chapters: {
      see: '한눈에 보는 케미',
      fall: '사랑에 빠졌을 때 모습',
      fight: '다투는 포인트와 화해 공식',
      year: '2027년, 둘이서'
    }
  };

  /* ── Titles ─────────────────────────────────────────────────────────── */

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

  /* ── Element text ───────────────────────────────────────────────────── */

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

  /* ── Free teaser ────────────────────────────────────────────────────── */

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

  /* ── Paid report ────────────────────────────────────────────────────── */

  function buildReport(facts, lang) {
    return lang === 'ko' ? buildReportKo(facts) : buildReportEn(facts);
  }

  function buildReportEn(facts) {
    var a = facts.a, b = facts.b;
    var archA = Reading.archetype(a.stem), archB = Reading.archetype(b.stem);
    var themeA = Reading.yearTheme(a.stem), themeB = Reading.yearTheme(b.stem);
    var yearA = Reading.dayBranchText(a.branch), yearB = Reading.dayBranchText(b.branch);
    var viewSee = VIEW[facts.tenGod.bSeesA.key];
    var viewRead = VIEW[facts.tenGod.aSeesB.key];
    var dayType = facts.day.primary ? facts.day.primary.type : 'none';

    var chapters = [];

    /* Chapter 1 ─ How they actually see you */
    var ch1 = [];
    ch1.push('Compatibility in Saju is not a single feeling; it is a direction. Your Day Master is ' + a.stemHanja +
      ' (' + archA.name + ', ' + a.elementName + '); theirs is ' + b.stemHanja + ' (' + archB.name + ', ' + b.elementName +
      '). From their Day Master, yours is read as ' + facts.tenGod.bSeesA.en + ' (' + facts.tenGod.bSeesA.hanja + '). ' + viewSee.seenBy);
    ch1.push('The reverse reading matters just as much, because a relationship is two interpretations meeting. From your Day Master, theirs is ' +
      facts.tenGod.aSeesB.en + ' (' + facts.tenGod.aSeesB.hanja + '). ' + viewRead.readThem);
    ch1.push(DAY_PALACE[dayType]);
    ch1.push('What this pairing gives you is ' + viewSee.gift.charAt(0).toUpperCase() + viewSee.gift.slice(1) +
      ' What it asks you to watch is ' + viewSee.risk +
      ' The chart does not decide whether that is enough. It only tells you which muscle it needs.');
    if (!facts.a.strength || !facts.b.strength) ch1.push('');
    ch1.push(strengthNote(a, b));
    chapters.push({
      id: 'see',
      title: 'The Chemistry at a Glance',
      paras: ch1.filter(Boolean),
      preview: viewSee.hook
    });

    /* Chapter 2 ─ If you fall in love */
    var ch2 = [];
    ch2.push('You fall in love at different speeds, and that is the first practical fact. ' + archA.name +
      ' ' + TEMPO[a.element][a.polarity === 'Yang' ? 'yang' : 'yin'] + ' ' + archB.name + ' ' +
      TEMPO[b.element][b.polarity === 'Yang' ? 'yang' : 'yin']);
    ch2.push(tempoAdvice(a, b));
    ch2.push('When you fall in love — ' + archA.love);
    ch2.push('When they fall in love — ' + archB.love);
    ch2.push('So when the two of you meet — ' + attraction(facts, archA, archB));
    chapters.push({
      id: 'fall',
      title: 'When You Fall in Love',
      paras: ch2,
      preview: 'You are ' + archA.keywords[0] + ', they are ' + archB.keywords[0] + ' — different ways of falling.'
    });

    var ch3 = [];
    ch3.push('Where it strains — ' + CONFLICT[dayType]);
    ch3.push('How you mend it — ' + REPAIR[dayType]);
    ch3.push('You also recover differently: ' + archA.name + ' needs ' + RECOVERY[a.element] + ', ' + archB.name +
      ' needs ' + RECOVERY[b.element] + '. A repair that works for one of you is only half a repair.');
    ch3.push(facts.stem.type === 'clash'
      ? 'Tempers rise fastest between you, because the Day Masters clash. Agree on one rule: thirty minutes of silence before the volume goes up. Those thirty minutes usually remove half the fight.'
      : facts.stem.type === 'combine'
        ? 'The easier you talk, the easier it is to assume you already understand each other. One sentence of confirmation beats “they will know”.'
        : 'This is not a loud clash, which is why things can drift quietly. Put one honest conversation a month on the calendar.');
    chapters.push({
      id: 'fight',
      title: 'Where You Clash, How You Mend',
      paras: ch3,
      preview: CONFLICT[dayType].split('. ')[0] + '.'
    });

    /* Chapter 3 ─ 2027 together */
    var ch4 = [];
    ch4.push('2027 is 丁未, yin fire on the Goat, and it runs from ' + Reading.YEAR_2027.startText + ' to ' +
      Reading.YEAR_2027.endText + '. The year reaches each chart through its Day Master and its day branch, so it reaches a couple twice. ' +
      'For ' + archA.name + ', 丁 is ' + themeA.god + ' — ' + themeA.headline.charAt(0).toLowerCase() + themeA.headline.slice(1) +
      ' For ' + archB.name + ', 丁 is ' + themeB.god + ' — ' + themeB.headline.charAt(0).toLowerCase() + themeB.headline.slice(1));
    ch4.push('On the day branches, where a couple feels the year first. You — ' +
      stripBullet(yearA.love) + ' Them — ' + stripBullet(yearB.love));
    var catA = yearCategory(yearA.tag), catB = yearCategory(yearB.tag);
    ch4.push(YEAR_TOGETHER[catA + '-' + catB] || YEAR_TOGETHER['neutral-neutral']);
    ch4.push(yearMove(catA, catB, archA, archB));
    chapters.push({
      id: 'year',
      title: 'Your 2027 Together',
      paras: ch4,
      preview: 'The Fire Goat reaches ' + archA.name + ' as ' + themeA.god + ' and ' + archB.name + ' as ' + themeB.god + '.'
    });

    return { chapters: chapters };
  }

  function stripBullet(s) { return String(s).replace(/^•\s*/, ''); }

  function strengthNote(a, b) {
    var words = { strong: 'well supported', balanced: 'balanced', delicate: 'lightly supported' };
    return 'Both charts carry their own weather: your Day Master is ' + words[a.strength] + ' and theirs is ' +
      words[b.strength] + '. In practice that means the one with the lighter support will need more recovery time, ' +
      'and the one with the heavier support will need to notice that without taking it personally.';
  }

  function tempoAdvice(a, b) {
    var speed = { 0: 2, 1: 4, 2: 1, 3: 3, 4: 2 };
    var gap = Math.abs(speed[a.element] - speed[b.element]);
    if (gap >= 2) {
      return 'The gap in tempo is the thing to name early. One of you decides by moving and the other decides by feeling it out, ' +
        'and each will read the other’s method as a verdict on their own. Agree a rule: the faster one waits one night before asking again, ' +
        'and the slower one answers with a time rather than a maybe.';
    }
    if (a.element === b.element) {
      return 'Your tempos are close enough to feel like agreement, which is a real gift — and a trap, because neither of you will be the brake. ' +
        'Build one outside the relationship: a friend, a deadline, a shared rule that slows you both down when it matters.';
    }
    return 'Your tempos are close enough to work without a translator. The usual failure here is not pace but assumption: ' +
      'you move at similar speeds, so you assume you want the same destination. Check that out loud once a year.';
  }

  function attraction(facts, archA, archB) {
    var st = facts.stem.type;
    var give = facts.elements.dmRelation.type === 'gives'
      ? 'Add to that the direction of the elements: your ' + facts.a.elementName + ' feeds their ' + facts.b.elementName +
        ', so your attention actually lands as nourishment for them.'
      : facts.elements.dmRelation.type === 'receives'
        ? 'And the elements run toward you: their ' + facts.b.elementName + ' feeds your ' + facts.a.elementName +
          ', which is why their company can feel like being topped up.'
        : facts.elements.dmRelation.type === 'same'
          ? 'With the same element on both sides, what attracts you is recognition rather than contrast — you see your own instincts in a different body.'
          : facts.elements.dmRelation.type === 'controls'
            ? 'The element line runs as control — your ' + facts.a.elementName + ' over their ' + facts.b.elementName +
              ' — which in a relationship reads as influence. Use it as direction, not as correction.'
            : 'The element line runs as control from their side — their ' + facts.b.elementName + ' over your ' + facts.a.elementName +
              ' — which is why their judgement can land harder than anyone else’s.';
    var core;
    if (st === 'combine') {
      core = 'The Day Master stems combine, the classical magnet. Conversation runs long, silences are comfortable, and there is the small uncanny sense of having met before. ' +
        'Attraction here is not effortful; the work is what happens after the novelty settles.';
    } else if (st === 'clash') {
      core = 'The Day Master stems clash, which is the chart’s description of friction that reads as chemistry. You will disagree about how to say things more often than about what you want. ' +
        'The pull is genuine, and so is the static; neither cancels the other.';
    } else if (st === 'same') {
      core = 'The two Day Masters are identical, so you understand each other’s defaults without translation — including exactly where to press. ' +
        'Attraction is recognition first and mystery almost never, which some people find restful and others find claustrophobic.';
    } else {
      core = 'The Day Master stems neither combine nor clash, so the attraction is built rather than sparked: you become compelling to each other through shared time, humour and reliability. ' +
        'That is slower and, statistically, less likely to burn out.';
    }
    return core + ' ' + give + ' With ' + archA.name + ' and ' + archB.name + ' together, the first thing others notice is ' +
      (facts.day.primary && facts.day.primary.type === 'combine'
        ? 'how naturally you operate as a pair.'
        : facts.day.primary && facts.day.primary.type === 'clash'
          ? 'how much energy moves between you, even when you disagree.'
          : 'that you are clearly paying attention to each other.') ;
  }

  function attractionPreview(facts) {
    var st = facts.stem.type;
    if (st === 'combine') return 'a magnet, made of conversation and the sense of having met before';
    if (st === 'clash') return 'friction that reads as chemistry';
    if (st === 'same') return 'recognition before mystery';
    return 'attraction built out of shared time rather than a spark';
  }

  function yearMove(catA, catB, archA, archB) {
    var both = catA + '-' + catB;
    var base = 'Concretely, for 2027: ';
    if (both === 'forward-forward') {
      return base + 'put one shared decision on the calendar before April — not a feeling, a date and a form to sign, a trip to book, a room to look at. ' +
        'The year rewards the version of you that moves while the ground is soft.';
    }
    if (both === 'friction-friction') {
      return base + 'protect one weekly ritual that has nothing to do with either of your ambitions — the same meal, the same walk, the same two hours. ' +
        'In a pressured year, the relationship survives on infrastructure, not on intensity.';
    }
    if (both === 'forward-friction' || both === 'friction-forward' || both === 'forward-neutral' || both === 'neutral-forward') {
      return base + 'let the one the year is feeding lead the shared plan, and give the other an explicit job in it. ' +
        'Equal effort is not the same as equal roles, and 2027 will reward a clear division.';
    }
    if (both === 'friction-neutral' || both === 'neutral-friction') {
      return base + 'agree in December what the pressured one will drop in 2027, before the year decides for them. ' +
        'A voluntary cut is a choice; an involuntary one feels like a loss.';
    }
    return base + 'choose the one thing you want the year to be about as a couple, write it down, and review it in June. ' +
      'With no external push, a shared intention is the only engine this year offers.';
  }

  /* ── Korean composition helpers ─────────────────────────────────────── */

  var EL_KO = ['목', '화', '토', '금', '수'];

  // Particles (조사) and list conjunctions come from josa.js, which reads the
  // final consonant of the word it follows: 목이 / 화가, 목과 화, 칠살로.

  function dmTextKo(type, ea, eb) {
    if (type === 'same') return '두 사람 다 ' + josa(EL_KO[ea], '이라서', '라서') + ', 같은 기운이 다른 몸에 들어간 셈입니다.';
    if (type === 'gives') return '당신의 ' + josa(EL_KO[ea], '이', '가') + ' 상대의 ' + josa(EL_KO[eb], '을', '를') + ' 살려 줍니다.';
    if (type === 'receives') return '상대의 ' + josa(EL_KO[eb], '이', '가') + ' 당신의 ' + josa(EL_KO[ea], '을', '를') + ' 살려 줍니다.';
    if (type === 'controls') return '당신의 ' + josa(EL_KO[ea], '이', '가') + ' 상대의 ' + josa(EL_KO[eb], '을', '를') + ' 제어합니다.';
    return '상대의 ' + josa(EL_KO[eb], '이', '가') + ' 당신의 ' + josa(EL_KO[ea], '을', '를') + ' 제어합니다.';
  }

  function relationKo(type) {
    return { combine: '육합', half: '반합', clash: '충', punish: '형', break: '파', harm: '해', same: '같은 지지' }[type] || '각도 없음';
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

  function tempoAdviceKo(a, b) {
    var speed = { 0: 2, 1: 4, 2: 1, 3: 3, 4: 2 };
    var gap = Math.abs(speed[a.element] - speed[b.element]);
    if (gap >= 2) {
      return '속도의 차이는 일찍 이름을 붙여야 합니다. 한 사람은 움직이며 정하고, 다른 사람은 느껴 보며 정합니다. 각자는 상대의 방식을 자기 방식에 대한 판정으로 읽습니다. 규칙을 하나 정하세요. 빠른 쪽은 다시 묻기 전에 하룻밤 기다리고, 느린 쪽은 어쩌면 대신 시간을 말합니다.';
    }
    if (a.element === b.element) {
      return '속도가 비슷해 합의처럼 느껴집니다. 진짜 선물이고, 동시에 함정입니다. 둘 다 브레이크가 되지 않습니다. 관계 밖의 브레이크 — 친구, 마감, 둘을 느리게 만드는 공동 규칙 — 을 하나 만드세요.';
    }
    return '속도가 비슷해 통역 없이도 됩니다. 문제는 속도가 아니라 일상입니다. 비슷한 속도로 움직이니 목적지도 같다고 가정하게 됩니다. 일 년에 한 번은 소리 내어 확인하세요.';
  }

  function attractionKo(facts, archA, archB) {
    var st = facts.stem.type;
    var rel = facts.elements.dmRelation.type;
    var give = rel === 'gives' ? '여기에 오행의 방향이 더해집니다. 당신의 ' + josa(EL_KO[facts.a.element], '이', '가') + ' 상대의 ' + josa(EL_KO[facts.b.element], '을', '를') + ' 살리므로, 당신의 관심이 실제로 영양으로 닿습니다.'
      : rel === 'receives' ? '오행은 당신 쪽으로 흐릅니다. 상대의 ' + josa(EL_KO[facts.b.element], '이', '가') + ' 당신의 ' + josa(EL_KO[facts.a.element], '을', '를') + ' 살려서, 상대와 있으면 채워지는 느낌이 납니다.'
      : rel === 'same' ? '같은 오행이 양쪽에 있어 끌리는 것은 대비가 아니라 인식입니다. 다른 몸에서 자기 본능을 봅니다.'
      : rel === 'controls' ? '오행은 당신의 ' + EL_KO[facts.a.element] + '에서 상대의 ' + josa(EL_KO[facts.b.element], '으로', '로') + ' 향합니다. 관계에서는 영향력으로 읽힙니다. 교정이 아니라 방향으로 쓰세요.'
      : '오행은 상대의 ' + EL_KO[facts.b.element] + '에서 당신의 ' + josa(EL_KO[facts.a.element], '으로', '로') + ' 향합니다. 그래서 상대의 판단이 누구보다 세게 닿습니다.';
    var core;
    if (st === 'combine') core = '일간의 천간이 합합니다. 고전의 자석입니다. 대화가 길어지고 침묵이 편하고, 어디서 만난 것 같은 작은 느낌이 있습니다. 끌림은 애쓰지 않아도 오고, 일은 새로움이 가라앉은 뒤에 시작됩니다.';
    else if (st === 'clash') core = '천간이 충합니다. 마찰이 화학작용으로 읽히는 조합입니다. 무엇을 원하는지보다 어떻게 말하는지에서 더 자주 부딪힙니다. 끌림은 진짜고 정전기도 진짜입니다. 어느 쪽도 다른 쪽을 취소하지 않습니다.';
    else if (st === 'same') core = '두 일간이 같아 통역 없이 서로의 기본값을 이해합니다. 어디를 누르면 아픈지도 압니다. 끌림은 신비가 아니라 인식이라서, 어떤 사람에게는 편안하고 어떤 사람에게는 답답합니다.';
    else core = '천간이 합하지도 충하지도 않아 끌림은 튀는 것이 아니라 쌓이는 것입니다. 함께한 시간과 유머와 신뢰로 서로에게 매력적이 됩니다. 느리고, 통계적으로 덜 타 버립니다.';
    return core + ' ' + give + ' ' + josa(archA.name, '과', '와') + ' ' + josa(archB.name, '이', '가') + ' 함께 있을 때 다른 사람들이 먼저 알아채는 것은 ' +
      (facts.day.primary && facts.day.primary.type === 'combine' ? '둘이 얼마나 자연스럽게 한 팀처럼 움직이는지입니다.'
        : facts.day.primary && facts.day.primary.type === 'clash' ? '의견이 다를 때도 둘 사이에 얼마나 많은 에너지가 흐르는지입니다.'
        : '두 사람이 서로를 분명히 신경 쓰고 있다는 점입니다.');
  }

  function yearMoveKo(catA, catB) {
    var both = catA + '-' + catB;
    var base = '2027년에 구체적으로: ';
    if (both === 'forward-forward') return base + '공유할 결정 하나를 4월 전에 달력에 올리세요. 감정이 아니라 날짜와 서류, 예약, 방을 보러 가는 일입니다. 땅이 부드러울 때 움직이는 쪽을 해가 보상합니다.';
    if (both === 'friction-friction') return base + '둘의 야심과 무관한 주간 의식 하나를 지키세요. 같은 식사, 같은 산책, 같은 두 시간. 압박이 센 해에는 관계가 강도가 아니라 인프라로 살아남습니다.';
    if (both === 'forward-friction' || both === 'friction-forward' || both === 'forward-neutral' || both === 'neutral-forward') return base + '해가 힘을 실어 주는 사람이 공동 계획을 이끌게 하고, 다른 사람에게 명시적인 역할을 주세요. 같은 노력과 같은 역할은 다릅니다. 2027년은 분명한 분업을 보상합니다.';
    if (both === 'friction-neutral' || both === 'neutral-friction') return base + '12월에, 압박받는 사람이 2027년에 무엇을 내려놓을지 미리 정하세요. 해가 정하기 전에. 스스로 자르면 선택이고, 떠밀려 자르면 상실입니다.';
    return base + '올해 둘로서 하고 싶은 일 하나를 골라 적고, 6월에 다시 보세요. 외부의 밀어냄이 없으면 공유한 의도가 이 해의 유일한 엔진입니다.';
  }

  function buildReportKo(facts) {
    var a = facts.a, b = facts.b;
    var archA = Reading.archetype(a.stem, 'ko'), archB = Reading.archetype(b.stem, 'ko');
    var themeA = Reading.yearTheme(a.stem, 'ko'), themeB = Reading.yearTheme(b.stem, 'ko');
    var yearA = Reading.dayBranchText(a.branch, 'ko'), yearB = Reading.dayBranchText(b.branch, 'ko');
    var see = KO.view[facts.tenGod.bSeesA.key], read = KO.view[facts.tenGod.aSeesB.key];
    var dayType = facts.day.primary ? facts.day.primary.type : 'none';
    var chapters = [];

    var ch1 = [];
    ch1.push('궁합은 점수로 재는 것이 아니라, 두 사람이 서로를 어떻게 읽는지의 문제입니다. 당신의 일간은 ' + a.stemHanja + '(' + archA.name + ', ' + EL_KO[a.element] +
      '), 상대는 ' + b.stemHanja + '(' + archB.name + ', ' + EL_KO[b.element] + ')입니다. 상대 일간에서 당신은 ' +
      facts.tenGod.bSeesA.ko + '(' + facts.tenGod.bSeesA.hanja + ')' + Josa.part(facts.tenGod.bSeesA.ko, '으로', '로') + ' 읽힙니다. ' + see.seenBy);
    ch1.push('반대 독법도 똑같이 중요합니다. 관계는 두 해석이 만나는 일이니까요. 당신 일간에서 상대는 ' + facts.tenGod.aSeesB.ko +
      '(' + facts.tenGod.aSeesB.hanja + ')입니다. ' + read.readThem);
    ch1.push(KO.dayPalace[dayType]);
    ch1.push('이 조합의 선물은 ' + see.gift.replace(/\.$/, '') + '입니다. 조심할 것은 ' + see.risk.replace(/\.$/, '') +
      '입니다. 사주가 “충분하다”거나 “부족하다”고 정해 주지는 않습니다. 어떤 힘을 함께 길러야 하는지만 알려 줍니다.');
    ch1.push('두 사주는 각자의 날씨를 가집니다. 당신의 일간은 ' +
      ({ strong: '든든히 지지받고', balanced: '고르게 균형 잡혔고', delicate: '가볍게 지지받고' }[a.strength]) + ', 상대는 ' +
      ({ strong: '든든히 지지받습니다', balanced: '고르게 균형 잡혔습니다', delicate: '가볍게 지지받습니다' }[b.strength]) + '. ' +
      '그래서 지지가 가벼운 쪽은 회복 시간이 더 필요하고, 무거운 쪽은 그것을 개인적인 일로 받지 않고 알아차려야 합니다.');
    chapters.push({ id: 'see', title: KO.chapters.see, paras: ch1, preview: see.hook });

    var ch2 = [];
    ch2.push('사랑에 빠지는 방식부터 다릅니다. ' + josa(archA.name, '은', '는') + ' ' +
      KO.tempo[a.element][a.polarity === 'Yang' ? 'yang' : 'yin'] + ' ' + josa(archB.name, '은', '는') + ' ' +
      KO.tempo[b.element][b.polarity === 'Yang' ? 'yang' : 'yin']);
    ch2.push(tempoAdviceKo(a, b));
    ch2.push('당신이 사랑에 빠지면 — ' + archA.love);
    ch2.push('상대가 사랑에 빠지면 — ' + archB.love);
    ch2.push('그래서 두 사람이 만나면 — ' + attractionKo(facts, archA, archB));
    chapters.push({
      id: 'fall', title: KO.chapters.fall, paras: ch2,
      preview: '당신은 ' + archA.keywords[0] + ', 상대는 ' + archB.keywords[0] + ' — 사랑에 빠지는 방식부터 다릅니다.'
    });

    var ch3 = [];
    ch3.push('부딪히는 지점 — ' + KO.conflict[dayType]);
    ch3.push('화해 공식 — ' + KO.repair[dayType]);
    ch3.push('회복하는 방식도 다릅니다. ' + josa(archA.name, '은', '는') + ' ' + josa(KO.recovery[a.element], '이', '가') + ' 필요하고, ' +
      josa(archB.name, '은', '는') + ' ' + josa(KO.recovery[b.element], '이', '가') + ' 필요합니다. 한 사람에게만 통하는 화해는 반쪽짜리입니다.');
    ch3.push(facts.stem.type === 'clash'
      ? '두 사람은 말의 온도가 특히 쉽게 올라갑니다. 천간이 충하는 사이니까요. 목소리가 커지기 전에 30분을 멈추는 규칙 하나만 정해 두세요. 그 30분이 대개 싸움의 절반을 줄입니다.'
      : facts.stem.type === 'combine'
        ? '말이 잘 통하는 사이일수록, 통할 거라고 넘겨짚는 순간이 위험합니다. “알아서 하겠지” 대신 한 문장으로 확인하는 습관이 싸움을 미리 막습니다.'
        : '크게 부딪히는 각도는 아니지만, 쌓아 두면 조용히 멀어집니다. 한 달에 한 번은 불편한 얘기를 꺼내는 자리를 정해 두세요.');
    chapters.push({
      id: 'fight', title: KO.chapters.fight, paras: ch3,
      preview: KO.conflict[dayType].split('. ')[0] + '.'
    });

    var ch4 = [];
    ch4.push('2027년은 丁未, 염소 위의 음화이고 ' + Reading.KO.year.startText + '부터 ' + Reading.KO.year.endText +
      '까지입니다. 해는 각 사주의 일간과 일지를 통해 오므로, 커플에게는 두 번 옵니다. ' + archA.name + '에게 丁은 ' + themeA.god +
      ' — ' + themeA.headline + ' ' + archB.name + '에게는 ' + themeB.god + ' — ' + themeB.headline);
    ch4.push('커플이 해를 가장 먼저 느끼는 곳은 일지입니다. 당신 — ' + stripBullet(yearA.love) + ' 상대 — ' + stripBullet(yearB.love));
    var catA = yearCategory(yearA.tag), catB = yearCategory(yearB.tag);
    ch4.push(KO.yearTogether[catA + '-' + catB] || KO.yearTogether['neutral-neutral']);
    ch4.push(yearMoveKo(catA, catB));
    chapters.push({
      id: 'year', title: KO.chapters.year, paras: ch4,
      preview: '화염소는 ' + archA.name + '에게 ' + josa(themeA.god, '으로', '로') + ', ' + archB.name + '에게 ' + josa(themeB.god, '으로', '로') + ' 옵니다.'
    });

    return { chapters: chapters, lang: 'ko' };
  }

  return {
    VIEW: VIEW,
    KO: KO,
    DAY_PALACE: DAY_PALACE,
    TEMPO: TEMPO,
    CONFLICT: CONFLICT,
    REPAIR: REPAIR,
    titleOf: titleOf,
    synergy: synergy,
    elementChips: elementChips,
    freeTeaser: freeTeaser,
    buildReport: buildReport
  };
});
