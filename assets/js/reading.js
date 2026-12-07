/*!
 * reading.js — the free interpretation layer.
 *
 * Only what a visitor may see before paying lives here: the ten Day Master
 * archetypes (name, essence, keywords, personality, strengths, shadow, the
 * love summary the free page quotes), the 2027 year theme, the twelve day-branch
 * headlines and the free teaser that the result page prints.
 *
 * The paid chapters are NOT in this file and are not in any other file under
 * assets/js/. They are built on the server (netlify/functions/lib/reading.js)
 * and arrive only after the access code has been verified — see
 * netlify/functions/unlock.js. If you are reading this file in DevTools: yes,
 * that is the whole point.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Reading = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ── Day Master archetypes: the free personality reading ─────────────── */

  var ARCHETYPES = {
    "0": {
      "name": "The Cedar",
      "essence": "You grow toward the light in a straight line. People read you as steady and principled, the one who takes responsibility before anyone assigns it.",
      "keywords": [
        "Upright",
        "Ambitious",
        "Principled"
      ],
      "personality": "Yang Wood is the trunk, not the branch. You think in decades rather than weeks, you prefer a clear hierarchy to a vague one, and you would rather be respected than liked. Your growth is vertical: you build depth in one place instead of spreading thin across many. That gives you unusual staying power — and an equally unusual reluctance to bend when bending is the smarter move.",
      "strengths": [
        "You set a direction and other people organise around it.",
        "You recover slowly but completely; setbacks rarely change your course."
      ],
      "shadow": "Pride disguised as principle. You can mistake \"I have always done it this way\" for integrity, and you rarely ask for help until the situation is already serious.",
      "love": "You love by building — a home, a plan, a future with a roof on it. You need a partner who has their own spine, because you lose respect for anyone who only agrees with you."
    },
    "1": {
      "name": "The Vine",
      "essence": "You find the way through, around, or under. Soft where the Cedar is rigid, you survive conditions that break stronger things.",
      "keywords": [
        "Adaptable",
        "Perceptive",
        "Persistent"
      ],
      "personality": "Yin Wood is climbing, negotiating, patient growth. You read a room before you speak in it, and you rarely announce your ambition — you simply keep moving toward it. People underestimate your persistence because it looks like flexibility. In fact it is the same thing: you do not need the door to open if there is a window.",
      "strengths": [
        "You adapt without losing the goal.",
        "You make people comfortable, which quietly gives you access to everything."
      ],
      "shadow": "You can bend so often that you forget what you wanted. Indecision, people-pleasing, and a resentment you never say out loud are the usual costs.",
      "love": "You attach through small, repeated attentions rather than declarations. You need warmth and patience, and a partner who notices what you do without being asked."
    },
    "2": {
      "name": "The Sun",
      "essence": "You warm the room you walk into. Yang Fire is visibility itself — open, generous, and constitutionally unable to hide what it feels.",
      "keywords": [
        "Radiant",
        "Generous",
        "Direct"
      ],
      "personality": "You are built to be seen. Your instincts are generous — you give attention, credit and energy freely — and your presence tends to organise a group without anyone deciding that it should. What people sometimes miss is how much of your confidence is a decision rather than a feeling. You perform warmth because you believe in it, and afterwards you are tired.",
      "strengths": [
        "You give a group its centre of gravity.",
        "You are brave in public in a way most people are not."
      ],
      "shadow": "Burnout and pride. You can promise more than your energy can deliver, and you take silence as rejection more sharply than you admit.",
      "love": "You love openly and want to be admired, not just loved. A partner who is proud of you in public and honest with you in private is the combination that keeps you."
    },
    "3": {
      "name": "The Candle",
      "essence": "Your light is small and precise, and it matters most in the dark. Yin Fire is intimacy, attention, and a warmth that is offered rather than broadcast.",
      "keywords": [
        "Intuitive",
        "Focused",
        "Private"
      ],
      "personality": "You are the person others come to at 1 a.m. You notice what is not being said, you remember small details, and your care is specific rather than general. Unlike the Sun, you do not need a crowd — you need the right two or three people. That focus is your gift, and also why being overlooked cuts deeper than you let on.",
      "strengths": [
        "You make people feel genuinely known.",
        "You can concentrate on one thing with a rare, quiet intensity."
      ],
      "shadow": "Anxiety and overthinking. You replay conversations, read meaning into small signals, and can withdraw instead of saying that something hurt.",
      "love": "You love privately and completely. You need someone who treats your sensitivity as information rather than as a problem, and who says what they mean."
    },
    "4": {
      "name": "The Mountain",
      "essence": "You are the thing that does not move. Yang Earth is reliability made visible — people build their plans on you and assume you will still be there.",
      "keywords": [
        "Steady",
        "Reliable",
        "Protective"
      ],
      "personality": "You think before you speak and commit before you promise. Your steadiness is not passivity: mountains hold their shape against weather, and you have a quiet stubbornness that outlasts most arguments. You carry a lot for other people, often without being asked, and you are famously bad at saying that the weight is heavy.",
      "strengths": [
        "You are the person a group actually relies on.",
        "You finish things, including the boring middle part."
      ],
      "shadow": "You can confuse endurance with progress. Change arrives late for you, and by the time you accept it you have sometimes already paid for the delay.",
      "love": "You show love by showing up — practically, repeatedly, without announcement. You need a partner who reads actions rather than waits for words."
    },
    "5": {
      "name": "The Field",
      "essence": "You make things grow. Yin Earth is cultivated ground — patient, practical, and quietly generous with what it produces.",
      "keywords": [
        "Nurturing",
        "Practical",
        "Accommodating"
      ],
      "personality": "You are the person who notices that someone has not eaten. Your care is practical rather than sentimental: you fix, arrange, feed, and follow up. You adapt to the people around you so smoothly that they often do not realise how much of the shape of the day was your doing. The cost is that your own preferences can go unrecorded for years.",
      "strengths": [
        "You make a place feel workable.",
        "You are trusted because you remember the details that make trust real."
      ],
      "shadow": "Boundaries. You absorb other people’s problems, worry about outcomes you cannot control, and then feel resentful when no one notices the cost.",
      "love": "You love domestically and deeply. You need reciprocity — someone who asks what you need before you have already arranged their life."
    },
    "6": {
      "name": "The Blade",
      "essence": "You cut to it. Yang Metal is decision, edge, and the courage to end something that has already finished.",
      "keywords": [
        "Decisive",
        "Bold",
        "Loyal"
      ],
      "personality": "You are direct, and you would rather be useful than pleasant. When a situation is unclear you instinctively move toward it — you are the one who says the thing in the meeting that everyone was circling. Your loyalty is fierce and specific: you will go to war for your people, and you expect the same clarity back.",
      "strengths": [
        "You decide, and you decide in time.",
        "You have a moral edge that does not bend for convenience."
      ],
      "shadow": "Bluntness and impatience. You can cut a person down while believing you are only cutting the problem, and you rarely notice the difference until later.",
      "love": "You are protective and direct. You need a partner who does not flinch at honesty, and who understands that your criticism is usually a form of attention."
    },
    "7": {
      "name": "The Jewel",
      "essence": "You have standards, and they are visible. Yin Metal is precision, taste, and the kind of value that only shows itself under the right light.",
      "keywords": [
        "Refined",
        "Sensitive",
        "Exacting"
      ],
      "personality": "You notice the flaw before you notice the whole. That makes you excellent at quality and hard on yourself: your inner critic speaks fluent perfectionism. You are selective with people, and being chosen by you means something because you do not choose easily. Your sensitivity is not fragility — it is resolution.",
      "strengths": [
        "You raise the standard of anything you touch.",
        "You can see what is wrong with a thing in the first ten seconds."
      ],
      "shadow": "Perfectionism and pride. You can withhold work, warmth, or forgiveness because the version in your head was better than any version reality allows.",
      "love": "You are romantic and selective. You need appreciation that is specific — not \"you look nice\" but what, exactly, they noticed."
    },
    "8": {
      "name": "The Ocean",
      "essence": "You are larger than the container. Yang Water is movement, depth, and a curiosity that does not fit inside one life.",
      "keywords": [
        "Expansive",
        "Restless",
        "Wise"
      ],
      "personality": "You think in systems and feel in waves. You are interested in almost everything, which makes you excellent company and occasionally hard to pin down. People come to you for perspective because you can hold a bigger frame than they can. The risk is that the horizon keeps moving, and you can leave before you have finished what you started.",
      "strengths": [
        "You see the whole system, not just your part of it.",
        "You adapt to new environments faster than almost anyone."
      ],
      "shadow": "Scattering and escape. You can commit to the idea of something and then quietly slip out when it becomes routine.",
      "love": "You need freedom and depth at the same time. A partner who tries to dam you will lose you; one who swims with you will never be bored."
    },
    "9": {
      "name": "The Rain",
      "essence": "You arrive quietly and change everything. Yin Water is sensitivity, imagination, and a kindness that asks for very little in return.",
      "keywords": [
        "Perceptive",
        "Gentle",
        "Imaginative"
      ],
      "personality": "You feel the weather of a room before anyone speaks. Your imagination is vivid and your inner life is much larger than what you show; you often know what someone is going to say before they say it. Because you absorb atmosphere so easily, you need more solitude than most people to hear your own thoughts.",
      "strengths": [
        "You understand people at a level they rarely have to explain.",
        "You bring a calm that lowers the temperature of a conflict."
      ],
      "shadow": "Avoidance and melancholy. You can drift rather than decide, and disappear into your own head instead of saying the difficult sentence.",
      "love": "You love with deep empathy and a fear of being a burden. You need someone steady enough that your sensitivity can rest instead of performing."
    }
  };

  var ARCHETYPES_KO = {
    "0": {
      "name": "삼나무",
      "essence": "한번 방향을 정하면 몇 년을 같은 자리로 밀고 나갑니다. 주변은 당신을 쉽게 흔들리지 않는 사람으로 봅니다.",
      "keywords": [
        "뚝심",
        "목표",
        "원칙"
      ],
      "personality": "크게 자라는 나무는 가지를 넓히기 전에 줄기를 먼저 세웁니다. 당신도 그래서 몇 주짜리 요령보다 몇 년짜리 계획이 편하고, 애매한 서열보다 분명한 규칙이 마음에 듭니다. 인정받고 싶은 마음은 있지만, 그것 때문에 기준을 굽히지는 않습니다. 대신 방향을 틀어야 할 때 몸이 잘 안 돌아가는 게 약점입니다.",
      "strengths": [
        "목표를 세우면 사람들이 그 뒤를 따릅니다.",
        "넘어져도 결국 일어나 다시 걷습니다."
      ],
      "shadow": "원칙이라는 이름의 고집. “원래 이렇게 해 왔다”를 신념으로 착각하기 쉽고, 힘들어도 도움을 잘 청하지 않습니다.",
      "love": "사랑을 집 짓는 일처럼 합니다. 함께 살 그림을 먼저 그리고, 그 그림에 자기 몫이 분명한 사람을 좋아합니다. 고개만 끄덕이는 사람에게는 금세 흥미를 잃습니다."
    },
    "1": {
      "name": "덩굴",
      "essence": "곧은 나무가 부러질 때 휘는 덩굴은 살아남습니다. 돌아가는 길을 먼저 찾는 사람입니다.",
      "keywords": [
        "유연",
        "눈치",
        "끈기"
      ],
      "personality": "앞에 나서기보다 분위기를 먼저 읽습니다. 하고 싶은 일이 있어도 크게 선언하지 않고 조용히 한 걸음씩 그쪽으로 움직입니다. 부드러워 보여서 사람들이 당신의 끈기를 자주 과소평가합니다. 다만 자주 굽히다 보면 내가 원래 뭘 원했는지 잊어버리기 쉽습니다.",
      "strengths": [
        "목표를 잃지 않으면서 방법을 바꿉니다.",
        "사람을 편하게 만들어 어디서든 자연스럽게 들어갑니다."
      ],
      "shadow": "눈치를 보다가 속마음을 삼키고, 그 서운함이 나중에 한꺼번에 터집니다.",
      "love": "큰 선언보다 작고 반복되는 관심으로 다가갑니다. 말보다 행동으로 챙겨 주는 사람, 시키지 않아도 먼저 알아봐 주는 사람에게 마음이 열립니다."
    },
    "2": {
      "name": "태양",
      "essence": "들어서는 방의 온도를 바꾸는 사람입니다. 기분이 얼굴에 그대로 드러납니다.",
      "keywords": [
        "존재감",
        "너그러움",
        "직진"
      ],
      "personality": "관심과 에너지를 아끼지 않습니다. 누가 시키지 않아도 자연스럽게 무리의 중심이 됩니다. 사람들이 잘 모르는 건, 그 자신감의 상당 부분이 기분이 아니라 결심이라는 점입니다. 따뜻하게 베푸는 만큼 뒤에서 혼자 지칩니다.",
      "strengths": [
        "어느 모임이든 중심을 잡아 줍니다.",
        "남들이 망설이는 순간에 먼저 나서는 용기가 있습니다."
      ],
      "shadow": "에너지가 남아 있는 줄 알고 약속을 잡았다가 탈진합니다. 답장이 없는 걸 거절로 받아들이며 상처도 크게 받습니다.",
      "love": "좋아하면 숨기지 못합니다. 연애를 숨기지 않고 공개적으로 자랑스러워해 주는 사람에게 마음이 갑니다. 다만 존중받지 못한다고 느끼면 금세 식습니다."
    },
    "3": {
      "name": "촛불",
      "essence": "작지만 정확한 빛 같은 사람입니다. 어두운 방에서 가장 쓸모가 있습니다.",
      "keywords": [
        "직관",
        "집중",
        "다정함"
      ],
      "personality": "말하지 않은 것을 먼저 알아챕니다. 작은 디테일을 기억하고 배려가 구체적입니다. 사람이 많아야 편한 타입이 아니라, 마음 맞는 두세 명이면 충분합니다. 그 집중력이 재능이지만, 정작 자신을 알아봐 주지 않을 때 유난히 아픈 이유이기도 합니다.",
      "strengths": [
        "“내 얘기를 진짜로 들어줬다”는 느낌을 줍니다.",
        "한 가지에 조용히, 오래, 깊게 몰입합니다."
      ],
      "shadow": "생각이 많아 밤에 대화를 되감습니다. 상처를 말하기보다 조용히 물러나고, 그 침묵이 오해를 만듭니다.",
      "love": "조용하지만 깊게 사랑합니다. 예민함을 문제가 아니라 정보로 받아 주고, 말한 것을 지키는 사람 곁에서 편안해집니다."
    },
    "4": {
      "name": "산",
      "essence": "쉽게 흔들리지 않는 사람입니다. 사람들이 당신 위에 계획을 세우고, 당신이 그 자리에 있을 거라고 믿습니다.",
      "keywords": [
        "든든함",
        "신뢰",
        "묵직함"
      ],
      "personality": "말하기 전에 생각하고, 약속하기 전에 마음을 정합니다. 무뚝뚝해 보이지만 속은 깊고, 한번 정한 것은 쉽게 바꾸지 않습니다. 부탁받지 않아도 일을 떠안는 편인데, 무겁다고 말하는 데는 유난히 서툽니다.",
      "strengths": [
        "결국 사람들이 의지하게 되는 사람입니다.",
        "재미없는 중간 과정을 끝까지 해냅니다."
      ],
      "shadow": "버티는 것을 진전이라고 착각합니다. 바꿔야 할 때를 놓치고, 늦게 바꾸느라 더 큰 비용을 치를 수 있습니다.",
      "love": "말보다 꾸준함으로 사랑을 보여 줍니다. 고백을 재촉하기보다 행동을 읽어 주는 사람과 잘 맞습니다."
    },
    "5": {
      "name": "들판",
      "essence": "곁에 있는 사람을 실제로 자라게 하는 사람입니다. 말보다 손이 먼저 나갑니다.",
      "keywords": [
        "실용",
        "포용",
        "살림"
      ],
      "personality": "누가 밥을 못 먹었는지 먼저 알아챕니다. 배려가 말이 아니라 행동입니다. 고쳐 주고, 챙겨 주고, 다시 물어봅니다. 주변 사람이 당신 덕에 하루가 굴러가는데, 정작 당신 취향은 몇 년째 기록되지 않는 경우가 많습니다.",
      "strengths": [
        "어떤 자리든 일이 돌아가게 만듭니다.",
        "신뢰를 만드는 사소한 디테일을 기억합니다."
      ],
      "shadow": "남의 문제를 내 문제처럼 떠안고, 정작 고마움을 못 받으면 서운해합니다. 경계를 긋는 연습이 필요합니다.",
      "love": "사랑을 살림처럼 합니다. 매일 챙기고 돌보는 쪽. 다만 내가 뭘 원하는지 먼저 물어봐 주는 사람이 곁에 있어야 오래 갑니다."
    },
    "6": {
      "name": "칼날",
      "essence": "복잡한 것을 한 번에 자릅니다. 결정해야 할 때 결정하는 사람입니다.",
      "keywords": [
        "결단",
        "직진",
        "의리"
      ],
      "personality": "직설적이고, 기분 좋은 사람보다 쓸모 있는 사람이 되고 싶어 합니다. 다들 빙빙 돌던 회의에서 결론을 꺼내는 쪽이 당신입니다. 내 사람에게는 끝까지 의리이고, 그만큼 같은 솔직함을 돌려받기를 바랍니다.",
      "strengths": [
        "미루지 않고 결정합니다.",
        "편하다고 기준을 굽히지 않는 단단함이 있습니다."
      ],
      "shadow": "문제만 자르려다 사람을 베기도 합니다. 말이 지나친 걸 한참 뒤에야 알아차립니다.",
      "love": "좋아하면 직진하고 지켜 줍니다. 돌려 말하지 않는 솔직함을 편하게 받아들이고, 잔소리가 관심의 다른 표현임을 아는 사람이 맞습니다."
    },
    "7": {
      "name": "보석",
      "essence": "기준이 높고 그 기준이 눈에 보이는 사람입니다. 좋은 것과 그럭저럭인 것의 차이를 압니다.",
      "keywords": [
        "정교함",
        "섬세",
        "기준"
      ],
      "personality": "전체를 보기 전에 흠이 먼저 눈에 들어옵니다. 덕분에 품질에는 강하고, 자신에게는 유난히 가혹합니다. 머릿속에 늘 완벽한 버전이 있어서 현실의 결과물이 초라해 보이기 쉽습니다. 사람을 가리는 편이라, 당신에게 선택받는 일은 쉬운 일이 아닙니다.",
      "strengths": [
        "손대는 것의 수준을 한 단계 끌어올립니다.",
        "뭐가 잘못됐는지 10초 안에 봅니다."
      ],
      "shadow": "완벽하지 않으면 시작도 못 합니다. 그 사이에 기회가 지나갑니다.",
      "love": "낭만적이고 까다롭습니다. “예쁘다”보다 “여기 이 부분이 좋다”처럼 구체적으로 알아봐 주는 사람에게 마음이 움직입니다."
    },
    "8": {
      "name": "바다",
      "essence": "그릇이 크고 지평선이 계속 움직이는 사람입니다. 한 곳에 담기지 않습니다.",
      "keywords": [
        "넓음",
        "호기심",
        "유연"
      ],
      "personality": "거의 모든 것에 흥미가 있어서 함께 있으면 즐겁습니다. 사람들이 조언을 구하는 건 당신이 남보다 큰 그림을 견딜 수 있기 때문입니다. 다만 지평선이 계속 움직여서, 끝내기 전에 다음으로 넘어가는 일이 잦습니다.",
      "strengths": [
        "내 몫이 아니라 전체 구조를 봅니다.",
        "새 환경에 누구보다 빨리 적응합니다."
      ],
      "shadow": "마음을 정해도 일상이 되면 조용히 빠져나옵니다. 도피가 반복되면 신뢰가 깎입니다.",
      "love": "자유와 깊이를 같이 원합니다. 붙잡으려는 사람에게는 금세 멀어지고, 같이 헤엄치는 사람에게는 지루할 틈을 안 줍니다."
    },
    "9": {
      "name": "비",
      "essence": "조용히 도착해서 모든 것을 적시는 사람입니다. 말 없이 분위기를 바꿉니다.",
      "keywords": [
        "감지",
        "온화함",
        "상상력"
      ],
      "personality": "누가 말하기 전에 방의 기분을 먼저 느낍니다. 상상이 풍부하고, 속마음은 밖으로 보이는 것보다 훨씬 큽니다. 상대가 무슨 말을 할지 미리 아는 경우도 많습니다. 남의 기분을 잘 흡수하기 때문에, 내 생각을 듣고 싶으면 혼자 있는 시간이 꼭 필요합니다.",
      "strengths": [
        "설명하지 않아도 이해받는 느낌을 줍니다.",
        "갈등의 온도를 낮추는 힘이 있습니다."
      ],
      "shadow": "결정하기보다 흘러가게 두고, 어려운 말 대신 혼자 사라집니다.",
      "love": "깊이 공감하면서도 “내가 짐이 되면 어쩌지”를 걱정합니다. 예민함을 숨기지 않아도 되는, 단단한 사람이 필요합니다."
    }
  };

  /* ── The 2027 year theme (headline + free glance) ────────────────────── */

  var YEAR_THEMES = {
    "0": {
      "god": "Hurting Officer",
      "keyword": "expression",
      "headline": "Your voice is the story of the year.",
      "glance": "For a Cedar, 丁 is 傷官 — the star of expression, invention and healthy rebellion. The Fire Goat asks you to be visible about what you actually think, and it will reward the version of you that speaks before it is certain."
    },
    "1": {
      "god": "Eating God",
      "keyword": "ease",
      "headline": "The year feeds you, if you let it.",
      "glance": "For the Vine, 丁 is 食神 — the star of enjoyment, craft and sustainable output. After a stretch of effort, 2027 is built for making things well and enjoying the making, not for forcing a breakthrough."
    },
    "2": {
      "god": "Rival",
      "keyword": "leverage",
      "headline": "Everything is shared this year — including the credit.",
      "glance": "For the Sun, 丁 is 劫財 — the star of peers, competition and pooled resources. 2027 will bring capable people into your orbit, and the question is whether you treat them as rivals or as leverage."
    },
    "3": {
      "god": "Companion",
      "keyword": "independence",
      "headline": "You get to be the author of your own year.",
      "glance": "For the Candle, 丁 is 比肩 — the star of self, peers and independence. 2027 strengthens your own fire and makes it easier to act on your own judgement, which is both an opportunity and a test of humility."
    },
    "4": {
      "god": "Direct Resource",
      "keyword": "support",
      "headline": "Someone opens a door for you — accept the help.",
      "glance": "For the Mountain, 丁 is 正印 — the star of support, learning and reputation. The year brings mentors, credentials and goodwill toward you, and asks you to receive them without turning assistance into obligation."
    },
    "5": {
      "god": "Indirect Resource",
      "keyword": "intuition",
      "headline": "The answer arrives sideways this year.",
      "glance": "For the Field, 丁 is 偏印 — the star of intuition, unconventional study and solitude. 2027 sharpens your perception but can blur your focus, so the year rewards a narrow, deep practice rather than a broad new field."
    },
    "6": {
      "god": "Direct Officer",
      "keyword": "structure",
      "headline": "Commitment is the door, not the cage.",
      "glance": "For the Blade, 丁 is 正官 — the star of responsibility, structure and recognised authority. 2027 asks you to take a title seriously: a role, a promise, or a standard you are now publicly accountable to."
    },
    "7": {
      "god": "Seven Killings",
      "keyword": "pressure",
      "headline": "Pressure becomes power if you train it.",
      "glance": "For the Jewel, 丁 is 七殺 — the star of pressure, ambition and transformation. 2027 is demanding: it pushes you toward the version of yourself you keep postponing, and it does not care whether you feel ready."
    },
    "8": {
      "god": "Direct Wealth",
      "keyword": "substance",
      "headline": "The year you get paid for what you have built.",
      "glance": "For the Ocean, 丁 is 正財 — the star of earned income, stable relationships and proper commitments. 2027 wants you to trade a little of your horizon for something concrete: a contract, a save, a plan with numbers in it."
    },
    "9": {
      "god": "Indirect Wealth",
      "keyword": "opportunity",
      "headline": "Opportunity arrives through other people.",
      "glance": "For the Rain, 丁 is 偏財 — the star of opportunities, networks and money that comes through other people. 2027 will bring a chance that is not on your current plan, and the decision is whether you are willing to be visible enough to say yes."
    }
  };

  var YEAR_THEMES_KO = {
    "0": {
      "god": "상관",
      "keyword": "표현",
      "headline": "올해는 당신 목소리가 무기가 됩니다.",
      "glance": "2027년의 丁은 삼나무에게 상관(傷官) — 재능을 밖으로 꺼내는 별입니다. 속으로만 삼킨 생각을 말로 꺼내야 할 이유가 생기고, 완벽해지기 전에 꺼낸 사람이 이깁니다."
    },
    "1": {
      "god": "식신",
      "keyword": "여유",
      "headline": "애쓴 만큼 돌아오는 해, 받아들이기만 하면.",
      "glance": "丁은 덩굴에게 식신(食神) — 즐기면서 만들어 내는 별입니다. 2027년은 억지로 뚫기보다 잘 만들고, 만드는 과정을 즐길 때 결과가 따라옵니다."
    },
    "2": {
      "god": "겁재",
      "keyword": "경쟁",
      "headline": "실력 있는 사람들이 몰려오는 해, 동료로 만들면 판이 커집니다.",
      "glance": "丁은 태양에게 겁재(劫財) — 같은 그릇을 나눠 쓰는 별입니다. 2027년에는 유능한 사람이 곁에 나타납니다. 경쟁자로 볼지, 함께 판을 키울 사람으로 볼지가 이 해의 갈림길입니다."
    },
    "3": {
      "god": "비견",
      "keyword": "주체",
      "headline": "올해의 주인공은 당신입니다.",
      "glance": "丁은 촛불에게 비견(比肩) — 나 자신과 내 편을 뜻하는 별입니다. 2027년은 내 판단으로 움직이기 좋고, 동시에 고집이 시험대에 오릅니다."
    },
    "4": {
      "god": "정인",
      "keyword": "도움",
      "headline": "누군가 문을 열어 줍니다. 들어가세요.",
      "glance": "丁은 산에게 정인(正印) — 배움과 보호, 인정을 뜻하는 별입니다. 2027년은 스승과 자격, 호의가 들어옵니다. 도움을 빚처럼 여기지 말고 그냥 받는 연습이 필요합니다."
    },
    "5": {
      "god": "편인",
      "keyword": "직관",
      "headline": "정답이 정면이 아니라 옆에서 옵니다.",
      "glance": "丁은 들판에게 편인(偏印) — 남다른 공부와 직관의 별입니다. 2027년은 감이 날카로워지지만 집중이 흐트러지기 쉬워, 넓게 벌이기보다 좁고 깊게 파는 쪽이 이깁니다."
    },
    "6": {
      "god": "정관",
      "keyword": "책임",
      "headline": "맡은 자리가 사람을 만듭니다.",
      "glance": "丁은 칼날에게 정관(正官) — 책임과 질서, 공식적인 인정의 별입니다. 2027년은 맡은 역할을 진지하게 받아들이라는 요청입니다. 직함이든 약속이든, 이제 공개적으로 책임질 차례입니다."
    },
    "7": {
      "god": "칠살",
      "keyword": "압박",
      "headline": "압박은 훈련하면 힘이 됩니다.",
      "glance": "丁은 보석에게 칠살(七殺) — 압박과 야심, 담금질의 별입니다. 2027년은 만만치 않습니다. 미뤄 둔 일이 정면으로 오고, 준비됐는지 물어보지 않습니다."
    },
    "8": {
      "god": "정재",
      "keyword": "착실",
      "headline": "쌓아 온 것에 값을 받는 해.",
      "glance": "丁은 바다에게 정재(正財) — 일한 만큼 들어오는 돈과 안정된 관계의 별입니다. 2027년은 지평선을 조금 양보하고, 숫자가 있는 계약·저축·계획과 맞바꾸라고 권합니다."
    },
    "9": {
      "god": "편재",
      "keyword": "기회",
      "headline": "기회는 사람을 타고 옵니다.",
      "glance": "丁은 비에게 편재(偏財) — 인맥과 기회, 사람을 통해 들어오는 돈의 별입니다. 2027년은 계획에 없던 제안을 가져옵니다. 예라고 말할 용기가 관건입니다."
    }
  };

  /* ── Day-branch headline for the year (one line, free) ───────────────── */

  var DAY_BRANCH_TITLE = ["A quiet friction with the people closest to you.", "A clash shakes something loose.", "2027 moves at your own pace.", "Growth comes through collaboration.", "2027 moves at your own pace.", "Warmth builds quietly in the background.", "A union year.", "The same lesson, twice.", "2027 moves at your own pace.", "2027 moves at your own pace.", "Old friction asks to be resolved.", "Something buried starts to grow."];

  var DAY_BRANCH_TITLE_KO = ["가까운 사람과의 잔잔한 마찰", "흔들리는 해, 다시 세우는 해", "2027년은 당신 속도로", "성장은 사람에게서 옵니다", "입고 나가면 되는 해", "온기가 뒤에서 쌓입니다", "맺어지는 해", "같은 수업을 두 번", "조용한 진전의 해", "일이 바빠지는 해", "오래된 마찰이 정산을 요청합니다", "묻힌 것이 자라기 시작합니다"];

  // Kept for callers that read the old shape.
  var KO = { archetypes: ARCHETYPES_KO, yearThemes: YEAR_THEMES_KO, dayBranch: DAY_BRANCH_TITLE_KO.map(function (t) { return { title: t }; }) };

  function archetype(stem, lang) { return lang === 'ko' ? ARCHETYPES_KO[stem] : ARCHETYPES[stem]; }
  function yearTheme(stem, lang) { return lang === 'ko' ? YEAR_THEMES_KO[stem] : YEAR_THEMES[stem]; }
  function dayBranchTitle(branch, lang) { return lang === 'ko' ? DAY_BRANCH_TITLE_KO[branch] : DAY_BRANCH_TITLE[branch]; }

  /* ── Free teaser: the 2027 line the result page shows without paying ─── */

  function freeTeaser(chart, lang) {
    var dm = chart.dayMaster;
    if (lang === 'ko') {
      var archKo = ARCHETYPES_KO[dm.stem];
      var themeKo = YEAR_THEMES_KO[dm.stem];
      return {
        archetypeName: archKo.name,
        essence: archKo.essence,
        keywords: archKo.keywords,
        yearLine: '2027년, 화염소는 당신에게 ' + themeKo.god + '의 해로 옵니다 — ' + themeKo.keyword + '의 해. ' + themeKo.headline,
        yearDetail: themeKo.glance,
        yearExtra: DAY_BRANCH_TITLE_KO[chart.pillars.day.branch],
      };
    }
    var arch = ARCHETYPES[dm.stem];
    var theme = YEAR_THEMES[dm.stem];
    var detail = theme.glance;
    if (detail.slice(-theme.headline.length) === theme.headline) {
      detail = detail.slice(0, -theme.headline.length).trim();
    }
    return {
      archetypeName: arch.name,
      essence: arch.essence,
      keywords: arch.keywords,
      yearLine: 'In 2027, the Fire Goat meets you as ' + theme.god + ' — a year of ' + theme.keyword + '. ' + theme.headline,
      yearDetail: detail,
      yearExtra: DAY_BRANCH_TITLE[chart.pillars.day.branch],
    };
  }

  return {
    ARCHETYPES: ARCHETYPES,
    YEAR_THEMES: YEAR_THEMES,
    KO: KO,
    archetype: archetype,
    yearTheme: yearTheme,
    dayBranchTitle: dayBranchTitle,
    freeTeaser: freeTeaser,
  };
});
