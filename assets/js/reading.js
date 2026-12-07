/*!
 * reading.js — interpretation layer.
 * Data + composition only. Every paid sentence is generated from the calculated
 * chart (day master, ten gods, branch interactions), never from the birth date
 * itself, so two people with the same chart read the same way.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./josa.js'));
  else root.Reading = factory(root.Josa);
})(typeof self !== 'undefined' ? self : this, function (Josa) {
  'use strict';

  var josa = Josa.josa;

  var S = {
    year: { hanja: '丁未', stem: 3, branch: 7, name: 'Yin Fire Goat', animal: 'Goat' },
    startText: '4 February 2027',
    endText: '3 February 2028',
  };

  /* ── Ten Day Masters ─────────────────────────────────────────────────── */

  var ARCHETYPES = {
    0: {
      name: 'The Cedar', element: 'Wood', image: 'a tall tree in open ground',
      keywords: ['Upright', 'Ambitious', 'Principled'],
      essence: 'You grow toward the light in a straight line. People read you as steady and principled, the one who takes responsibility before anyone assigns it.',
      personality: 'Yang Wood is the trunk, not the branch. You think in decades rather than weeks, you prefer a clear hierarchy to a vague one, and you would rather be respected than liked. Your growth is vertical: you build depth in one place instead of spreading thin across many. That gives you unusual staying power — and an equally unusual reluctance to bend when bending is the smarter move.',
      strengths: ['You set a direction and other people organise around it.', 'You recover slowly but completely; setbacks rarely change your course.'],
      shadow: 'Pride disguised as principle. You can mistake "I have always done it this way" for integrity, and you rarely ask for help until the situation is already serious.',
      love: 'You love by building — a home, a plan, a future with a roof on it. You need a partner who has their own spine, because you lose respect for anyone who only agrees with you.',
      work: 'Founding, leading, long-horizon projects. You are at your best when the goal is larger than one quarter and the standards are yours to set.',
      money: 'You earn through position and reputation more than through hustle. Your money tends to sit in structures — property, equity, a business — rather than in a spending account.',
      body: 'Traditional medicine links Wood to the liver, eyes and tendons. Yours is a body that stiffens under pressure: stretch, walk, and take the spring seriously.',
    },
    1: {
      name: 'The Vine', element: 'Wood', image: 'a vine finding the gap in a wall',
      keywords: ['Adaptable', 'Perceptive', 'Persistent'],
      essence: 'You find the way through, around, or under. Soft where the Cedar is rigid, you survive conditions that break stronger things.',
      personality: 'Yin Wood is climbing, negotiating, patient growth. You read a room before you speak in it, and you rarely announce your ambition — you simply keep moving toward it. People underestimate your persistence because it looks like flexibility. In fact it is the same thing: you do not need the door to open if there is a window.',
      strengths: ['You adapt without losing the goal.', 'You make people comfortable, which quietly gives you access to everything.'],
      shadow: 'You can bend so often that you forget what you wanted. Indecision, people-pleasing, and a resentment you never say out loud are the usual costs.',
      love: 'You attach through small, repeated attentions rather than declarations. You need warmth and patience, and a partner who notices what you do without being asked.',
      work: 'Design, negotiation, partnerships, anything where reading the room is half the job. You do your best work beside a strong structure rather than as the structure.',
      money: 'Your income grows through networks and timing. You are better at spotting an opening than at grinding through a plan, so pair yourself with someone who finishes.',
      body: 'Wood again, but a more sensitive expression: tension lives in your neck and shoulders, and your energy dips when you are surrounded by conflict.',
    },
    2: {
      name: 'The Sun', element: 'Fire', image: 'the sun at noon',
      keywords: ['Radiant', 'Generous', 'Direct'],
      essence: 'You warm the room you walk into. Yang Fire is visibility itself — open, generous, and constitutionally unable to hide what it feels.',
      personality: 'You are built to be seen. Your instincts are generous — you give attention, credit and energy freely — and your presence tends to organise a group without anyone deciding that it should. What people sometimes miss is how much of your confidence is a decision rather than a feeling. You perform warmth because you believe in it, and afterwards you are tired.',
      strengths: ['You give a group its centre of gravity.', 'You are brave in public in a way most people are not.'],
      shadow: 'Burnout and pride. You can promise more than your energy can deliver, and you take silence as rejection more sharply than you admit.',
      love: 'You love openly and want to be admired, not just loved. A partner who is proud of you in public and honest with you in private is the combination that keeps you.',
      work: 'Leadership, performance, sales, teaching — anywhere presence is an asset. You need a visible scoreboard, or you lose interest.',
      money: 'Money arrives in bursts and leaves in gestures. Your generosity is real, but "I will make it back" is a plan only when someone else is holding the budget.',
      body: 'Fire governs the heart and circulation. Yours runs hot and then empty: the crash after a big week is not weakness, it is your rhythm. Build recovery in deliberately.',
    },
    3: {
      name: 'The Candle', element: 'Fire', image: 'a candle in a dark room',
      keywords: ['Intuitive', 'Focused', 'Private'],
      essence: 'Your light is small and precise, and it matters most in the dark. Yin Fire is intimacy, attention, and a warmth that is offered rather than broadcast.',
      personality: 'You are the person others come to at 1 a.m. You notice what is not being said, you remember small details, and your care is specific rather than general. Unlike the Sun, you do not need a crowd — you need the right two or three people. That focus is your gift, and also why being overlooked cuts deeper than you let on.',
      strengths: ['You make people feel genuinely known.', 'You can concentrate on one thing with a rare, quiet intensity.'],
      shadow: 'Anxiety and overthinking. You replay conversations, read meaning into small signals, and can withdraw instead of saying that something hurt.',
      love: 'You love privately and completely. You need someone who treats your sensitivity as information rather than as a problem, and who says what they mean.',
      work: 'Craft, research, healing, editing, anything with a long attention span and a human centre. You are wasted in a role measured only by noise.',
      money: 'You are careful and quiet with money. Your risk is not overspending but undercharging — you discount your work because you can see its flaws.',
      body: 'Fire again, but interior. Your sleep is the first thing to go when you are worried, and your energy follows it. Guard the evenings.',
    },
    4: {
      name: 'The Mountain', element: 'Earth', image: 'a mountain with weather on it',
      keywords: ['Steady', 'Reliable', 'Protective'],
      essence: 'You are the thing that does not move. Yang Earth is reliability made visible — people build their plans on you and assume you will still be there.',
      personality: 'You think before you speak and commit before you promise. Your steadiness is not passivity: mountains hold their shape against weather, and you have a quiet stubbornness that outlasts most arguments. You carry a lot for other people, often without being asked, and you are famously bad at saying that the weight is heavy.',
      strengths: ['You are the person a group actually relies on.', 'You finish things, including the boring middle part.'],
      shadow: 'You can confuse endurance with progress. Change arrives late for you, and by the time you accept it you have sometimes already paid for the delay.',
      love: 'You show love by showing up — practically, repeatedly, without announcement. You need a partner who reads actions rather than waits for words.',
      work: 'Operations, property, infrastructure, anything that rewards patience and good judgement over speed. You are the person who makes an ambitious plan actually hold.',
      money: 'You accumulate rather than speculate. Land, savings, and long-held assets suit you; get-rich-quick schemes are where your judgement goes quiet.',
      body: 'Earth governs the stomach and digestion. Your body keeps the score of what you swallow — including things you should have said.',
    },
    5: {
      name: 'The Field', element: 'Earth', image: 'a field after rain',
      keywords: ['Nurturing', 'Practical', 'Accommodating'],
      essence: 'You make things grow. Yin Earth is cultivated ground — patient, practical, and quietly generous with what it produces.',
      personality: 'You are the person who notices that someone has not eaten. Your care is practical rather than sentimental: you fix, arrange, feed, and follow up. You adapt to the people around you so smoothly that they often do not realise how much of the shape of the day was your doing. The cost is that your own preferences can go unrecorded for years.',
      strengths: ['You make a place feel workable.', 'You are trusted because you remember the details that make trust real.'],
      shadow: 'Boundaries. You absorb other people’s problems, worry about outcomes you cannot control, and then feel resentful when no one notices the cost.',
      love: 'You love domestically and deeply. You need reciprocity — someone who asks what you need before you have already arranged their life.',
      work: 'Teaching, care, coordination, hospitality, HR — roles where the human texture matters as much as the output. You are the reason a team does not fall apart.',
      money: 'You are frugal in a way that compounds. You make things last, and you are good at turning a small, well-run base into something stable.',
      body: 'Earth again: digestion, energy after meals, the tendency to hold stress in the gut. Regular meals matter more for you than for most people.',
    },
    6: {
      name: 'The Blade', element: 'Metal', image: 'a blade drawn from its sheath',
      keywords: ['Decisive', 'Bold', 'Loyal'],
      essence: 'You cut to it. Yang Metal is decision, edge, and the courage to end something that has already finished.',
      personality: 'You are direct, and you would rather be useful than pleasant. When a situation is unclear you instinctively move toward it — you are the one who says the thing in the meeting that everyone was circling. Your loyalty is fierce and specific: you will go to war for your people, and you expect the same clarity back.',
      strengths: ['You decide, and you decide in time.', 'You have a moral edge that does not bend for convenience.'],
      shadow: 'Bluntness and impatience. You can cut a person down while believing you are only cutting the problem, and you rarely notice the difference until later.',
      love: 'You are protective and direct. You need a partner who does not flinch at honesty, and who understands that your criticism is usually a form of attention.',
      work: 'Execution, engineering, crisis, law, sport — anywhere the quality of the decision is visible. You are excellent at endings and reorganisations.',
      money: 'You are a calculated risk-taker. You will bet on yourself before you bet on a market, and your best returns usually come from something you built.',
      body: 'Metal governs the lungs and skin. You hold tension in your chest and jaw; breathing deliberately is not a cliché for you, it is maintenance.',
    },
    7: {
      name: 'The Jewel', element: 'Metal', image: 'a cut stone on dark cloth',
      keywords: ['Refined', 'Sensitive', 'Exacting'],
      essence: 'You have standards, and they are visible. Yin Metal is precision, taste, and the kind of value that only shows itself under the right light.',
      personality: 'You notice the flaw before you notice the whole. That makes you excellent at quality and hard on yourself: your inner critic speaks fluent perfectionism. You are selective with people, and being chosen by you means something because you do not choose easily. Your sensitivity is not fragility — it is resolution.',
      strengths: ['You raise the standard of anything you touch.', 'You can see what is wrong with a thing in the first ten seconds.'],
      shadow: 'Perfectionism and pride. You can withhold work, warmth, or forgiveness because the version in your head was better than any version reality allows.',
      love: 'You are romantic and selective. You need appreciation that is specific — not "you look nice" but what, exactly, they noticed.',
      work: 'Design, editing, luxury, precision work, anything where the difference between good and excellent is the product. You do your best work with autonomy over standards.',
      money: 'Quality over quantity. You spend on fewer, better things and can be surprisingly disciplined when the purchase has meaning.',
      body: 'Metal again: lungs, skin, and a nervous system that reacts to noise and disorder. Your environment is part of your health.',
    },
    8: {
      name: 'The Ocean', element: 'Water', image: 'open water to the horizon',
      keywords: ['Expansive', 'Restless', 'Wise'],
      essence: 'You are larger than the container. Yang Water is movement, depth, and a curiosity that does not fit inside one life.',
      personality: 'You think in systems and feel in waves. You are interested in almost everything, which makes you excellent company and occasionally hard to pin down. People come to you for perspective because you can hold a bigger frame than they can. The risk is that the horizon keeps moving, and you can leave before you have finished what you started.',
      strengths: ['You see the whole system, not just your part of it.', 'You adapt to new environments faster than almost anyone.'],
      shadow: 'Scattering and escape. You can commit to the idea of something and then quietly slip out when it becomes routine.',
      love: 'You need freedom and depth at the same time. A partner who tries to dam you will lose you; one who swims with you will never be bored.',
      work: 'Strategy, travel, communication, trade, anything with moving parts and no fixed ceiling. You are wasted in a job that has already been solved.',
      money: 'Money flows for you — in large, in large out. Your risk is not poverty but leakage: too many open tabs, subscriptions, and half-funded ideas.',
      body: 'Water governs the kidneys and the deep reserves. Your energy is tidal; rest is not optional, it is part of the system.',
    },
    9: {
      name: 'The Rain', element: 'Water', image: 'rain on a window at night',
      keywords: ['Perceptive', 'Gentle', 'Imaginative'],
      essence: 'You arrive quietly and change everything. Yin Water is sensitivity, imagination, and a kindness that asks for very little in return.',
      personality: 'You feel the weather of a room before anyone speaks. Your imagination is vivid and your inner life is much larger than what you show; you often know what someone is going to say before they say it. Because you absorb atmosphere so easily, you need more solitude than most people to hear your own thoughts.',
      strengths: ['You understand people at a level they rarely have to explain.', 'You bring a calm that lowers the temperature of a conflict.'],
      shadow: 'Avoidance and melancholy. You can drift rather than decide, and disappear into your own head instead of saying the difficult sentence.',
      love: 'You love with deep empathy and a fear of being a burden. You need someone steady enough that your sensitivity can rest instead of performing.',
      work: 'Writing, counselling, research, music, anything that rewards subtlety and long observation. You are the person who notices the pattern everyone else missed.',
      money: 'Your gains are small, steady and intuitive. You are better at saving quietly than at negotiating hard, which is a skill worth borrowing from other people.',
      body: 'Water again: kidneys, lower back, and sleep. Your body asks for warmth, routine and fewer late nights than you give it.',
    },
  };

  /* ── 2027 study & exams, by Day Master ──────────────────────────────── */

  var ACADEMIC = {
    0: { headline: 'Learn in public, and let the work be judged.', text: '傷官 is the star of the examined mind: you learn fastest when you have to explain it to someone. 2027 rewards presenting, teaching, defending a thesis, or taking the exam that puts your name on a result. Rote memorisation is the weak route this year; argument and application are the strong ones. Build one study habit that produces something visible every week.' },
    1: { headline: 'Depth beats volume this year.', text: '食神 is patient craft, so your study improves when it becomes pleasurable rather than punishing. Pick fewer subjects and go further into them. A skill practised weekly will outperform a syllabus crammed in a month. Protect the hours when you are relaxed enough to actually absorb.' },
    2: { headline: 'Study with people, not against them.', text: '劫財 brings rivals and study partners in the same body. Group work, debate and a co-author will lift your results more than solitary grinding, provided the division of labour is written down. Watch the comparison habit: measuring yourself against a classmate is the leak in this year’s concentration.' },
    3: { headline: 'Your own method is the method.', text: '比肩 strengthens your own judgement, which makes this a good year to build a study system that fits you rather than borrowing the most disciplined person’s. Independent projects, self-directed reading and a standard you set yourself are favoured. The risk is refusing a tutor because you want to arrive at it alone.' },
    4: { headline: 'A teacher, a credential, a door.', text: '正印 is the classical star of learning and certification. 2027 actively supports enrolment, application, references and formal qualifications, and it brings the senior person who is willing to help. Accept the structure. This is the year to ask for the letter, not to prove you did not need it.' },
    5: { headline: 'Follow the strange question.', text: '偏印 favours unconventional study — research, niche expertise, methods that do not fit a syllabus. Your concentration can be uneven this year, so give the odd idea a fixed weekly slot rather than waiting for inspiration. One deep, unusual competence will be worth more than a broad, shallow sweep.' },
    6: { headline: 'Structure is the shortcut.', text: '正官 brings examinations, deadlines and institutions, and it rewards the disciplined route through them. Timetables, past papers and official requirements are your friends in 2027, not bureaucracy. This is a strong year for a formal qualification, a promotion exam, or a course with a certificate at the end.' },
    7: { headline: 'Train for the pressure, not the topic.', text: '七殺 turns study into a test of nerve. Your capacity is higher than it feels; what needs managing is the adrenaline. Simulate the exam, set hard deadlines, and train your body as well as your memory. The year rewards the candidate who has rehearsed being watched.' },
    8: { headline: 'Turn the talent into a qualification.', text: '正財 favours study that has a market at the end of it. Choose the course that converts into a rate, a licence or a deliverable, and finish it rather than collecting half-learned skills. Steady weekly hours beat intensity here, and a completed certificate is worth more than an impressive reading list.' },
    9: { headline: 'Learn through people and rooms.', text: '偏財 brings opportunity through networks, so the seminar, the conference and the introduction matter as much as the textbook this year. Say yes to the guest lecture and the study group. Keep one private discipline, though, or the social side of learning will quietly replace the learning.' }
  };

  /* ── Section labels ─────────────────────────────────────────────────── */

  var SECTIONS = {
    glance: '2027 at a glance', love: 'Love & relationships', career: 'Career & calling',
    wealth: 'Wealth', study: 'Study & exams', body: 'Body & energy',
    months: 'Month by month', toolkit: 'Your element toolkit', move: 'Your 2027 move'
  };

  /* ── 2027: how 丁 (Yin Fire) meets each Day Master ───────────────────── */

  var YEAR_THEMES = {
    0: {
      key: 'sanggwan', god: 'Hurting Officer', hanja: '傷官', keyword: 'expression',
      headline: 'Your voice is the story of the year.',
      glance: 'For a Cedar, 丁 is 傷官 — the star of expression, invention and healthy rebellion. The Fire Goat asks you to be visible about what you actually think, and it will reward the version of you that speaks before it is certain.',
      love: 'You will be less willing to edit yourself for someone else’s comfort, which is healthy until it becomes a lecture. Say the honest thing gently and early; the year punishes silence more than conflict.',
      career: 'This is a year to publish, present, launch, or otherwise put your name on the work. Authority figures may find you harder to manage, and that friction is information about how much of yourself you have been withholding.',
      money: 'Income can come from something you make rather than something you are employed to do. Protect the upside with one unglamorous habit: put a fixed share aside before you reinvest the rest.',
      move: 'Make one thing public that you would normally keep private until it is perfect.',
    },
    1: {
      key: 'sikshen', god: 'Eating God', hanja: '食神', keyword: 'ease',
      headline: 'The year feeds you, if you let it.',
      glance: 'For the Vine, 丁 is 食神 — the star of enjoyment, craft and sustainable output. After a stretch of effort, 2027 is built for making things well and enjoying the making, not for forcing a breakthrough.',
      love: 'Warmth comes easily this year and attracts people. The risk is comfort turning into inertia: keep choosing your partner actively rather than letting the relationship run on habit.',
      career: 'Your work improves when it becomes pleasurable again. Say yes to the project you would do for free, then find the version of it that pays — the year is generous with craft and stingy with grinding.',
      money: 'Steady rather than spectacular. Good for building a product, a body of work, or a habit that earns later; bad for get-rich schemes that promise to skip the craft.',
      move: 'Choose one thing to become visibly good at, and give it a weekly slot you protect.',
    },
    2: {
      key: 'geobjae', god: 'Rival', hanja: '劫財', keyword: 'leverage',
      headline: 'Everything is shared this year — including the credit.',
      glance: 'For the Sun, 丁 is 劫財 — the star of peers, competition and pooled resources. 2027 will bring capable people into your orbit, and the question is whether you treat them as rivals or as leverage.',
      love: 'A friend may become more, or a partner may feel like they are competing with your public life. Be explicit about where your attention goes; ambiguity costs you more than honesty this year.',
      career: 'Collaboration outperforms solo effort — but only with the split written down first. If you are building something, choose a partner whose strengths are the exact inverse of yours.',
      money: 'Watch for spending that is really social signalling, and for loans to friends that are actually gifts. Decide in advance which one you can afford.',
      move: 'Turn one competitor into a collaborator with a clear, written split.',
    },
    3: {
      key: 'bigyeon', god: 'Companion', hanja: '比肩', keyword: 'independence',
      headline: 'You get to be the author of your own year.',
      glance: 'For the Candle, 丁 is 比肩 — the star of self, peers and independence. 2027 strengthens your own fire and makes it easier to act on your own judgement, which is both an opportunity and a test of humility.',
      love: 'You need room to be yourself, and you will resist being folded into someone else’s plan. Say that out loud instead of disappearing into your own company.',
      career: 'A strong year to go independent, take the lead, or set a standard only you can meet. Be careful not to confuse "my way" with "the best way".',
      money: 'Your earning power rises with your autonomy. Keep enough reserve that you can say no to the wrong client, because you will want to.',
      move: 'Claim one decision that you have been deferring to other people.',
    },
    4: {
      key: 'jeongin', god: 'Direct Resource', hanja: '正印', keyword: 'support',
      headline: 'Someone opens a door for you — accept the help.',
      glance: 'For the Mountain, 丁 is 正印 — the star of support, learning and reputation. The year brings mentors, credentials and goodwill toward you, and asks you to receive them without turning assistance into obligation.',
      love: 'A calmer, more supportive year. Tenderness matters more than intensity; the strongest move is being openly appreciative rather than silently dependable.',
      career: 'Study, certify, apply, or finally accept the senior person who offered to help. Titles and reputation matter this year, more than you would like to admit.',
      money: 'Stability improves through protection rather than risk: insurance, savings, a qualification that raises your rate. Boring choices pay here.',
      move: 'Ask one person for the thing you would be embarrassed to ask for.',
    },
    5: {
      key: 'pyeonin', god: 'Indirect Resource', hanja: '偏印', keyword: 'intuition',
      headline: 'The answer arrives sideways this year.',
      glance: 'For the Field, 丁 is 偏印 — the star of intuition, unconventional study and solitude. 2027 sharpens your perception but can blur your focus, so the year rewards a narrow, deep practice rather than a broad new field.',
      love: 'You may want more solitude than usual, and your partner may read it as distance. Explain the difference before it becomes a story on their side.',
      career: 'A good year for research, unusual methods, and expertise that does not fit neatly into a job title. Protect at least one project from the need to be legible.',
      money: 'Income can come from an unusual angle — a niche skill, a side practice, an old interest. Do not expect it to look like a salary.',
      move: 'Give your strangest idea a weekly hour and see what it becomes by June.',
    },
    6: {
      key: 'jeonggwan', god: 'Direct Officer', hanja: '正官', keyword: 'structure',
      headline: 'Commitment is the door, not the cage.',
      glance: 'For the Blade, 丁 is 正官 — the star of responsibility, structure and recognised authority. 2027 asks you to take a title seriously: a role, a promise, or a standard you are now publicly accountable to.',
      love: 'A year with relationship gravity. If you have been casual, the situation may demand a definition; if you are ready, this is a year that supports formal commitment.',
      career: 'Promotion, examinations, and institutional recognition are favoured. Choose the structure that deserves your loyalty rather than the one that offers the most status.',
      money: 'Your income becomes more legitimate and more documented. Contracts, contracts, contracts — they are not bureaucracy this year, they are protection.',
      move: 'Sign one thing you have been circling, and say no to the thing you keep resigning from.',
    },
    7: {
      key: 'chilsha', god: 'Seven Killings', hanja: '七殺', keyword: 'pressure',
      headline: 'Pressure becomes power if you train it.',
      glance: 'For the Jewel, 丁 is 七殺 — the star of pressure, ambition and transformation. 2027 is demanding: it pushes you toward the version of yourself you keep postponing, and it does not care whether you feel ready.',
      love: 'Intensity runs high, and the stakes feel personal. Do not mistake anxiety for chemistry; choose a partner who steadies your nervous system, not one who matches its volume.',
      career: 'This is the year to compete, apply, or take the hard brief. Pressure will make your work sharper if you give it a container — deadlines, coaches, training.',
      money: 'Watch for fear-driven decisions, including expensive ones. Buy protection (insurance, buffer) rather than escapism, and never sign on a spike of adrenaline.',
      move: 'Convert one source of dread into a measurable training plan.',
    },
    8: {
      key: 'jeongjae', god: 'Direct Wealth', hanja: '正財', keyword: 'substance',
      headline: 'The year you get paid for what you have built.',
      glance: 'For the Ocean, 丁 is 正財 — the star of earned income, stable relationships and proper commitments. 2027 wants you to trade a little of your horizon for something concrete: a contract, a save, a plan with numbers in it.',
      love: 'A grounded year for love. Commitment is supported, especially commitment expressed practically — shared budget, shared address, shared calendar.',
      career: 'Salary, retainers and predictable income improve. This is a good year to convert your restlessness into something a market can actually pay for.',
      money: 'The most straightforward money year you will get for a while. Automate savings, take the boring rate, and let compounding do the work you keep trying to do with cleverness.',
      move: 'Turn one flowing talent into a fixed monthly number.',
    },
    9: {
      key: 'pyeonjae', god: 'Indirect Wealth', hanja: '偏財', keyword: 'opportunity',
      headline: 'Opportunity arrives through other people.',
      glance: 'For the Rain, 丁 is 偏財 — the star of opportunities, networks and money that comes through other people. 2027 will bring a chance that is not on your current plan, and the decision is whether you are willing to be visible enough to say yes.',
      love: 'Relationships open outward — new people, new introductions, a wider social surface. Stay perceptive without being suspicious; the year rewards curiosity over caution.',
      career: 'Good for side projects, commissions, introductions and partnerships. Say yes to the coffee, then read the terms before the contract.',
      money: 'Windfalls and irregular income are possible; so is leakage. Keep a simple rule: a fixed share of every unexpected sum goes straight to something that lasts.',
      move: 'Take the meeting you were going to skip.',
    },
  };

  /* ── 2027 未 meeting the day branch ──────────────────────────────────── */

  var DAY_BRANCH_2027 = [
    { tag: 'harm', label: '子未 harm', title: 'A quiet friction with the people closest to you.', year: 'A 子未 harm is subtle: it does not break things, it frays them. The year asks you to maintain what matters — sleep, small courtesies, the people you assume will always be there.', love: '• A harm lands on your day branch, the seat of partnership. Small irritations get under the skin more easily than real problems; name them before they accumulate.', career: 'Work feels fine; the friction is personal. Do not import a household argument into a meeting.', money: 'No direct money pressure from this aspect.' },
    { tag: 'clash', label: '丑未 clash', title: 'A clash shakes something loose.', year: 'A 丑未 clash makes 2027 a year of movement. Plans that felt stable may need rebuilding, and the ones that survive the friction are the ones worth keeping.', love: '• Your day branch is clashed this year: a relationship may change shape — a decision, a move, a clear ending or a sudden clarity. Treat disruption as information.', career: 'Plans made before 2027 may need rewriting. Travel, relocation and restructuring are all favoured; the friction is the point.', money: 'Avoid signing a long commitment purely because it is convenient; a clash year rewards flexibility.', },
    { tag: 'none', label: 'no direct aspect', title: '2027 moves at your own pace.', year: 'With no direct aspect, the year arrives through your own choices rather than through circumstance. That is more freedom than most charts get — and more responsibility.', love: '• No clash and no combination: your personal life is not being pushed by the year, which means what happens is mostly what you choose.', career: 'The year does not rearrange your path for you. Steady work compounds quietly.', money: 'No structural pressure; your own discipline decides the result.' },
    { tag: 'combine', label: '卯未 half-combination', title: 'Growth comes through collaboration.', year: '卯未 is a half-combination into wood: quiet growth, alliances, and things that get stronger the longer they are left alone.', love: '• A wood half-combination with your day branch: someone helps you become more yourself. Alliances formed this year tend to grow.', career: 'Pair up. A partner, a mentor or a small team turns effort into traction.', money: 'Shared projects do better than solitary ones this year.' },
    { tag: 'none', label: 'no direct aspect', title: '2027 moves at your own pace.', year: 'No direct aspect: the Goat neither pushes nor pulls your day branch. The year will feel like weather you can dress for.', love: '• No clash and no combination: your personal life is not being pushed by the year, which means what happens is mostly what you choose.', career: 'The year does not rearrange your path for you. Steady work compounds quietly.', money: 'No structural pressure; your own discipline decides the result.' },
    { tag: 'support', label: '巳未 fire current', title: 'Warmth builds quietly in the background.', year: 'Fire is fed by 巳 and by the year stem, so warmth accumulates in the background. 2027 favours completion over new beginnings.', love: '• Fire is supported by your branch and the year: affection is easier to express than usual. Use it rather than assume it.', career: 'Momentum gathers without drama. Good for finishing, not for launching.', money: 'Comfortable. Watch for spending that follows a good mood.' },
    { tag: 'combine', label: '午未 six-combination', title: 'A union year.', year: '午未 is the six-combination, the strongest relationship aspect of the year: union, visibility as a pair, and clarity about who belongs beside you.', love: '• The strongest relationship aspect of the year: 午未 combines into fire. Movement toward commitment, visibility as a couple, or a relationship that finally clarifies.', career: 'You become more visible through people. Partnerships raise your profile.', money: 'Money follows warm relationships more than cold strategy this year.' },
    { tag: 'repeat', label: '未 meets 未', title: 'The same lesson, twice.', year: 'Your day branch repeats the year branch. Themes return until they are finished — the second visit is the one that counts.', love: '• Your day branch repeats the year branch. Whatever your core theme is, you will meet it twice — the second time is the test of whether you learned it.', career: 'An old opportunity may return. You are better prepared than you were.', money: 'Not a year for novelty; a year for finishing and repeating what works.' },
    { tag: 'none', label: 'no direct aspect', title: '2027 moves at your own pace.', year: 'No direct aspect: 2027 leaves your day branch alone, which makes it a good year for patient, unglamorous progress.', love: '• No clash and no combination: your personal life is not being pushed by the year, which means what happens is mostly what you choose.', career: 'The year does not rearrange your path for you. Steady work compounds quietly.', money: 'No structural pressure; your own discipline decides the result.' },
    { tag: 'none', label: 'no direct aspect', title: '2027 moves at your own pace.', year: 'No direct aspect: the year’s pressure lands on your work rather than your relationships. Keep the two separate.', love: '• No clash and no combination: your personal life is not being pushed by the year, which means what happens is mostly what you choose.', career: 'The year does not rearrange your path for you. Steady work compounds quietly.', money: 'No structural pressure; your own discipline decides the result.' },
    { tag: 'punish', label: '戌未 punishment', title: 'Old friction asks to be resolved.', year: '戌未 is a punishment aspect: old friction, family patterns and boundary questions return for settlement. Uncomfortable, and unusually productive.', love: '• A punishment aspect with your day branch: an old grievance, a family pattern, or a boundary issue returns for settlement. You can resolve it; you cannot ignore it.', career: 'Authority friction is possible. Keep records, keep language precise, and do not litigate in public.', money: 'Check the fine print on shared money and family obligations.' },
    { tag: 'combine', label: '亥未 wood combination', title: 'Something buried starts to grow.', year: '亥未 is a latent wood combination: something seeds now and becomes visible later. Do not judge it by this year’s harvest.', love: '• A latent wood combination: a slow-burning connection, or a feeling that takes months to become obvious. Let it take its time.', career: 'A long-term project seeded now has unusual staying power.', money: 'Quiet growth; small consistent inputs beat one big move.' },
  ];

  /* ── 한국어 데이터 (Korean) ──────────────────────────────────────────── */

  var KO = {
    year: { name: '음화 염소', startText: '2027년 2월 4일', endText: '2028년 2월 3일' },
    sections: {
      glance: '2027년 한눈에', keys: '2027 핵심 키워드', love: '연애와 관계', career: '일과 커리어',
      wealth: '재물과 소비', study: '학업과 시험', body: '건강과 컨디션',
      months: '월별 흐름', caution: '조심할 달과 행동', toolkit: '오행 도구함',
      luck: '나만의 개운 팁', move: '2027년의 한 수'
    },
    archetypes: {
      0: {
        name: '삼나무', element: '목',
        keywords: ['뚝심', '목표', '원칙'],
        essence: '한번 방향을 정하면 몇 년을 같은 자리로 밀고 나갑니다. 주변은 당신을 쉽게 흔들리지 않는 사람으로 봅니다.',
        personality: '크게 자라는 나무는 가지를 넓히기 전에 줄기를 먼저 세웁니다. 당신도 그래서 몇 주짜리 요령보다 몇 년짜리 계획이 편하고, 애매한 서열보다 분명한 규칙이 마음에 듭니다. 인정받고 싶은 마음은 있지만, 그것 때문에 기준을 굽히지는 않습니다. 대신 방향을 틀어야 할 때 몸이 잘 안 돌아가는 게 약점입니다.',
        strengths: ['목표를 세우면 사람들이 그 뒤를 따릅니다.', '넘어져도 결국 일어나 다시 걷습니다.'],
        shadow: '원칙이라는 이름의 고집. “원래 이렇게 해 왔다”를 신념으로 착각하기 쉽고, 힘들어도 도움을 잘 청하지 않습니다.',
        love: '사랑을 집 짓는 일처럼 합니다. 함께 살 그림을 먼저 그리고, 그 그림에 자기 몫이 분명한 사람을 좋아합니다. 고개만 끄덕이는 사람에게는 금세 흥미를 잃습니다.',
        work: '창업, 리더, 장기 프로젝트처럼 끝이 몇 년 뒤에 있는 일. 내 기준을 세울 수 있는 자리에서 가장 강합니다.',
        money: '월급보다 자산으로 모으는 타입. 부동산, 지분, 내 사업처럼 시간이 지나며 불어나는 구조를 좋아합니다.',
        body: '목(木)은 간과 눈, 힘줄에 닿습니다. 긴장하면 몸이 굳는 편이니 스트레칭과 걷기를 일정처럼 챙기세요.'
      },
      1: {
        name: '덩굴', element: '목',
        keywords: ['유연', '눈치', '끈기'],
        essence: '곧은 나무가 부러질 때 휘는 덩굴은 살아남습니다. 돌아가는 길을 먼저 찾는 사람입니다.',
        personality: '앞에 나서기보다 분위기를 먼저 읽습니다. 하고 싶은 일이 있어도 크게 선언하지 않고 조용히 한 걸음씩 그쪽으로 움직입니다. 부드러워 보여서 사람들이 당신의 끈기를 자주 과소평가합니다. 다만 자주 굽히다 보면 내가 원래 뭘 원했는지 잊어버리기 쉽습니다.',
        strengths: ['목표를 잃지 않으면서 방법을 바꿉니다.', '사람을 편하게 만들어 어디서든 자연스럽게 들어갑니다.'],
        shadow: '눈치를 보다가 속마음을 삼키고, 그 서운함이 나중에 한꺼번에 터집니다.',
        love: '큰 선언보다 작고 반복되는 관심으로 다가갑니다. 말보다 행동으로 챙겨 주는 사람, 시키지 않아도 먼저 알아봐 주는 사람에게 마음이 열립니다.',
        work: '디자인, 협상, 파트너십처럼 사람 사이를 잇는 일. 중심에 서기보다 튼튼한 조직 옆에서 실력을 발휘할 때 성과가 큽니다.',
        money: '인맥과 타이밍으로 돈이 들어옵니다. 기회를 잡는 감각은 좋지만 마무리가 약해서, 끝까지 매듭짓는 사람과 손을 잡으면 좋습니다.',
        body: '같은 목(木)이지만 더 예민한 쪽. 긴장이 목과 어깨에 쌓이고, 갈등이 많은 곳에 오래 있으면 기운이 빨리 빠집니다.'
      },
      2: {
        name: '태양', element: '화',
        keywords: ['존재감', '너그러움', '직진'],
        essence: '들어서는 방의 온도를 바꾸는 사람입니다. 기분이 얼굴에 그대로 드러납니다.',
        personality: '관심과 에너지를 아끼지 않습니다. 누가 시키지 않아도 자연스럽게 무리의 중심이 됩니다. 사람들이 잘 모르는 건, 그 자신감의 상당 부분이 기분이 아니라 결심이라는 점입니다. 따뜻하게 베푸는 만큼 뒤에서 혼자 지칩니다.',
        strengths: ['어느 모임이든 중심을 잡아 줍니다.', '남들이 망설이는 순간에 먼저 나서는 용기가 있습니다.'],
        shadow: '에너지가 남아 있는 줄 알고 약속을 잡았다가 탈진합니다. 답장이 없는 걸 거절로 받아들이며 상처도 크게 받습니다.',
        love: '좋아하면 숨기지 못합니다. 연애를 숨기지 않고 공개적으로 자랑스러워해 주는 사람에게 마음이 갑니다. 다만 존중받지 못한다고 느끼면 금세 식습니다.',
        work: '리더, 영업, 강연, 공연처럼 존재감 자체가 실력이 되는 일. 성과가 눈에 보이는 자리에서 오래 버팁니다.',
        money: '돈이 들어오면 손이 먼저 나갑니다. 베푸는 마음은 진짜지만, 예산을 같이 봐 줄 사람이 있을 때 계획이 됩니다.',
        body: '화(火)는 심장과 혈액순환. 뜨겁게 달렸다가 푹 쉬는 리듬이 필요합니다. 쉬는 시간을 일정에 먼저 넣으세요.'
      },
      3: {
        name: '촛불', element: '화',
        keywords: ['직관', '집중', '다정함'],
        essence: '작지만 정확한 빛 같은 사람입니다. 어두운 방에서 가장 쓸모가 있습니다.',
        personality: '말하지 않은 것을 먼저 알아챕니다. 작은 디테일을 기억하고 배려가 구체적입니다. 사람이 많아야 편한 타입이 아니라, 마음 맞는 두세 명이면 충분합니다. 그 집중력이 재능이지만, 정작 자신을 알아봐 주지 않을 때 유난히 아픈 이유이기도 합니다.',
        strengths: ['“내 얘기를 진짜로 들어줬다”는 느낌을 줍니다.', '한 가지에 조용히, 오래, 깊게 몰입합니다.'],
        shadow: '생각이 많아 밤에 대화를 되감습니다. 상처를 말하기보다 조용히 물러나고, 그 침묵이 오해를 만듭니다.',
        love: '조용하지만 깊게 사랑합니다. 예민함을 문제가 아니라 정보로 받아 주고, 말한 것을 지키는 사람 곁에서 편안해집니다.',
        work: '공예, 연구, 상담, 편집처럼 오래 집중해야 하는 일. 시끄러운 성과 경쟁보다 결과물의 결로 평가받는 자리가 맞습니다.',
        money: '조심스럽게 씁니다. 문제는 과소비가 아니라 내 값어치를 낮게 부르는 습관입니다.',
        body: '화(火) 중에서도 안쪽으로 타는 불. 걱정이 생기면 잠부터 도망갑니다. 저녁 시간을 지키는 게 곧 건강입니다.'
      },
      4: {
        name: '산', element: '토',
        keywords: ['든든함', '신뢰', '묵직함'],
        essence: '쉽게 흔들리지 않는 사람입니다. 사람들이 당신 위에 계획을 세우고, 당신이 그 자리에 있을 거라고 믿습니다.',
        personality: '말하기 전에 생각하고, 약속하기 전에 마음을 정합니다. 무뚝뚝해 보이지만 속은 깊고, 한번 정한 것은 쉽게 바꾸지 않습니다. 부탁받지 않아도 일을 떠안는 편인데, 무겁다고 말하는 데는 유난히 서툽니다.',
        strengths: ['결국 사람들이 의지하게 되는 사람입니다.', '재미없는 중간 과정을 끝까지 해냅니다.'],
        shadow: '버티는 것을 진전이라고 착각합니다. 바꿔야 할 때를 놓치고, 늦게 바꾸느라 더 큰 비용을 치를 수 있습니다.',
        love: '말보다 꾸준함으로 사랑을 보여 줍니다. 고백을 재촉하기보다 행동을 읽어 주는 사람과 잘 맞습니다.',
        work: '운영, 부동산, 인프라처럼 속도보다 신뢰가 중요한 일. 큰 계획을 실제로 버티게 만드는 사람입니다.',
        money: '한탕보다 축적. 땅, 저축, 오래 들고 갈 자산이 체질에 맞고, 단기 수익 이야기 앞에서는 판단이 흐려집니다.',
        body: '토(土)는 위장과 소화. 삼킨 말이 몸에 쌓입니다. 먹는 시간을 규칙적으로 두는 것만으로도 컨디션이 달라집니다.'
      },
      5: {
        name: '들판', element: '토',
        keywords: ['실용', '포용', '살림'],
        essence: '곁에 있는 사람을 실제로 자라게 하는 사람입니다. 말보다 손이 먼저 나갑니다.',
        personality: '누가 밥을 못 먹었는지 먼저 알아챕니다. 배려가 말이 아니라 행동입니다. 고쳐 주고, 챙겨 주고, 다시 물어봅니다. 주변 사람이 당신 덕에 하루가 굴러가는데, 정작 당신 취향은 몇 년째 기록되지 않는 경우가 많습니다.',
        strengths: ['어떤 자리든 일이 돌아가게 만듭니다.', '신뢰를 만드는 사소한 디테일을 기억합니다.'],
        shadow: '남의 문제를 내 문제처럼 떠안고, 정작 고마움을 못 받으면 서운해합니다. 경계를 긋는 연습이 필요합니다.',
        love: '사랑을 살림처럼 합니다. 매일 챙기고 돌보는 쪽. 다만 내가 뭘 원하는지 먼저 물어봐 주는 사람이 곁에 있어야 오래 갑니다.',
        work: '교육, 돌봄, 총무, 인사처럼 사람과 일이 같이 굴러가는 자리. 팀이 무너지지 않는 이유가 대개 당신입니다.',
        money: '검소함이 복리로 쌓입니다. 물건을 오래 쓰고, 작게 굴러가던 것을 안정적인 수입으로 바꾸는 데 능합니다.',
        body: '소화기와 배. 스트레스를 배로 받습니다. 규칙적인 식사가 남들보다 훨씬 중요합니다.'
      },
      6: {
        name: '칼날', element: '금',
        keywords: ['결단', '직진', '의리'],
        essence: '복잡한 것을 한 번에 자릅니다. 결정해야 할 때 결정하는 사람입니다.',
        personality: '직설적이고, 기분 좋은 사람보다 쓸모 있는 사람이 되고 싶어 합니다. 다들 빙빙 돌던 회의에서 결론을 꺼내는 쪽이 당신입니다. 내 사람에게는 끝까지 의리이고, 그만큼 같은 솔직함을 돌려받기를 바랍니다.',
        strengths: ['미루지 않고 결정합니다.', '편하다고 기준을 굽히지 않는 단단함이 있습니다.'],
        shadow: '문제만 자르려다 사람을 베기도 합니다. 말이 지나친 걸 한참 뒤에야 알아차립니다.',
        love: '좋아하면 직진하고 지켜 줍니다. 돌려 말하지 않는 솔직함을 편하게 받아들이고, 잔소리가 관심의 다른 표현임을 아는 사람이 맞습니다.',
        work: '실행, 엔지니어링, 위기 대응, 법, 스포츠처럼 결정의 질이 곧 실력인 일. 끝내고 재편하는 데 탁월합니다.',
        money: '계산된 위험을 감수합니다. 남의 돈보다 내 일에 거는 편이고, 큰 수익은 대개 직접 만든 것에서 나옵니다.',
        body: '금(金)은 폐와 피부. 가슴과 턱에 긴장이 뭉칩니다. 길게 내쉬는 호흡이 다이어트보다 효과적입니다.'
      },
      7: {
        name: '보석', element: '금',
        keywords: ['정교함', '섬세', '기준'],
        essence: '기준이 높고 그 기준이 눈에 보이는 사람입니다. 좋은 것과 그럭저럭인 것의 차이를 압니다.',
        personality: '전체를 보기 전에 흠이 먼저 눈에 들어옵니다. 덕분에 품질에는 강하고, 자신에게는 유난히 가혹합니다. 머릿속에 늘 완벽한 버전이 있어서 현실의 결과물이 초라해 보이기 쉽습니다. 사람을 가리는 편이라, 당신에게 선택받는 일은 쉬운 일이 아닙니다.',
        strengths: ['손대는 것의 수준을 한 단계 끌어올립니다.', '뭐가 잘못됐는지 10초 안에 봅니다.'],
        shadow: '완벽하지 않으면 시작도 못 합니다. 그 사이에 기회가 지나갑니다.',
        love: '낭만적이고 까다롭습니다. “예쁘다”보다 “여기 이 부분이 좋다”처럼 구체적으로 알아봐 주는 사람에게 마음이 움직입니다.',
        work: '디자인, 편집, 럭셔리, 정밀 가공처럼 좋음과 탁월함의 차이가 곧 상품인 일. 기준을 내가 정할 수 있어야 최고가 됩니다.',
        money: '양보다 질. 적게 사고 좋은 것을 사며, 의미 있는 지출에는 놀랄 만큼 규칙적입니다.',
        body: '폐와 피부, 그리고 소음에 예민한 신경. 환경이 곧 건강입니다. 조용한 공간을 먼저 확보하세요.'
      },
      8: {
        name: '바다', element: '수',
        keywords: ['넓음', '호기심', '유연'],
        essence: '그릇이 크고 지평선이 계속 움직이는 사람입니다. 한 곳에 담기지 않습니다.',
        personality: '거의 모든 것에 흥미가 있어서 함께 있으면 즐겁습니다. 사람들이 조언을 구하는 건 당신이 남보다 큰 그림을 견딜 수 있기 때문입니다. 다만 지평선이 계속 움직여서, 끝내기 전에 다음으로 넘어가는 일이 잦습니다.',
        strengths: ['내 몫이 아니라 전체 구조를 봅니다.', '새 환경에 누구보다 빨리 적응합니다.'],
        shadow: '마음을 정해도 일상이 되면 조용히 빠져나옵니다. 도피가 반복되면 신뢰가 깎입니다.',
        love: '자유와 깊이를 같이 원합니다. 붙잡으려는 사람에게는 금세 멀어지고, 같이 헤엄치는 사람에게는 지루할 틈을 안 줍니다.',
        work: '전략, 여행, 커뮤니케이션, 무역처럼 움직이는 일. 천장이 고정된 자리에서는 답답해합니다.',
        money: '돈이 크게 들어오고 크게 나갑니다. 위험은 가난이 아니라 새는 곳 — 구독, 벌여 놓은 일, 반쯤 투자한 아이디어.',
        body: '수(水)는 신장과 체력의 바닥. 기운이 조수처럼 오르내리니, 휴식은 선택이 아니라 시스템입니다.'
      },
      9: {
        name: '비', element: '수',
        keywords: ['감지', '온화함', '상상력'],
        essence: '조용히 도착해서 모든 것을 적시는 사람입니다. 말 없이 분위기를 바꿉니다.',
        personality: '누가 말하기 전에 방의 기분을 먼저 느낍니다. 상상이 풍부하고, 속마음은 밖으로 보이는 것보다 훨씬 큽니다. 상대가 무슨 말을 할지 미리 아는 경우도 많습니다. 남의 기분을 잘 흡수하기 때문에, 내 생각을 듣고 싶으면 혼자 있는 시간이 꼭 필요합니다.',
        strengths: ['설명하지 않아도 이해받는 느낌을 줍니다.', '갈등의 온도를 낮추는 힘이 있습니다.'],
        shadow: '결정하기보다 흘러가게 두고, 어려운 말 대신 혼자 사라집니다.',
        love: '깊이 공감하면서도 “내가 짐이 되면 어쩌지”를 걱정합니다. 예민함을 숨기지 않아도 되는, 단단한 사람이 필요합니다.',
        work: '글쓰기, 상담, 연구, 음악처럼 섬세함과 오래 보는 눈이 필요한 일. 다들 놓친 패턴을 찾아냅니다.',
        money: '작지만 꾸준하게 모읍니다. 조용히 모으는 데는 강하고, 세게 협상하는 데는 약하니 그 부분만 빌려 오세요.',
        body: '신장, 허리, 수면. 몸은 따뜻함과 규칙, 그리고 늦은 밤을 줄이는 것을 원합니다.'
      }
    },
    yearThemes: {
      0: { god: '상관', hanja: '傷官', keyword: '표현', headline: '올해는 당신 목소리가 무기가 됩니다.', glance: '2027년의 丁은 삼나무에게 상관(傷官) — 재능을 밖으로 꺼내는 별입니다. 속으로만 삼킨 생각을 말로 꺼내야 할 이유가 생기고, 완벽해지기 전에 꺼낸 사람이 이깁니다.', love: '상대 기분을 맞추느라 하던 말을 줄이게 됩니다. 솔직해지는 건 좋지만 잔소리로 넘어가지 않게, 하고 싶은 말은 일찍 부드럽게 꺼내세요. 올해는 삼킨 말의 값이 비쌉니다.', career: '발표, 출간, 런칭처럼 내 이름을 걸 일에 좋습니다. 윗사람이 당신을 다루기 어려워할 수 있는데, 그 불편함이 곧 당신이 얼마나 참아 왔는지 보여 줍니다.', money: '회사 일보다 직접 만든 것에서 돈이 붙을 수 있습니다. 들어온 돈은 쓰기 전에 일정 비율 떼어 두는 지루한 습관으로 지키세요.', move: '완벽해질 때까지 숨겨 둔 것 하나를 이번 달에 꺼내세요.' },
      1: { god: '식신', hanja: '食神', keyword: '여유', headline: '애쓴 만큼 돌아오는 해, 받아들이기만 하면.', glance: '丁은 덩굴에게 식신(食神) — 즐기면서 만들어 내는 별입니다. 2027년은 억지로 뚫기보다 잘 만들고, 만드는 과정을 즐길 때 결과가 따라옵니다.', love: '온기가 자연스럽게 생기고 사람이 모입니다. 다만 편안함이 무뎌짐으로 바뀌기 쉬우니, 관계를 습관에 맡기지 말고 계속 선택해 주세요.', career: '일이 즐거워질 때 실력이 늡니다. 돈이 안 되더라도 하고 싶은 일에 예라고 하고, 그중 돈이 되는 버전을 찾으세요.', money: '화려하지 않지만 꾸준합니다. 결과물과 습관을 쌓기 좋고, 한방을 노리는 데는 약합니다.', move: '잘하고 싶은 것 하나를 정해 매주 같은 시간에 하세요.' },
      2: { god: '겁재', hanja: '劫財', keyword: '경쟁', headline: '실력 있는 사람들이 몰려오는 해, 동료로 만들면 판이 커집니다.', glance: '丁은 태양에게 겁재(劫財) — 같은 그릇을 나눠 쓰는 별입니다. 2027년에는 유능한 사람이 곁에 나타납니다. 경쟁자로 볼지, 함께 판을 키울 사람으로 볼지가 이 해의 갈림길입니다.', love: '친구가 연인이 되거나, 반대로 파트너가 일과 경쟁한다고 느낄 수 있습니다. 마음이 어디로 가는지 말로 분명히 하세요. 올해는 애매한 것이 솔직한 것보다 비쌉니다.', career: '혼자보다 같이 할 때 성과가 큽니다. 단, 시작 전에 몫을 글로 정하세요. 내 약점을 정확히 채워 줄 사람과 손잡는 게 이득입니다.', money: '체면에 쓴 돈, 친구에게 빌려주고 못 받은 돈을 조심하세요. 선물로 줄 각오가 아니면 빌려주지 마세요.', move: '경쟁자 하나를 몫을 정해 협력자로 바꾸세요.' },
      3: { god: '비견', hanja: '比肩', keyword: '주체', headline: '올해의 주인공은 당신입니다.', glance: '丁은 촛불에게 비견(比肩) — 나 자신과 내 편을 뜻하는 별입니다. 2027년은 내 판단으로 움직이기 좋고, 동시에 고집이 시험대에 오릅니다.', love: '내 공간이 필요하고, 남의 계획에 접히는 걸 싫어합니다. 사라지지 말고 그냥 말하세요.', career: '독립, 팀 리드, 내 기준 세우기에 좋은 해. 다만 “내 방식”과 “최선”을 같다고 여기지 마세요.', money: '내 힘으로 버는 능력이 올라갑니다. 싫은 고객에게 아니라고 말할 수 있게 비축을 두세요.', move: '남에게 미뤄 둔 결정 하나를 오늘 가져오세요.' },
      4: { god: '정인', hanja: '正印', keyword: '도움', headline: '누군가 문을 열어 줍니다. 들어가세요.', glance: '丁은 산에게 정인(正印) — 배움과 보호, 인정을 뜻하는 별입니다. 2027년은 스승과 자격, 호의가 들어옵니다. 도움을 빚처럼 여기지 말고 그냥 받는 연습이 필요합니다.', love: '강렬함보다 다정함이 힘을 갖는 해. 마음을 크게 표현하기보다, 고마움을 말로 하는 쪽이 훨씬 효과적입니다.', career: '공부, 자격증, 추천, 선배의 제안. 미뤄 둔 지원을 하기 좋습니다. 올해는 체면보다 직함과 평판이 실제로 도움이 됩니다.', money: '공격보다 방어가 이득입니다. 보험, 저축, 단가 인상 요구처럼 지루한 선택이 값을 합니다.', move: '부끄러워서 못 물어본 것을 한 사람에게 부탁해 보세요.' },
      5: { god: '편인', hanja: '偏印', keyword: '직관', headline: '정답이 정면이 아니라 옆에서 옵니다.', glance: '丁은 들판에게 편인(偏印) — 남다른 공부와 직관의 별입니다. 2027년은 감이 날카로워지지만 집중이 흐트러지기 쉬워, 넓게 벌이기보다 좁고 깊게 파는 쪽이 이깁니다.', love: '평소보다 혼자 있는 시간이 필요합니다. 상대는 그걸 거리로 오해할 수 있으니, 멀어지기 전에 말로 설명하세요.', career: '연구, 색다른 방식, 딱 떨어지는 직함이 없는 전문성에 좋습니다. 이해하기 어려운 결과물 하나는 쉽게 풀어 쓰세요.', money: '틈새 기술, 부업, 오래된 관심사에서 돈이 될 수 있습니다. 월급처럼 규칙적일 거라 기대하지 마세요.', move: '가장 이상한 아이디어에 매주 한 시간을 주고, 6월에 어떻게 됐는지 보세요.' },
      6: { god: '정관', hanja: '正官', keyword: '책임', headline: '맡은 자리가 사람을 만듭니다.', glance: '丁은 칼날에게 정관(正官) — 책임과 질서, 공식적인 인정의 별입니다. 2027년은 맡은 역할을 진지하게 받아들이라는 요청입니다. 직함이든 약속이든, 이제 공개적으로 책임질 차례입니다.', love: '관계에 무게가 생깁니다. 가볍게 만나 온 사이라면 정의를 요구받고, 마음이 정해진 사이라면 공식적인 약속에 힘이 붙습니다.', career: '승진, 시험, 제도권 인정에 유리합니다. 돈을 많이 주는 자리보다, 내 충성이 헛되지 않은 조직을 고르세요.', money: '소득이 더 투명해지고 문서로 남습니다. 계약서는 귀찮은 게 아니라 올해의 보호막입니다.', move: '미루던 서류 하나에 서명하고, 그만둬야 할 일 하나에 아니라고 말하세요.' },
      7: { god: '칠살', hanja: '七殺', keyword: '압박', headline: '압박은 훈련하면 힘이 됩니다.', glance: '丁은 보석에게 칠살(七殺) — 압박과 야심, 담금질의 별입니다. 2027년은 만만치 않습니다. 미뤄 둔 일이 정면으로 오고, 준비됐는지 물어보지 않습니다.', love: '감정의 진폭이 커지고 일이 유난히 개인적으로 느껴집니다. 불안을 설렘으로 착각하지 마세요. 목소리를 키우는 사람보다 내 긴장을 낮춰 주는 사람이 맞습니다.', career: '경쟁, 도전, 어려운 과제를 받는 해. 압박에 연습량과 마감이라는 그릇을 씌우면 실력이 날카로워집니다.', money: '두려움으로 하는 결정, 특히 비싼 결정을 조심하세요. 아드레날린이 솟을 때는 서명하지 마세요.', move: '가장 두려운 것 하나를 측정 가능한 연습 계획으로 바꾸세요.' },
      8: { god: '정재', hanja: '正財', keyword: '착실', headline: '쌓아 온 것에 값을 받는 해.', glance: '丁은 바다에게 정재(正財) — 일한 만큼 들어오는 돈과 안정된 관계의 별입니다. 2027년은 지평선을 조금 양보하고, 숫자가 있는 계약·저축·계획과 맞바꾸라고 권합니다.', love: '사랑이 뿌리내리는 해. 같이 쓰는 돈, 같은 집, 같은 일정처럼 생활로 확인되는 헌신이 잘 자랍니다.', career: '급여, 고정 수입, 예측 가능한 성과가 좋아집니다. 떠돌던 재능을 돈이 되는 형태로 바꾸기 좋은 해입니다.', money: '오랜만에 순탄한 돈의 흐름. 저축을 자동으로 돌려 두고, 지루한 이자를 그냥 받아들이세요. 복리가 대신 벌어 줍니다.', move: '흐르던 재능 하나를 고정된 월 수입으로 바꾸세요.' },
      9: { god: '편재', hanja: '偏財', keyword: '기회', headline: '기회는 사람을 타고 옵니다.', glance: '丁은 비에게 편재(偏財) — 인맥과 기회, 사람을 통해 들어오는 돈의 별입니다. 2027년은 계획에 없던 제안을 가져옵니다. 예라고 말할 용기가 관건입니다.', love: '관계가 바깥으로 열립니다. 새 사람, 새 소개, 넓어진 사회생활. 의심보다 호기심이, 조심보다 열린 태도가 이득입니다.', career: '부업, 소개, 파트너십에 좋습니다. 커피 한 잔 제안에 예라고 하고, 계약서는 나중에 읽지 말고 그 자리에서 읽으세요.', money: '횡재도, 새는 돈도 함께 옵니다. 예상 밖의 수입은 먼저 일정 비율 떼어 오래 가는 곳에 넣으세요.', move: '건너뛸까 했던 약속에 나가세요.' }
    },
    dayBranch: [
      { tag: 'harm', label: '자미 해', title: '가까운 사람과의 잔잔한 마찰', year: '자(子)와 미(未)는 해(害) — 부딪히지만 끊어지지는 않는 사이입니다. 큰 사건보다 잔소리와 서운함이 쌓입니다. 올해는 잠, 작은 예의, 당연하게 여긴 사람을 챙기는 일이 곧 운입니다.', love: '배우자 자리(일지)에 해가 걸립니다. 큰 싸움보다 작은 짜증이 오래 남습니다. 쌓이기 전에 “지금 이게 불편해”라고 말해 두세요.', career: '일은 무난합니다. 마찰은 주로 사적인 쪽이니, 집에서 한 말다툼을 회의로 가져오지만 마세요.', money: '이 각도에서 돈이 직접 흔들리지는 않습니다. 다만 기분이 상해서 지르는 소비를 조심하세요.' },
      { tag: 'clash', label: '축미 충', title: '흔들리는 해, 다시 세우는 해', year: '축(丑)과 미(未)는 충(沖) — 정면으로 부딪히는 각도입니다. 2027년은 계획이 흔들리고 자리가 바뀔 수 있습니다. 버티기만 한 계획보다, 흔들린 뒤 다시 세운 계획이 살아남습니다.', love: '일지가 충을 받습니다. 이사, 결정, 관계의 재정의처럼 모양이 바뀌는 일이 생깁니다. 변화를 재앙이 아니라 정보로 보세요.', career: '2027년 전에 짠 계획은 손봐야 할 수 있습니다. 이동, 이직, 재편이 오히려 유리합니다.', money: '편하다는 이유로 장기 약정에 서명하지 마세요. 올해는 유연함이 이깁니다.' },
      { tag: 'none', label: '직접 각도 없음', title: '2027년은 당신 속도로', year: '올해의 해(未)가 일지 인(寅)을 직접 밀지 않습니다. 큰 외부 압력이 없으니, 결과는 대개 당신이 고르는 일에서 나옵니다. 자유로운 만큼 책임도 큽니다.', love: '충도 합도 없습니다. 사생활을 바깥에서 흔들지 않으니, 관계의 방향은 당신이 정합니다.', career: '해가 진로를 대신 바꿔 주지 않습니다. 꾸준함이 조용히 복리로 쌓이는 해입니다.', money: '구조적인 압박은 없습니다. 결과는 규율이 정합니다.' },
      { tag: 'combine', label: '묘미 반합', title: '성장은 사람에게서 옵니다', year: '묘(卯)와 미(未)는 목(木)으로 가는 반합 — 혼자보다 함께할 때 자라는 각도입니다. 조용한 동맹, 오래 갈수록 단단해지는 관계가 올해의 재산입니다.', love: '일지가 목으로 반합합니다. 곁의 누군가가 당신을 더 당신답게 만듭니다. 올해 맺은 인연은 자라기 좋습니다.', career: '짝을 지으세요. 파트너, 멘토, 작은 팀이 노력을 배로 바꿉니다.', money: '혼자 하는 프로젝트보다 함께하는 프로젝트가 잘 풀립니다.' },
      { tag: 'none', label: '직접 각도 없음', title: '입고 나가면 되는 해', year: '미(未)가 진(辰)을 밀지도 당기지도 않습니다. 날씨가 고요한 해라, 크게 흔들리기보다 평소의 리듬이 그대로 쌓입니다.', love: '충도 합도 없습니다. 특별한 사건보다 일상의 반복이 관계를 만듭니다.', career: '해가 대신 밀어주지 않으니, 스스로 속도를 내야 합니다.', money: '구조적 압박은 없습니다. 규율이 전부입니다.' },
      { tag: 'support', label: '사미 화의 흐름', title: '온기가 뒤에서 쌓입니다', year: '사(巳)와 미(未)는 불의 기운을 서로 북돋습니다. 화려하진 않지만 뒤에서 온기가 쌓이는 해. 새로 시작하기보다 하던 것을 완성하기에 좋습니다.', love: '평소보다 애정 표현이 쉽게 나옵니다. 당연하게 여기지 말고 말과 행동으로 꺼내 쓰세요.', career: '소란 없이 탄력이 붙습니다. 시작보다 마무리가 잘 되는 해입니다.', money: '편안한 편. 기분이 좋아서 따라가는 지출만 조심하세요.' },
      { tag: 'combine', label: '오미 육합', title: '맺어지는 해', year: '오(午)와 미(未)는 육합 — 열두 지지 중에서도 강한 결합입니다. 사람과 사람이 이어지고, 누가 내 편인지 분명해지는 해입니다.', love: '올해 가장 강한 관계 각도. 관계가 약속으로 움직이고, 공개적으로 분명해지기 좋습니다. 진지한 만남이라면 밀어도 좋습니다.', career: '사람을 통해 더 보입니다. 파트너십이 내 이름값을 올려 줍니다.', money: '차가운 계산보다 따뜻한 관계를 따라 돈이 옵니다.' },
      { tag: 'repeat', label: '미가 미를 만남', title: '같은 수업을 두 번', year: '일지가 올해의 지지와 똑같습니다. 작년에 배운 주제가 다시 돌아오고, 두 번째가 진짜 시험입니다. 새 일을 벌이기보다 하던 일을 끝내는 해.', love: '같은 주제가 두 번 옵니다. 이번엔 피하지 말고 답해 보세요. 그게 배웠다는 증거입니다.', career: '예전 기회가 다시 돌아올 수 있습니다. 지난번보다 준비되어 있습니다.', money: '새로움보다 마무리. 되는 일을 끝내고 반복하는 쪽이 이깁니다.' },
      { tag: 'none', label: '직접 각도 없음', title: '조용한 진전의 해', year: '미(未)가 신(申)을 건드리지 않습니다. 눈에 띄는 사건은 적지만, 조용히 쌓이는 진전에 좋은 해입니다.', love: '바깥에서 흔들리지 않으니, 관계는 당신이 쓰는 만큼 자랍니다.', career: '해가 진로를 대신 바꿔 주지 않습니다. 꾸준함이 복리로 쌓입니다.', money: '구조적 압박은 없습니다. 결과는 규율이 정합니다.' },
      { tag: 'none', label: '직접 각도 없음', title: '일이 바빠지는 해', year: '미(未)의 압박이 사생활보다 일 쪽으로 떨어집니다. 관계와 일을 분리해 두면 훨씬 편안한 해입니다.', love: '충도 합도 없습니다. 바쁘다는 핑계로 관계를 미루지 마세요.', career: '일이 몰릴 수 있습니다. 우선순위를 정해 두면 오히려 성과가 납니다.', money: '구조적 압박은 없습니다. 일한 만큼 들어옵니다.' },
      { tag: 'punish', label: '술미 형', title: '오래된 마찰이 정산을 요청합니다', year: '술(戌)과 미(未)는 형(刑) — 오래된 문제가 다시 올라오는 각도입니다. 가족 패턴, 경계, 서운함이 정산을 요청합니다. 불편하지만 이번에 정리하면 오래 갑니다.', love: '일지에 형이 걸립니다. 묵힌 서운함과 가족 문제가 다시 말을 겁니다. 미루면 커지고, 말하면 정리됩니다.', career: '권위와 부딪힐 수 있습니다. 기록을 남기고, 감정이 아니라 사실로 말하세요.', money: '공유 자금과 가족 의무의 세부 조항을 꼭 확인하세요.' },
      { tag: 'combine', label: '해미 목합', title: '묻힌 것이 자라기 시작합니다', year: '해(亥)와 미(未)는 목(木)으로 가는 합입니다. 지금 심은 것이 나중에 자랍니다. 올해의 눈에 보이는 수확만으로 판단하지 마세요.', love: '천천히 타는 인연, 몇 달이 지나야 분명해지는 마음. 조급해하지 말고 시간을 주세요.', career: '지금 시작하는 장기 프로젝트는 남다른 지구력을 갖습니다.', money: '조용한 성장. 작고 꾸준한 투입이 한 번의 큰 움직임을 이깁니다.' }
    ],
    monthNotes: {
      bigyeon: '내 일이 먼저인 달. 혼자 결정하고 밀어붙이기 좋습니다. 다만 분위기가 좋다고 다 동의한 건 아닙니다.',
      geobjae: '사람과 돈이 한자리에 모이는 달. 같이 하되 몫은 시작 전에 글로 정하세요.',
      sikshen: '만들고 발표하기 좋은 달. 요리, 글, 결과물 — 즐길수록 잘 풀립니다.',
      sanggwan: '할 말이 생기는 달. 눈에 띄는 만큼 조용히 있길 바라는 사람과 부딪힙니다.',
      pyeonjae: '기회가 사람을 타고 오는 달. 일단 예라고 하고 조건은 그다음에 보세요.',
      jeongjae: '돈과 약속이 차분히 쌓이는 달. 서명하고 모으기 좋습니다.',
      chilsha: '압박이 몰리는 달. 훈련하듯 정리하고, 두려운 마음으로 협상하지 마세요.',
      jeonggwan: '구조가 편이 되는 달. 지원하고, 맡고, 서류를 챙기세요.',
      pyeonin: '엉뚱한 데서 답이 보이는 달. 혼자 생각할 시간을 꼭 두세요.',
      jeongin: '도움을 받을 수 있는 달. 멘토에게, 연장을, 도움을 그냥 청하세요.'
    },
    elementAdvice: [
      { key: '목', line: '시작하는 힘, 계획, 첫걸음.', practice: '답장하기 전에 5분 밖을 걷고, 매주 한 줄 계획을 적어 두세요. 책상을 동쪽으로, 초록 식물 하나.' },
      { key: '화', line: '드러내는 힘, 온기, 용기.', practice: '일주일에 한 번은 하고 싶은 말을 밖에서 꺼내세요. 땀이 날 만큼 움직이고, 아침 햇빛을 쬐고, 웃게 만드는 사람을 곁에 두세요.' },
      { key: '토', line: '규칙, 집, 소화.', practice: '먹는 시간을 정하고, 집 한쪽은 진짜로 치우세요. 느린 근력 운동, 맨발로 땅 밟기, 실제로 보는 가계부.' },
      { key: '금', line: '명료함, 경계, 호흡.', practice: '싫다는 말을 미리 적어 두세요. 숨은 길게 내쉬고, 물건과 약속은 적게 그리고 확실하게.' },
      { key: '수', line: '휴식, 깊이, 흐름.', practice: '잠을 마감처럼 지키고, 다섯 가지를 얕게보다 하나를 깊게. 파란색, 물, 아무 일도 없는 시간.' }
    ],
    strength: {
      strong: '일간이 든든합니다. 사주가 내 편을 빼앗기보다 많이 줍니다. 위험은 약함이 아니라, 늘 하던 방식에 너무 기대는 것입니다.',
      balanced: '일간이 굶지도 잠기지도 않았습니다. 이 균형은 적응력이라는 장점입니다. 동시에, 올해 밀려오는 일은 당신이 소홀히 해 온 영역에서 느껴집니다.',
      delicate: '일간이 가볍게 지지받습니다. 사주가 주는 것보다 요구하는 게 많습니다. 그래서 예민하고 폭이 넓습니다. 휴식, 동료, 좋은 환경은 사치가 아니라 필수입니다.'
    },
    academic: {
      0: { headline: '설명하면서 배우세요.', text: '상관(傷官)은 재능을 밖으로 꺼내는 별입니다. 남에게 설명할 때 가장 빨리 외워집니다. 발표, 과외, 스터디 발표, 이름이 남는 시험에 유리합니다. 통째로 외우기보다 왜 그런지 이해하는 쪽이 오래갑니다.' },
      1: { headline: '올해는 넓이보다 깊이.', text: '식신(食神)은 즐기면서 익히는 별. 공부가 재미있어질 때 실력이 늡니다. 과목 수를 줄이고 한 과목을 오래 보세요. 한 달에 몰아치는 것보다 매주 꾸준히가 이깁니다.' },
      2: { headline: '같이 공부하되, 비교는 마세요.', text: '겁재(劫財)는 경쟁자와 스터디 메이트를 함께 데려옵니다. 역할을 나누면 그룹 공부가 혼자보다 효과적입니다. 다만 남과 나를 자꾸 견주는 습관이 집중을 새게 합니다.' },
      3: { headline: '내 방식이 곧 정답입니다.', text: '비견(比肩)은 자기 판단을 세우는 별. 남이 짜 준 계획보다 내 생활에 맞는 공부법을 만드세요. 혼자 하는 공부가 잘 맞지만, 도움을 거절할 필요는 없습니다.' },
      4: { headline: '스승과 자격증이 기회입니다.', text: '정인(正印)은 배움과 자격의 별. 등록, 지원, 추천서, 공인 자격에 힘이 붙습니다. 부탁 좀 했다고 실력이 줄지 않습니다. 올해는 추천서를 청할 해입니다.' },
      5: { headline: '이상한 질문을 따라가세요.', text: '편인(偏印)은 틈새와 독특한 방법의 별. 남들이 안 보는 각도에서 답이 나옵니다. 집중이 흔들리기 쉬우니, 재미난 아이디어에 매주 정해진 시간을 주세요.' },
      6: { headline: '구조가 곧 지름길입니다.', text: '정관(正官)은 시험과 제도, 마감의 별. 시간표와 기출, 공식 요건이 올해는 편입니다. 자격증, 승진 시험처럼 정해진 길이 있는 공부에 강합니다.' },
      7: { headline: '주제보다 압박을 다루세요.', text: '칠살(七殺)은 공부를 신경전으로 만듭니다. 실력은 생각보다 큽니다. 시험을 미리 모의로 치르고, 마감을 단단히 잡고, 몸도 같이 훈련하세요.' },
      8: { headline: '재능을 자격으로 바꾸세요.', text: '정재(正財)는 결과가 돈으로 이어지는 공부에 유리합니다. 반쯤 배운 기술은 접고, 자격증이나 납품으로 이어지는 과정을 끝까지 가세요.' },
      9: { headline: '사람과 자리에서 배우세요.', text: '편재(偏財)는 인맥으로 기회가 오는 별. 책만큼 세미나, 모임, 소개가 중요합니다. 초대받으면 가 보세요. 다만 혼자 공부하는 시간 하나는 꼭 지키세요.' }
    }
  };

  /* ── Monthly ten-god lines ───────────────────────────────────────────── */

  var MONTH_NOTES = {
    bigyeon: 'Your own agenda leads. Good for solo work and decisions; do not mistake momentum for agreement.',
    geobjae: 'Peers and money share a table. Collaborate, but agree the split in writing before you start.',
    sikshen: 'Output flows easily — make, publish, cook, build. Pleasure is productive now.',
    sanggwan: 'Say the thing. Visibility rises, and so does friction with anyone who prefers you quiet.',
    pyeonjae: 'Opportunity comes through people and side doors. Say yes first, then read the terms.',
    jeongjae: 'Steady money and steady promises. A good month to sign, save, and commit.',
    chilsha: 'Pressure concentrates. Train, cut what is unnecessary, and do not negotiate from fear.',
    jeonggwan: 'Structure helps you: apply, commit, take the title, keep the document.',
    pyeonin: 'Insight arrives off-schedule. Protect the quiet hours it needs.',
    jeongin: 'Support is available — ask for the mentor, the extension, the help.',
  };

  var ELEMENT_ADVICE = [
    { key: 'Wood', line: 'Growth, planning, the first move.', practice: 'Walk outside before you answer messages. Keep a written plan with one line per week. Green, east-facing desks and living plants help you more than you think.' },
    { key: 'Fire', line: 'Visibility, warmth, courage.', practice: 'Say the visible thing once a week. Train hard enough to sweat. Morning light on your face, red accents, and people who make you laugh.' },
    { key: 'Earth', line: 'Routine, home, digestion.', practice: 'Eat at regular hours and keep one corner of your home genuinely tidy. Slow weights, bare feet on the ground, and a budget you actually look at.' },
    { key: 'Metal', line: 'Clarity, boundaries, breath.', practice: 'Write the boundary before you need it. Breathe out longer than you breathe in. Fewer, better objects; fewer, clearer commitments.' },
    { key: 'Water', line: 'Rest, depth, flow.', practice: 'Protect sleep like a deadline. Study one thing deeply rather than five things shallowly. Water nearby, blue and black, and unscheduled time.' },
  ];

  var STRENGTH_TEXT = {
    strong: 'Your Day Master is well supported: the chart gives you more of your own element than it takes away. Your risk is not weakness but over-reliance on your default mode.',
    balanced: 'Your Day Master is neither starved nor swamped. That balance is a gift — it makes you adaptable — and it also means the year’s push will be felt in the area you have been neglecting.',
    delicate: 'Your Day Master is lightly supported: the chart asks more of you than it hands you. That produces sensitivity and range, and it makes rest, allies and a good environment non-negotiable rather than optional.',
  };

  function monthPillars2027(lang) {
    // 2027 is 丁未; the Tiger month of a 丁 year opens with 壬寅.
    var stems = [8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    var branches = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1];
    var names = lang === 'ko'
      ? ['2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월', '2028년 1월']
      : ['February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'January 2028'];
    return stems.map(function (s, i) {
      return { stem: s, branch: branches[i], month: names[i], hanja: '甲乙丙丁戊己庚辛壬癸'[s] + '子丑寅卯辰巳午未申酉戌亥'[branches[i]] };
    });
  }

  function buildReport(chart, opts) {
    opts = opts || {};
    if (opts.lang === 'ko') return buildReportKo(chart);
    return buildReportEn(chart, opts);
  }

  function buildReportEn(chart, opts) {
    opts = opts || {};
    var dm = chart.dayMaster;
    var arch = ARCHETYPES[dm.stem];
    var theme = YEAR_THEMES[dm.stem];
    var interaction = DAY_BRANCH_2027[chart.pillars.day.branch];
    var el = chart.elements;
    var weakest = 0;
    for (var i = 1; i < 5; i++) if (el.counts[i] < el.counts[weakest]) weakest = i;
    var strongest = 0;
    for (var j = 1; j < 5; j++) if (el.counts[j] > el.counts[strongest]) strongest = j;

    var sections = [];

    sections.push({
      id: 'glance',
      title: '2027 at a glance',
      paras: [
        'The Fire Goat year runs from ' + S.startText + ' to ' + S.endText + '. 丁 is yin fire — candlelight rather than sunlight: warm, intimate, and precise. It sits on 未, the Goat, an earth branch that stores wood and hides a little fire of its own. The weather of the year is therefore slow warmth on cultivated ground: nothing explodes, but what has been planted becomes visible.',
        'Your Day Master is ' + arch.name + ' (' + dm.english + '). ' + theme.glance,
        interaction.title + '. ' + interaction.year,
      ],
      preview: interaction.title, 
    });

    sections.push({
      id: 'keys',
      title: '2027 in three words',
      words: [theme.keyword, arch.keywords[0], arch.keywords[1]],
      paras: ['Three words for your 2027: ' + theme.keyword + ', ' + arch.keywords[0] + ', ' + arch.keywords[1] +
        '. ' + theme.headline + ' ' + arch.essence],
      preview: theme.keyword + ' · ' + arch.keywords[0] + ' · ' + arch.keywords[1],
    });

    sections.push({
      id: 'love',
      title: 'Love & relationships',
      paras: [arch.love, theme.love, interaction.love.replace(/^• /, '')],
      preview: arch.love.split('. ')[0] + '.',
    });

    sections.push({
      id: 'wealth',
      title: 'Wealth',
      paras: [arch.money, theme.money, interaction.money],
      preview: theme.money.split('. ')[0] + '.',
    });

    sections.push({
      id: 'career',
      title: 'Career & calling',
      paras: [arch.work, theme.career, interaction.career],
      preview: theme.career.split('. ')[0] + '.',
    });

    var acad = ACADEMIC[dm.stem];
    sections.push({
      id: 'study',
      title: 'Study & exams',
      paras: [acad.text],
      preview: acad.headline,
    });

    sections.push({
      id: 'body',
      title: 'Body & energy',
      paras: [arch.body, STRENGTH_TEXT[dm.strength] + ' ' + 'Your element balance leans ' + S_WORD(strongest) + ', and ' + S_WORD(weakest) + ' is the quietest in your chart — the practice below is built around that.'],
      preview: arch.body.split('. ')[0] + '.',
    });

    var months = monthPillars2027('en').map(function (m) {
      var god = tenGodFromData(dm.stem, m.stem, 'en');
      return { month: m.month, hanja: m.hanja, god: god.en, note: MONTH_NOTES[god.key] };
    });
    sections.push({
      id: 'months',
      title: 'Month by month',
      months: months,
      paras: ['Each month carries its own stem and branch. Read these as weather, not verdicts: the months where the ten god matches something you already need are the ones to schedule boldly.'],
      preview: months[0].month + ': ' + months[0].god + ' — ' + months[0].note.split('. ')[0] + '.',
    });

    var sharp = null;
    ['Seven Killings', 'Hurting Officer', 'Rival'].forEach(function (g) {
      if (!sharp) months.forEach(function (m) { if (!sharp && m.god === g) sharp = m; });
    });
    if (!sharp) sharp = months[0];
    sections.push({
      id: 'caution',
      title: 'The month to tread carefully',
      paras: ['The month to handle with care is ' + sharp.month + ' (' + sharp.hanja + ' · ' + sharp.god + '). ' + sharp.note +
        ' Postpone irreversible decisions — contracts, confessions, resignation letters — and leave slack in the calendar.',
        'Momentum differs month to month: decide in the morning and spend a day later, and 2027 will treat you better.'],
      preview: sharp.month + ' · ' + sharp.god,
    });

    sections.push({
      id: 'toolkit',
      title: 'Your element toolkit',
      paras: [
        'You have most ' + ELEMENT_ADVICE[strongest].key.toLowerCase() + ' and least ' + ELEMENT_ADVICE[weakest].key.toLowerCase() + '. Traditional practice reads the missing element as the one that needs deliberate invitation rather than the one that is "bad".',
        ELEMENT_ADVICE[weakest].line + ' ' + ELEMENT_ADVICE[weakest].practice,
      ],
      preview: ELEMENT_ADVICE[weakest].line,
    });

    var luckColor = ['green', 'coral red', 'butter yellow', 'silver grey', 'blue'][weakest];
    sections.push({
      id: 'luck',
      title: 'Your 2027 luck ritual',
      paras: ['Your lucky colour is ' + luckColor + ' — the colour that borrows the element your chart is short of, so keep one small thing of it nearby. ' +
        ELEMENT_ADVICE[weakest].practice + ' Repeat those three things for three months and the difference shows.'],
      preview: 'Lucky colour — ' + luckColor,
    });

    sections.push({
      id: 'move',
      title: 'Your 2027 move',
      paras: [theme.move, interaction.tag === 'none' ? 'Because the year does not aspect your day branch directly, the deciding factor is repetition: choose one practice and keep it for twelve months.' : 'The year does touch your day branch (' + interaction.label + '), so the change it brings will feel personal. Work with it rather than waiting it out.'],
      preview: theme.move,
    });

    return {
      archetype: arch,
      theme: theme,
      interaction: interaction,
      weakest: ELEMENT_ADVICE[weakest],
      strongest: ELEMENT_ADVICE[strongest],
      sections: sections,
    };
  }

  function buildReportKo(chart) {
    var dm = chart.dayMaster;
    var arch = KO.archetypes[dm.stem];
    var theme = KO.yearThemes[dm.stem];
    var interaction = KO.dayBranch[chart.pillars.day.branch];
    var el = chart.elements;
    var weakest = 0, strongest = 0;
    for (var i = 1; i < 5; i++) {
      if (el.counts[i] < el.counts[weakest]) weakest = i;
      if (el.counts[i] > el.counts[strongest]) strongest = i;
    }
    var strongWord = dm.strength === 'strong' ? '든든히' : dm.strength === 'delicate' ? '가볍게' : '고르게';
    var sections = [];

    sections.push({
      id: 'glance',
      title: KO.sections.glance,
      paras: [
        '화염소의 해는 ' + KO.year.startText + '부터 ' + KO.year.endText + '까지입니다. 丁은 음화라 햇빛보다 촛불에 가깝습니다. 따뜻하고 친밀하고 정확한 기운입니다. 그 위에 놓인 未는 염소 자리로, 목(木)을 저장하고 작은 불을 품은 땅입니다. 그래서 올해의 날씨는 잘 가꾼 땅 위의 느린 온기입니다. 터지는 일은 없지만, 심어 둔 것이 보이기 시작합니다.',
        '당신의 일간은 ' + arch.name + '(' + (dm.yinYang === 'Yang' ? '양 ' : '음 ') + ['목', '화', '토', '금', '수'][dm.element] + ')입니다. ' + theme.glance,
        interaction.title + '. ' + interaction.year
      ],
      preview: interaction.title
    });

    sections.push({
      id: 'keys',
      title: KO.sections.keys,
      words: [theme.keyword, arch.keywords[0], arch.keywords[1]],
      paras: ['2027년을 세 단어로 줄이면 ' + theme.keyword + ' · ' + arch.keywords[0] + ' · ' + arch.keywords[1] +
        '입니다. ' + theme.headline + ' ' + arch.essence],
      preview: theme.keyword + ' · ' + arch.keywords[0] + ' · ' + arch.keywords[1]
    });

    sections.push({
      id: 'love',
      title: KO.sections.love,
      paras: [arch.love, theme.love, interaction.love.replace(/^• /, '')],
      preview: arch.love.split('. ')[0] + '.'
    });

    sections.push({
      id: 'wealth',
      title: KO.sections.wealth,
      paras: [arch.money, theme.money, interaction.money],
      preview: theme.money.split('. ')[0] + '.'
    });

    sections.push({
      id: 'career',
      title: KO.sections.career,
      paras: [arch.work, theme.career, interaction.career],
      preview: theme.career.split('. ')[0] + '.'
    });

    var acad = KO.academic[dm.stem];
    sections.push({
      id: 'study',
      title: KO.sections.study,
      paras: [acad.text],
      preview: acad.headline
    });

    sections.push({
      id: 'body',
      title: KO.sections.body,
      paras: [arch.body, KO.strength[dm.strength] + ' ' + '오행은 ' + ['목', '화', '토', '금', '수'][strongest] +
        ' 쪽으로 기울고 ' + josa(['목', '화', '토', '금', '수'][weakest], '이', '가') + ' 가장 조용합니다. 아래 연습은 그 기준으로 짜여 있습니다.'],
      preview: arch.body.split('. ')[0] + '.'
    });

    var months = monthPillars2027('ko').map(function (m) {
      var god = tenGodFromData(dm.stem, m.stem, 'ko');
      return { month: m.month, hanja: m.hanja, god: god.ko, note: KO.monthNotes[god.key] };
    });
    sections.push({
      id: 'months',
      title: KO.sections.months,
      months: months,
      paras: ['각 달에는 자기 천간과 지지가 있습니다. 단정이 아니라 날씨로 읽으세요. 십성이 이미 필요한 것과 맞는 달에 과감히 일정을 잡으면 됩니다.'],
      preview: months[0].month + ': ' + months[0].god + ' — ' + months[0].note.split('. ')[0] + '.'
    });

    var sharp = null;
    ['칠살', '상관', '겁재'].forEach(function (g) {
      if (!sharp) months.forEach(function (m) { if (!sharp && m.god === g) sharp = m; });
    });
    if (!sharp) sharp = months[0];
    sections.push({
      id: 'caution',
      title: KO.sections.caution,
      paras: ['올해 유난히 조심할 달은 ' + sharp.month + '(' + sharp.hanja + ' · ' + sharp.god + ')입니다. ' + sharp.note +
        ' 이 달에는 큰 계약, 고백, 이직 서류처럼 되돌리기 어려운 결정을 미루고, 일정에 여유를 두세요.',
        '달마다 기세가 다르니, 중요한 결정은 오전에 하고 지출은 하루 뒤에 하는 습관이 2027년에 특히 잘 맞습니다.'],
      preview: sharp.month + ' · ' + sharp.god
    });

    sections.push({
      id: 'toolkit',
      title: KO.sections.toolkit,
      paras: [
        '당신에게 가장 많은 오행은 ' + KO.elementAdvice[strongest].key + '이고 가장 적은 것은 ' + KO.elementAdvice[weakest].key +
          '입니다. 전통적으로 부족한 오행은 “나쁜 것”이 아니라 의식적으로 초대해야 하는 것으로 읽습니다.',
        KO.elementAdvice[weakest].line + ' ' + KO.elementAdvice[weakest].practice
      ],
      preview: KO.elementAdvice[weakest].line
    });

    var luckColor = ['초록', '코랄 레드', '버터 옐로', '실버 그레이', '블루'][weakest];
    sections.push({
      id: 'luck',
      title: KO.sections.luck,
      paras: ['행운의 색은 ' + luckColor + '입니다. 부족한 ' + KO.elementAdvice[weakest].key + '의 기운을 빌려 오는 색이니, 소품 하나쯤 곁에 두세요. ' +
        KO.elementAdvice[weakest].practice + ' 세 가지를 3개월만 반복해 보면 차이가 납니다.'],
      preview: '행운의 색 — ' + luckColor
    });

    sections.push({
      id: 'move',
      title: KO.sections.move,
      paras: [theme.move, interaction.tag === 'none'
        ? '해가 일지를 직접 건드리지 않으므로 결정하는 것은 반복입니다. 연습 하나를 골라 열두 달 지키세요.'
        : '해가 일지(' + interaction.label + ')를 건드리므로 변화가 개인적으로 느껴질 것입니다. 기다리지 말고 함께 쓰세요.'],
      preview: theme.move
    });

    return {
      archetype: arch, theme: theme, interaction: interaction,
      weakest: KO.elementAdvice[weakest], strongest: KO.elementAdvice[strongest],
      sections: sections, lang: 'ko'
    };
  }

  function S_WORD(i) { return ['Wood', 'Fire', 'Earth', 'Metal', 'Water'][i]; }

  var GOD_KEYS = { bigyeon: 'Companion', geobjae: 'Rival', sikshen: 'Eating God', sanggwan: 'Hurting Officer', pyeonjae: 'Indirect Wealth', jeongjae: 'Direct Wealth', chilsha: 'Seven Killings', jeonggwan: 'Direct Officer', pyeonin: 'Indirect Resource', jeongin: 'Direct Resource' };
  var GOD_KO = { bigyeon: '비견', geobjae: '겁재', sikshen: '식신', sanggwan: '상관', pyeonjae: '편재', jeongjae: '정재', chilsha: '칠살', jeonggwan: '정관', pyeonin: '편인', jeongin: '정인' };

  function tenGodFromData(dayStem, otherStem, lang) {
    var stemEl = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
    var d = stemEl[dayStem], o = stemEl[otherStem];
    var same = (dayStem % 2) === (otherStem % 2);
    var rel = ((o - d) % 5 + 5) % 5;
    var key;
    if (rel === 0) key = same ? 'bigyeon' : 'geobjae';
    else if (rel === 1) key = same ? 'sikshen' : 'sanggwan';
    else if (rel === 2) key = same ? 'pyeonjae' : 'jeongjae';
    else if (rel === 3) key = same ? 'chilsha' : 'jeonggwan';
    else key = same ? 'pyeonin' : 'jeongin';
    return { key: key, en: GOD_KEYS[key], ko: GOD_KO[key] };
  }

  function freeTeaser(chart, lang) {
    if (lang === 'ko') return freeTeaserKo(chart);
    var dm = chart.dayMaster;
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
      yearExtra: DAY_BRANCH_2027[chart.pillars.day.branch].title,
    };
  }

  function freeTeaserKo(chart) {
    var dm = chart.dayMaster;
    var arch = KO.archetypes[dm.stem];
    var theme = KO.yearThemes[dm.stem];
    return {
      archetypeName: arch.name,
      essence: arch.essence,
      keywords: arch.keywords,
      yearLine: '2027년, 화염소는 당신에게 ' + theme.god + '의 해로 옵니다 — ' + theme.keyword + '의 해. ' + theme.headline,
      yearDetail: theme.glance,
      yearExtra: KO.dayBranch[chart.pillars.day.branch].title,
    };
  }

  function archetype(stem, lang) { return lang === 'ko' ? KO.archetypes[stem] : ARCHETYPES[stem]; }
  function yearTheme(stem, lang) { return lang === 'ko' ? KO.yearThemes[stem] : YEAR_THEMES[stem]; }
  function dayBranchText(branch, lang) { return lang === 'ko' ? KO.dayBranch[branch] : DAY_BRANCH_2027[branch]; }
  function academic(stem, lang) { return lang === 'ko' ? KO.academic[stem] : ACADEMIC[stem]; }

  return {
    YEAR_2027: S,
    ARCHETYPES: ARCHETYPES,
    YEAR_THEMES: YEAR_THEMES,
    DAY_BRANCH_2027: DAY_BRANCH_2027,
    MONTH_NOTES: MONTH_NOTES,
    ELEMENT_ADVICE: ELEMENT_ADVICE,
    ACADEMIC: ACADEMIC,
    SECTIONS: SECTIONS,
    KO: KO,
    GOD_KO: GOD_KO,
    archetype: archetype,
    yearTheme: yearTheme,
    dayBranchText: dayBranchText,
    academic: academic,
    freeTeaser: freeTeaser,
    buildReport: buildReport,
    tenGodFromData: tenGodFromData,
  };
});
