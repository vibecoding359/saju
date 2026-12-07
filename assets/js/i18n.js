/*!
 * i18n.js — the interface dictionary (English default, Korean on one tap).
 *
 * Only interface copy lives here. The readings themselves are generated in
 * reading.js / compat-reading.js / lifetime-reading.js, which take the same
 * `lang` value. The chosen language is a non-personal UI preference and the
 * only thing stored besides an unlock flag.
 */
(function (root) {
  'use strict';

  var STRINGS = {
    en: {
      'meta.title': '4pillars — Korean Saju for 2027, love and compatibility',
      'meta.description': 'Korean saju (four pillars) calculated from your birth date and time. A free chart and personality reading, a 2027 report, a lifetime love reading, and a two-person compatibility report.',

      'nav.how': 'How it works',
      'nav.report': 'The reports',
      'nav.cta': 'Read my chart',
      'lang.aria': 'Language',

      'hero.eyebrow': 'Korean Saju · 四柱 · 2027 Fire Goat',
      'hero.soloTitle': 'Your 2027,<br><em>written in your birth chart.</em>',
      'hero.soloLede': '4pillars reads a life from the year, month, day and hour you were born. Enter them once — get your chart, your element balance, and what 丁未, the Fire Goat, is asking of you.',
      'hero.lifetimeTitle': 'The shape of your love life,<br><em>written before you met anyone.</em>',
      'hero.lifetimeLede': 'Your chart carries ten-year luck cycles and a spouse star. Read together, they show when love tends to arrive, who fits you, and the pattern you keep repeating.',
      'hero.compatTitle': 'Two charts.<br><em>One honest answer.</em>',
      'hero.compatLede': 'Enter both birth dates — yours and theirs. We read how each Day Master sees the other, where the branches combine or clash, and what the two of you are actually like together.',

      'tab.solo': '2027',
      'tab.lifetime': 'Lifetime love',
      'tab.compat': 'Compatibility',
      'tab.soloPrice': '$1.99',
      'tab.lifetimePrice': '$1.99',
      'tab.compatPrice': '$2.99',
      'tab.soloFull': '2027 Fortune',
      'tab.lifetimeFull': 'Lifetime Love',
      'tab.compatFull': 'Compatibility',

      'form.soloHead': 'Your birth data',
      'form.lifetimeHead': 'Your birth data',
      'form.compatHead': 'Both birth dates',
      'form.soloSub': 'Used once, on this device. Nothing is sent anywhere.',
      'form.lifetimeSub': 'Gender sets the direction of your luck cycles, so it is needed here.',
      'form.compatSub': 'Two charts, read together. Neither is stored or sent.',
      'form.date': 'Date of birth',
      'form.time': 'Time of birth',
      'form.unknown': 'I don’t know my birth time',
      'form.hintTime': 'Used for the hour pillar. In Korea the reading uses true solar time (−30 min), so hour windows sit 30 minutes after the clock.',
      'form.hintUnknown': 'We’ll read three pillars. The hour can change the reading, so add it later if you find it.',
      'form.gender': 'Gender',
      'form.female': 'Female',
      'form.male': 'Male',
      'form.none': 'Not saying',
      'form.optional': 'optional',
      'form.required': 'needed',
      'form.genderHint': 'Only used for the classical partner-star reading.',
      'form.genderHintLove': 'Sets the direction of your ten-year cycles and which star is your spouse star.',
      'form.tz': 'Birth time zone',
      'form.tzHint': 'Solar terms are timed to the minute. If you were born far from where you live now, set your birthplace.',
      'form.you': 'You',
      'form.them': 'Them',
      'form.personA': 'Person A — you',
      'form.personB': 'Person B — them',
      'form.submitSolo': 'Read my chart — free',
      'form.submitLifetime': 'Read my love cycles — free',
      'form.submitCompat': 'Read our compatibility — free',
      'form.privacy': 'Your birth details are never stored and never sent to a server.',
      'form.note': 'A traditional reading, offered for reflection. Not advice, not a prediction.',
      'form.errDate': 'Please enter a date of birth.',
      'form.errRange': 'This calculator covers births from 1900 to 2050.',
      'form.errGender': 'Choose female or male — the luck cycles need it.',
      'form.phDate': 'YYYY-MM-DD (e.g. 1995-03-21)',
      'form.errDateFormat': 'Type the date as YYYY-MM-DD — 1995-03-21, or just 19950321.',
      'form.errDateInvalid': 'That date doesn’t exist. Check the month and the day.',
      'form.errFuture': 'That date is in the future. Check the birth date.',
      'form.demoSolo': 'Try an example chart first',
      'form.demoLove': 'Try an example love chart',
      'form.demoCompat': 'Try an example couple',
      'form.demoGo': 'Try it',

      'result.eyebrow': 'Your chart',
      'result.title': 'The four pillars of',
      'result.change': 'Change birth data',
      'result.share': 'Download my card',
      'result.pillars': '4pillars',
      'result.elements': 'Five-element balance',
      'result.daymaster': 'Your Day Master',
      'result.nature': 'Your nature',
      'result.strengths': 'What you do well',
      'result.shadow': 'The shadow',
      'result.yearEyebrow': '2027 · The Fire Goat',
      'result.reportEyebrow': 'The full reading',
      'result.recap': 'The chart this report was written from',
      'product.solo': 'The 2027 Fire Goat Report',
      'product.soloLede': 'Twelve chapters written from your chart: three keywords, love, money, career, study, body, all twelve months, the month to tread carefully, your element toolkit, a luck ritual and the one move that matters. One payment. No subscription.',
      'product.lifetime': 'The Lifetime Love Report',
      'product.lifetimeLede': 'When strong love arrives, how you love, who appeals to you versus who fits, the face of your future spouse, the patterns to watch and how to raise your luck — read from your cycles, spouse star and day palace.',
      'product.compat': 'The Love & Chemistry Report',
      'product.compatLede': 'Four chapters for two charts: the chemistry at a glance, how each of you falls in love, where you clash and how to mend it, and how 2027’s Fire Goat meets you both.',

      'price.oneTime': 'one-time · instant access',
      'unlock.barTitle': 'Unlock the full report',
      'unlock.barSub': 'Saved to this browser after purchase.',
      'unlock.cta': 'Unlock the full report',
      'unlock.note': 'Full report unlocked. You can save it as a PDF or keep it in this browser.',
      'unlock.pdf': 'Save as PDF',
      'lock.inFull': 'in the full report',
      'lock.contents': 'Chapters inside',
      'lock.locked': 'locked',
      'lock.chapter': 'chapter',

      'share.eyebrow': 'Your 4pillars card',
      'share.title': 'Made for a story.',
      'share.lede': 'A 1080 × 1920 card, ready for Instagram, TikTok or a group chat. Nothing about your birth data is printed beyond the chart itself.',
      'share.download': 'Download PNG',
      'share.native': 'Share…',
      'share.story': 'Story 9:16',
      'share.square': 'Post 1:1',
      'share.compatTitle': 'Made for two.',
      'share.compatLede': 'Both animals, the chemistry score and the one line that describes you. No birth dates printed.',
      'share.hookTitle': 'Your story card.',
      'share.hookLede': 'Rarity, lucky colour and saju BGM on one 1080 × 1920 card. No birth date is printed — only your day pillar.',

      'hook.eyebrow': 'Free · saju nickname',
      'hook.color': 'Lucky colour',
      'hook.bgm': 'Saju BGM',
      'hook.flower': 'Saju flower',
      'hook.kpop': 'K-POP',
      'hook.mood': 'Mood',
      'hook.scene': 'The scene for this chart',
      'hook.save': 'Save the 9:16 story card',
      'hook.fine': 'A playful 4pillars archetype rarity, not a population statistic. Your birth date never appears on the card.',

      'modal.eyebrow': 'One-time purchase',
      'modal.lede': 'Pay once on the secure checkout. When the payment goes through, the checkout brings you back to this page and your full report opens by itself — no code to copy, and your birth date is never stored.',
      'modal.step1': 'Pay',
      'modal.step1b': 'on the secure checkout page.',
      'modal.step2': 'The checkout returns you to this page.',
      'modal.step3': 'Your report opens, already unlocked.',
      'modal.checkout': 'Pay',
      'modal.error': 'We could not confirm that payment. If money left your account, reply to your receipt and we will open the report for you.',
      'modal.paymentPending': 'That payment has not completed yet. If you have paid, wait a moment and reload this page.',
      'modal.checking': 'Confirming payment…',
      'modal.expired': 'That licence has expired. Reply to your receipt and we’ll extend it.',
      'modal.limit': 'This licence is already active on another device. Open the report there, or reply to your receipt and we’ll reset it.',
      'modal.serverError': 'We could not confirm the payment just now. Please reload this page in a moment.',
      'modal.notConnected': 'Checkout link not connected yet',
      'modal.serverNotConfigured': 'This site is not finished setting up sales yet. Nothing was charged twice — please try again later.',
      'modal.hint': 'The report is tied to your payment, not to a code — reloading this page reopens it.',
      'pay.confirmed': 'Payment confirmed — enter your birth date and the paid report opens on this page.',
      'pay.pending': 'The payment has not completed yet. If you have paid, give it a moment and reload this page.',
      'report.loading': 'Opening your report…',

      'zodiac.day': 'Day',
      'zodiac.year': 'Year',
      'compat.you': 'You',
      'compat.them': 'Them',
      'compat.eyebrow': 'Compatibility',
      'compat.title': 'You × Them',
      'compat.score': 'Chemistry',
      'compat.seeYou': 'How they see you',
      'compat.synergy': 'Element synergy',
      'compat.chips': 'What the charts say',
      'compat.reportEyebrow': 'The full reading',
      'compat.share': 'Download our card',

      'love.eyebrow': 'Lifetime love',
      'love.title': 'Your love, in cycles',
      'love.profile': 'Your love profile',
      'love.spouse': 'Spouse star',
      'love.peach': 'Peach blossom',
      'love.wave': 'Strong love windows',
      'love.waves': 'windows',
      'love.first': 'first opens around',
      'love.reportEyebrow': 'The full reading',
      'love.share': 'Download my love card',
      'love.age': 'age',
      'love.ages': 'ages',

      'how.eyebrow': 'Method',
      'how.title': 'Calculated, not guessed.',
      'how.lede': 'Most “free fortune” sites generate a paragraph from your star sign. Saju is a calendar computation. Ours is checked against an independent astronomical calendar across 1,200 charts and 1,800 solar terms between 1900 and 2050.',
      'how.s1t': 'The birth moment',
      'how.s1p': 'Your date and hour become a solar instant. The year pillar turns at 立春, the first solar term — not on 1 January — and each month turns at its own term, to the minute.',
      'how.s2t': 'The four pillars',
      'how.s2p': 'Year, month, day and hour each get a heavenly stem and an earthly branch: eight characters, each with an element. The day stem is your Day Master — the “you” the rest of the chart is read against.',
      'how.s3t': 'The decade cycles',
      'how.s3p': 'From the month pillar and the distance to the nearest solar term, Saju builds ten-year luck cycles in the classical direction. The lifetime reading uses them to date the strong love windows.',
      'how.note': '<strong>What we don’t do:</strong> no generic horoscope text, no “lucky numbers”, no predictions dressed as certainty. The calculation is exact; the reading is an interpretation, and it says so.',

      'inside.eyebrow': 'The reports',
      'inside.title': 'Three readings,<br><em>one chart each.</em>',
      'inside.lede': 'The free chart shows you the structure. The reports read it. Every sentence is generated from your eight characters — not from your star sign.',
      'inside.solo': '2027 Fortune',
      'inside.soloP': 'Love, wealth, career, study, body and all twelve months of 丁未.',
      'inside.love': 'Lifetime Love',
      'inside.loveP': 'When love arrives, who fits you, and the pattern you repeat.',
      'inside.compat': 'Compatibility',
      'inside.compatP': 'Two charts read together: their view of you, the love, the year.',
      'inside.note': 'One payment each. Instant access. No account, no subscription. The free chart stays free.',
      'inside.cta': 'Read my chart first',
      'inside.hint': 'You’ll see your free chart before you decide.',

      'foot.tagline': 'Korean Saju, in English and Korean.',
      'foot.legal': 'Readings are for reflection and entertainment and are not medical, financial, legal or psychological advice.',

      'disclaimer': 'Saju is a traditional Korean reading of birth data, offered here for reflection and enjoyment. It is not medical, financial, legal or psychological advice, and it does not predict the future.'
    },

    ko: {
      'meta.title': '4pillars — 2027 신년운세 · 평생 연애운 · 궁합',
      'meta.description': '생년월일과 시간으로 계산하는 한국 사주. 무료 사주풀이와 성격 해석, 2027 신년 리포트, 평생 연애운, 두 사람 궁합 리포트.',

      'nav.how': '계산 방식',
      'nav.report': '리포트',
      'nav.cta': '내 사주 보기',
      'lang.aria': '언어',

      'hero.eyebrow': '한국 사주 · 四柱 · 2027 화염소',
      'hero.soloTitle': '당신의 2027년,<br><em>사주에 적혀 있습니다.</em>',
      'hero.soloLede': '사주는 태어난 해·달·날·시각으로 한 사람의 결을 읽습니다. 한 번 입력하면 사주팔자와 오행 균형, 그리고 丁未 화염소의 해가 당신에게 무엇을 요청하는지 보여 드립니다.',
      'hero.lifetimeTitle': '당신의 연애는,<br><em>누군가를 만나기 전에 정해져 있습니다.</em>',
      'hero.lifetimeLede': '사주에는 십 년 주기의 대운과 배우자성이 있습니다. 둘을 함께 읽으면 사랑이 들어오는 시기, 잘 맞는 사람, 반복하는 패턴이 보입니다.',
      'hero.compatTitle': '두 개의 사주.<br><em>하나의 솔직한 답.</em>',
      'hero.compatLede': '당신과 상대의 생년월일을 넣어 보세요. 서로의 일간이 상대를 어떻게 보는지, 지지가 합하는지 충하는지, 둘이 함께 있으면 실제로 어떤지 읽습니다.',

      'tab.solo': '2027',
      'tab.lifetime': '평생 연애운',
      'tab.compat': '궁합',
      'tab.soloPrice': '$1.99',
      'tab.lifetimePrice': '$1.99',
      'tab.compatPrice': '$2.99',
      'tab.soloFull': '2027 신년운세',
      'tab.lifetimeFull': '평생 연애운',
      'tab.compatFull': '두 사람 궁합',

      'form.soloHead': '내 생년월일',
      'form.lifetimeHead': '내 생년월일',
      'form.compatHead': '두 사람의 생년월일',
      'form.soloSub': '이 기기에서 한 번만 씁니다. 어디로도 보내지 않습니다.',
      'form.lifetimeSub': '대운의 방향과 배우자성을 정하려면 성별이 필요합니다.',
      'form.compatSub': '두 사주를 함께 읽습니다. 어느 쪽도 저장하거나 보내지 않습니다.',
      'form.date': '생년월일',
      'form.time': '태어난 시각',
      'form.unknown': '태어난 시각을 몰라요',
      'form.hintTime': '시주를 세우는 데 씁니다. 한국은 진태양시(−30분)로 읽어 시 경계가 시계보다 30분 늦습니다.',
      'form.hintUnknown': '세 기둥으로 읽습니다. 시각은 풀이를 바꿀 수 있으니 나중에 알게 되면 넣어 주세요.',
      'form.gender': '성별',
      'form.female': '여성',
      'form.male': '남성',
      'form.none': '비공개',
      'form.optional': '선택',
      'form.required': '필요',
      'form.genderHint': '고전적 배우자성 해석에만 씁니다.',
      'form.genderHintLove': '십 년 대운의 방향과 배우자성을 정합니다.',
      'form.tz': '출생 시간대',
      'form.tzHint': '절기는 분 단위로 계산됩니다. 지금 사는 곳과 멀리서 태어났다면 출생지 기준으로 맞춰 주세요.',
      'form.you': '나',
      'form.them': '상대',
      'form.personA': 'A — 나',
      'form.personB': 'B — 상대',
      'form.submitSolo': '내 사주 보기 — 무료',
      'form.submitLifetime': '내 연애운 보기 — 무료',
      'form.submitCompat': '우리 궁합 보기 — 무료',
      'form.privacy': '생년월일과 시각은 저장되지 않고, 서버로 전송되지도 않습니다.',
      'form.note': '전통적 풀이이며 성찰을 위한 글입니다. 조언도 예언도 아닙니다.',
      'form.errDate': '생년월일을 입력해 주세요.',
      'form.errRange': '이 계산기는 1900년부터 2050년 출생까지 다룹니다.',
      'form.errGender': '여성 또는 남성을 골라 주세요. 대운 계산에 필요합니다.',
      'form.phDate': 'YYYY-MM-DD (예: 1995-03-21)',
      'form.errDateFormat': '1995-03-21처럼 넣어 주세요. 19950321로 써도 됩니다.',
      'form.errDateInvalid': '그런 날짜는 없습니다. 월과 일을 다시 확인해 주세요.',
      'form.errFuture': '아직 오지 않은 날짜입니다. 생년월일을 확인해 주세요.',
      'form.demoSolo': '예시 사주로 먼저 보기',
      'form.demoLove': '예시 연애운으로 먼저 보기',
      'form.demoCompat': '예시 커플로 먼저 보기',
      'form.demoGo': '바로 보기',

      'result.eyebrow': '내 사주',
      'result.title': '네 기둥',
      'result.change': '생년월일 바꾸기',
      'result.share': '내 카드 저장',
      'result.pillars': '사주팔자',
      'result.elements': '오행 균형',
      'result.daymaster': '나의 일간',
      'result.nature': '나의 성격',
      'result.strengths': '잘하는 것',
      'result.shadow': '그늘',
      'result.yearEyebrow': '2027 · 화염소',
      'result.reportEyebrow': '전체 풀이',
      'result.recap': '이 리포트를 쓴 사주',
      'product.solo': '2027 화염소 신년 리포트',
      'product.soloLede': '사주에서 쓴 열두 개의 장: 세 가지 키워드, 연애, 재물과 소비, 커리어, 학업, 건강, 열두 달의 흐름, 조심할 달, 오행 도구함, 개운 팁, 그리고 결정적인 한 수. 한 번 결제, 구독 없음.',
      'product.lifetime': '평생 연애운 리포트',
      'product.lifetimeLede': '강한 연애운이 오는 시기, 나의 연애 스타일, 끌리는 사람과 잘 맞는 사람, 미래 배우자의 얼굴, 반복되는 실수, 연애운을 높이는 법 — 대운과 배우자성, 일지로 읽습니다.',
      'product.compat': '사랑과 화학 반응 리포트',
      'product.compatLede': '두 사주를 위한 네 장: 한눈에 보는 케미, 서로 사랑에 빠지는 방식, 다투는 지점과 화해법, 그리고 2027 화염소의 해가 두 사람에게 오는 방식.',

      'price.oneTime': '1회 결제 · 즉시 열람',
      'unlock.barTitle': '전체 리포트 열기',
      'unlock.barSub': '결제 후 이 브라우저에 저장됩니다.',
      'unlock.cta': '전체 리포트 열기',
      'unlock.note': '전체 리포트가 열렸습니다. PDF로 저장하거나 이 브라우저에 두세요.',
      'unlock.pdf': 'PDF로 저장',
      'lock.inFull': '유료 리포트에서',
      'lock.contents': '이어지는 장',
      'lock.locked': '잠김',
      'lock.chapter': '장',

      'share.eyebrow': '나의 사주 카드',
      'share.title': '스토리에 어울리게.',
      'share.lede': '1080 × 1920 카드. 인스타그램, 틱톡, 단톡방에 바로. 사주 자체 말고 생년월일은 인쇄되지 않습니다.',
      'share.download': 'PNG 저장',
      'share.native': '공유…',
      'share.story': '스토리 9:16',
      'share.square': '게시물 1:1',
      'share.compatTitle': '둘을 위한 카드.',
      'share.compatLede': '두 사람의 동물, 궁합 점수, 그리고 한 줄. 생년월일은 인쇄되지 않습니다.',
      'share.hookTitle': '내 스토리 카드.',
      'share.hookLede': '희귀도·럭키 컬러·사주 BGM을 1080 × 1920 한 장에. 생년월일은 찍히지 않고 일주만 담깁니다.',

      'hook.eyebrow': '무료 · 사주 별명',
      'hook.color': '럭키 컬러',
      'hook.bgm': '사주 BGM',
      'hook.flower': '사주 꽃',
      'hook.kpop': 'K-POP',
      'hook.mood': '무드',
      'hook.scene': '이 사주에 어울리는 풍경',
      'hook.save': '9:16 스토리 카드 저장',
      'hook.fine': '사주 별명 놀이용 희귀도예요. 인구 통계가 아니고, 카드에는 생년월일이 찍히지 않습니다.',

      'modal.eyebrow': '1회 결제',
      'modal.lede': '보안 결제 페이지에서 한 번 결제하면, 결제가 끝난 뒤 이 페이지로 자동으로 돌아오고 전체 리포트가 바로 열립니다. 복사할 코드도 없고, 생년월일은 저장되지 않습니다.',
      'modal.step1': '보안 결제 페이지에서',
      'modal.step1b': '을 결제합니다.',
      'modal.step2': '결제가 끝나면 이 페이지로 돌아옵니다.',
      'modal.step3': '리포트가 열린 채로 나타납니다.',
      'modal.checkout': '결제하기',
      'modal.error': '결제를 확인하지 못했습니다. 실제로 결제가 되었다면 영수증에 답장해 주시면 열어 드립니다.',
      'modal.paymentPending': '아직 결제가 완료되지 않았습니다. 결제하셨다면 잠시 후 이 페이지를 새로고침해 주세요.',
      'modal.checking': '결제 확인 중…',
      'modal.expired': '라이선스가 만료되었습니다. 영수증에 답장해 주시면 연장해 드립니다.',
      'modal.limit': '이 라이선스는 이미 다른 기기에서 활성화되었습니다. 그 기기에서 열거나, 영수증에 답장해 주시면 해제해 드립니다.',
      'modal.serverError': '지금은 결제를 확인하지 못했습니다. 잠시 후 이 페이지를 새로고침해 주세요.',
      'modal.notConnected': '결제 링크가 아직 연결되지 않았습니다',
      'modal.serverNotConfigured': '아직 판매 설정이 끝나지 않은 상태입니다. 중복 결제된 것은 아니니 잠시 후 다시 시도해 주세요.',
      'modal.hint': '리포트는 코드가 아니라 결제에 연결됩니다 — 이 페이지를 새로고침해도 다시 열립니다.',
      'pay.confirmed': '결제가 확인되었습니다 — 생년월일을 입력하면 결제한 리포트가 열립니다.',
      'pay.pending': '아직 결제가 완료되지 않았습니다. 결제하셨다면 잠시 후 이 페이지를 새로고침해 주세요.',
      'report.loading': '리포트를 여는 중…',

      'zodiac.day': '일지',
      'zodiac.year': '년지',
      'compat.you': '나',
      'compat.them': '상대',
      'compat.eyebrow': '궁합',
      'compat.title': '나 × 상대',
      'compat.score': '케미',
      'compat.seeYou': '상대가 보는 나',
      'compat.synergy': '오행 시너지',
      'compat.chips': '사주가 말하는 것',
      'compat.reportEyebrow': '전체 풀이',
      'compat.share': '우리 카드 저장',

      'love.eyebrow': '평생 연애운',
      'love.title': '주기로 보는 내 연애',
      'love.profile': '나의 연애 프로필',
      'love.spouse': '배우자성',
      'love.peach': '도화',
      'love.wave': '강한 연애운',
      'love.waves': '번의 문',
      'love.first': '첫 문은',
      'love.reportEyebrow': '전체 풀이',
      'love.share': '내 연애 카드 저장',
      'love.age': '세',
      'love.ages': '세',

      'how.eyebrow': '계산 방식',
      'how.title': '점이 아니라 계산.',
      'how.lede': '대부분의 “무료 운세”는 별자리로 문단을 만듭니다. 사주는 달력 계산입니다. 저희 계산은 1900~2050년의 1,200개 사주와 1,800개 절기를 독립적인 천문 달력과 대조해 검증했습니다.',
      'how.s1t': '태어난 순간',
      'how.s1p': '날짜와 시각을 태양의 순간으로 바꿉니다. 해의 기둥은 1월 1일이 아니라 입춘에서 바뀌고, 달의 기둥은 각자의 절기에서 분 단위로 바뀝니다.',
      'how.s2t': '네 기둥',
      'how.s2p': '해·달·날·시각에 각각 천간과 지지가 붙습니다. 여덟 글자, 각각 오행이 있습니다. 날의 천간이 일간 — 나머지 사주를 읽는 기준입니다.',
      'how.s3t': '십 년 대운',
      'how.s3p': '월주와 가장 가까운 절기까지의 거리로 십 년 대운을 고전적 방향(순행·역행)으로 세웁니다. 평생 연애운은 이 대운으로 강한 연애 시기를 계산합니다.',
      'how.note': '<strong>하지 않는 것:</strong> 뻔한 운세 문장, 행운의 숫자, 확신으로 포장한 예언. 계산은 정확하고, 풀이는 해석이며, 그렇게 말합니다.',

      'inside.eyebrow': '리포트',
      'inside.title': '세 가지 풀이,<br><em>각자의 사주.</em>',
      'inside.lede': '무료 사주는 구조를 보여 줍니다. 리포트는 그것을 읽습니다. 모든 문장은 별자리가 아니라 여덟 글자에서 나옵니다.',
      'inside.solo': '2027 신년운세',
      'inside.soloP': '연애, 재물, 커리어, 학업, 몸, 그리고 丁未의 열두 달.',
      'inside.love': '평생 연애운',
      'inside.loveP': '사랑이 오는 시기, 잘 맞는 사람, 반복하는 패턴.',
      'inside.compat': '두 사람 궁합',
      'inside.compatP': '두 사주를 함께: 상대가 보는 나, 사랑, 그리고 2027년.',
      'inside.note': '각각 1회 결제. 즉시 열람. 계정도 구독도 없습니다. 무료 사주는 계속 무료입니다.',
      'inside.cta': '먼저 내 사주 보기',
      'inside.hint': '결정하기 전에 무료 사주를 먼저 봅니다.',

      'foot.tagline': '한국 사주, 영어와 한국어로.',
      'foot.legal': '풀이는 성찰과 재미를 위한 것이며 의학적·재정적·법적·심리적 조언이 아닙니다.',

      'disclaimer': '사주는 생년월일을 읽는 한국의 전통 풀이이며, 성찰과 즐거움을 위해 제공됩니다. 의학적·재정적·법적·심리적 조언이 아니며 미래를 예측하지 않습니다.'
    }
  };

  // Own properties only: a key such as 'constructor' must never reach the
  // prototype chain, even though every key here comes from our own markup.
  function get(lang, key) {
    var d = STRINGS[lang] || STRINGS.en;
    if (Object.prototype.hasOwnProperty.call(d, key)) return d[key];
    if (Object.prototype.hasOwnProperty.call(STRINGS.en, key)) return STRINGS.en[key];
    return key;
  }

  function apply(lang) {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = lang;
    document.title = get(lang, 'meta.title');
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', get(lang, 'meta.description'));

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var key = node.getAttribute('data-i18n');
      var val = get(lang, key);
      if (node.hasAttribute('data-i18n-html') || /<[a-z]/i.test(val)) node.innerHTML = val;
      else node.textContent = val;
    }
    var ph = document.querySelectorAll('[data-i18n-ph]');
    for (var j = 0; j < ph.length; j++) ph[j].setAttribute('placeholder', get(lang, ph[j].getAttribute('data-i18n-ph')));
    var aria = document.querySelectorAll('[data-i18n-aria]');
    for (var k = 0; k < aria.length; k++) aria[k].setAttribute('aria-label', get(lang, aria[k].getAttribute('data-i18n-aria')));

    var toggles = document.querySelectorAll('[data-lang-btn]');
    for (var m = 0; m < toggles.length; m++) {
      toggles[m].classList.toggle('is-on', toggles[m].getAttribute('data-lang-btn') === lang);
      toggles[m].setAttribute('aria-pressed', toggles[m].getAttribute('data-lang-btn') === lang ? 'true' : 'false');
    }
  }

  var API = { STRINGS: STRINGS, get: get, apply: apply };
  root.KSajuI18n = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : this);
