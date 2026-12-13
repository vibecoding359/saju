# 4pillars — Korean saju web app

**라이브: https://saju4pillars.netlify.app** (Netlify 정적 배포)

영어권·한국어 사용자를 위한 한국 사주(四柱) 웹앱입니다. 빌드 도구도, 서버도, 데이터베이스도 없습니다.
`index.html`과 `assets/`만 정적 호스팅에 올리면 바로 동작합니다. 모바일 우선으로 설계했고,
데스크톱에서는 가운데 정렬된 앱 카드로 보입니다. `EN | 한국어` 버튼 한 번으로 전체 UI와 풀이가 전환됩니다.

- **무료 (모든 모드)**: 사주팔자(년·월·일·시), 기둥별 천간·지지 오행 색과 **십성 배지**, **신살 태그**(도화·역마·화개·천을귀인·문창귀인·양인·홍염), 오행 분포, 일간 아키타입, 기본 성격 설명(장점·그늘), 일지 12지신 일러스트(**캐릭터 몸 색까지 일간 오행** — 목=초록·화=빨강·토=노랑·금=연회색·수=파랑, 프레임·링·배지도 같은 색)
- **무료 바이럴 훅 (유료 리포트 바로 위)**: 일주·오행 균형·계절로 뽑는 **희귀도 배지 + 별명**(예: `상위 12.6% · 별 내리는 은빛 돼지`), 용신/보완 오행 기반 **럭키 컬러**(스와치·이름·HEX·이유), 일간별 **사주 꽃**(실제 꽃 이름·피는 계절·한 줄 의미), 일간·오행 분위기 기반 **사주 BGM**(장르·BPM·시간대 + **K-POP 추천곡**과 **무드/인스트루멘털 추천곡**을 나란히), 그리고 럭키 컬러의 오행에 맞춘 **한국 풍경 엽서**(수채화 5종), 마지막으로 **사주 아이돌 매칭** — 내가 아이돌이라면 어울리는 **그룹·포지션**(예: `aespa · 메인 퍼포머 / 콘셉트 키`)과, 실제 생년월일로 계산한 사주로 뽑는 **나와 잘 맞는 아이돌**(멤버 이름을 크게, 그룹 이름을 작게; 예: `정국 · BTS`, 입력한 성별에 맞춰 후보를 고름), 각각의 이유와 케미 태그까지. 전부 브라우저에서 결정적으로 계산하고, **생년월일 없이 일주만 담은 9:16 스토리 카드(1080×1920)**로 저장됩니다. 스토리 카드는 풍경을 26% 투명도로 **맨 뒤에** 깔고 그 위에 크림색 스크림을 덮어, 일주 동물·스와치·글자가 100% 선명하게 남습니다
- **첫인상**: 생년월일 없이 한 번에 눌러 보는 “예시 사주” 칩, 숫자만 쳐도 `YYYY-MM-DD`로 바뀌는 텍스트 날짜 입력(윤년·월별 일수·1900–2050 검증)
- **타이포그래피**: Pretendard(본문) + Noto Serif KR(한국어 제목) CDN, 한자 서브셋은 동봉(오프라인 안전). 차단 시 시스템 한글 폰트로 폴백
- **상품 1 — 2027 신년운세 ($1.99)**: 핵심 키워드·연애·재물/소비·커리어·학업·건강·열두 달·조심할 달·오행 도구함·개운 팁. 12개 챕터
- **상품 2 — 평생 연애운 ($1.99)**: 대운·배우자성·도화·일지 합충으로 연애운이 들어오는 시기와, 신호가 유난히 몰리는 **결혼운 시기**를 따로, 연애 스타일, 끌리는 사람 vs 잘 맞는 사람, 미래 배우자 프로필(외모·직업·성격 + 일러스트), 반복되는 실수, 연애운 높이는 팁. 7개 챕터
- **상품 3 — 두 사람 궁합 ($2.99)**: 십성 양방향, 천간합·충, 일지·년지 육합·삼합·충·형·파·해, 오행 보완. 4개 챕터(케미·사랑에 빠질 때·다툼과 화해·2027) + 2인 공유 카드
- **계산 엔진**: 입춘·절기(태양 황경), 오호둔·오서둔, JDN 기반 60갑자, 대운(3일=1년, 양남음녀 순행), 한국 진태양시 −30분 보정(시주·조자시 경계). 1900–2050 검증 완료

---

## 폴더 구조

```
k-saju-web/
├─ index.html                  # 랜딩 + 입력 + 결과 + 리포트 (한 페이지)
├─ terms.html                  # 이용약관 (영문) — 일회성 결제·환불·엔터테인먼트 고지
├─ privacy.html                # 개인정보처리방침 (영문) — 생년월일 무저장 원칙·Dodo 결제 고지
├─ assets/
│  ├─ css/app.css              # 모바일 우선 · 한지 크림 · pill/라운드 디자인
│  ├─ js/config.js             # ★ 런칭 전에 고치는 유일한 파일 (상품 3개)
│  ├─ js/i18n.js               # EN/KO UI 사전 + 화면 적용
│  ├─ js/zodiac.js             # 12지신 일러스트 — 일지 동물 × 일간 오행 5색 = 60종
│  ├─ js/saju.js               # 만세력 엔진 + 대운 + 도화
│  ├─ js/josa.js               # 한국어 조사(이/가·은/는·을/를·과/와·으로/로) + 목록 연결
│  ├─ js/reading.js            # 2027 리포트 데이터 (EN/KO)
│  ├─ js/compat.js             # 궁합 계산 엔진
│  ├─ js/compat-reading.js     # 궁합 해석 (EN/KO)
│  ├─ js/lifetime.js           # 평생 연애운 엔진
│  ├─ js/lifetime-reading.js   # 평생 연애운 해석 (EN/KO)
│  ├─ js/viral.js              # 무료 바이럴 훅 — 희귀도·럭키 컬러·사주 꽃·사주 BGM·풍경 (결정적 계산, EN/KO)
│  ├─ js/idol.js               # 사주 아이돌 매칭 — 데뷔 그룹·포지션 + 사주 케미 멤버 (검증된 생년월일 25명, EN/KO)
│  ├─ js/card.js               # Canvas 공유 카드 4종 (2027·연애·궁합·바이럴 훅, 1080×1920 / 1080×1080)
│  ├─ js/app.js                # 3모드 UI + 언어 전환
│  ├─ img/zodiac/              # 12지신 × 오행 5색 = 60종 + 원본 12종, 512² WebP (투명 배경)
│  ├─ img/spouse/              # 미래 배우자 초상 20종 (오행5 × 분위기2 × 남녀2, 512×640 WebP)
│  ├─ img/landscape/           # 사주 풍경 수채화 5종 (목·화·토·금·수, 1080×1350 WebP)
│  ├─ fonts/                   # Fraunces(Latin) + Noto Serif KR 한자 서브셋(동봉, 오프라인용)
│  └─ og.png                   # OG 이미지 1200×630
├─ tests/
│  ├─ chart.test.js            # 만세력 검증 (6,680 assertions)
│  ├─ compat.test.js           # 궁합 계산·해석 검증
│  ├─ lifetime.test.js         # 대운·배우자성·도화·평생 연애운 검증
│  ├─ content.test.js          # EN/KO 데이터 누락·구조 일치 검증
│  ├─ josa.test.js             # 한국어 조사·접속사 검증 (오행 단독·2개·3개 이상)
│  ├─ viral.test.js            # 희귀도·럭키 컬러·꽃·BGM·풍경·조사·프라이버시 검증 (4,300+ assertions)
│  ├─ idol.test.js             # 아이돌 매칭 — 생년월일·일주 재계산·다요인 다양성·조사·프라이버시 검증
│  ├─ run_js_tests.py          # 위 JS 테스트를 브라우저(CSP 그대로)에서 실행
│  ├─ privacy_check.py         # 3모드 저장·전송 0건 검증
│  ├─ fixtures.json            # sxtwl로 생성한 오라클 데이터
│  ├─ make_fixtures.py         # fixtures 재생성 (pip install sxtwl)
│  ├─ screenshots.py           # Playwright 렌더링·콘솔 검사·스크린샷
│  ├─ zodiac_recolor.py        # 12지신 → 오행 5색 60종 리컬러 (CIELAB)
│  ├─ pack_deploy.py           # 배포 zip 생성 + 테스트/찌꺼기 유입 차단
│  └─ make_og.py               # OG 이미지 재생성
├─ screenshots/                # 검증 스크린샷
├─ _headers                    # Cloudflare Pages / Netlify 보안 헤더
├─ robots.txt
├─ docs/
│  └─ cloudflare-gate-example.js  # (선택) 서버에서 라이선스 검증 후 본문 전달 스켈레톤
├─ README.md
└─ LAUNCH_GUIDE.md             # 배포·결제·세금·마케팅
```

## 로컬에서 열기

```bash
cd k-saju-web
python3 -m http.server 8080
# http://localhost:8080
```

`file://`로 열어도 되지만, 폰트·localStorage 검증은 HTTP로 하는 편이 정확합니다.

## 보안

이 앱은 서버도 DB도 계정도 없습니다. 지켜야 할 것은 세 가지입니다.

1. **생년월일시는 어디에도 남지 않는다** — `tests/privacy_check.py`가 URL·쿠키·localStorage·sessionStorage·네트워크를
   전수 검사합니다(3개 모드 + 언어 전환). 저장되는 값은 언락 플래그(`"1"`)와 UI 언어뿐입니다.
2. **입력과 URL이 코드가 되지 않는다** — 모든 동적 문자열은 `esc()`를 거쳐 `innerHTML`로 들어가고,
   URL은 `lang`·`tab`만 화이트리스트로 읽습니다. `config.js`의 결제 링크는 `isSafeHttpUrl()`(http/https만)로
   검증한 뒤 `rel="noopener noreferrer"`로 엽니다.
3. **헤더로 잠근다** — `index.html`의 CSP 메타 태그와 `_headers`가 같은 정책을 씁니다
   (`script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `Referrer-Policy: no-referrer`).
   클릭재킹은 HTTP 헤더의 `frame-ancestors 'none'` + `X-Frame-Options: DENY`로 막습니다
   (메타 CSP의 `frame-ancestors`는 브라우저가 무시하므로 헤더가 유일한 방어선입니다).
   `index.html`과 `config.js`는 `Cache-Control: no-cache, must-revalidate` — 결제 링크·언락 해시를
   바꿨을 때 방문자·CDN에 옛 파일이 남지 않습니다.

`tests/screenshots.py`는 위 규칙을 브라우저에서 실제로 검사합니다 — 한국어 결과의 한글 여부, 일간 오행 색,
날짜 자동 포맷, `?q=<script>alert(1)</script>` 같은 URL 페이로드가 무해하게 무시되는지, `javascript:` 결제 링크가
거부되는지, 그리고 콘솔 에러 0건.

> 주의: 유료 리포트 본문은 정적 번들에 포함되어 있고 접근 코드도 `config.js`에 있습니다. 즉 결제 잠금은
> “정직한 사용자” 기준입니다. 실제 매출 방어가 필요하면 결제 웹훅 검증 후 서버에서 본문을 내려주는 구조로
> 옮겨야 합니다(LAUNCH_GUIDE.md 참고).

## 검증

```bash
# 1) 엔진·콘텐츠 검증 (Node 18+, 의존성 없음)
node tests/chart.test.js
node tests/compat.test.js
node tests/lifetime.test.js
node tests/content.test.js

# 2) 개인정보 검증 (Playwright) — 3개 모드 모두
python3 tests/privacy_check.py

# 3) 화면 렌더링 + 콘솔 에러 + 스크린샷 (Playwright, EN/KO·모바일/데스크톱)
python3 tests/screenshots.py
```

`chart.test.js`는 1900–2050년 사이 1,200개의 생년월일시를 독립 천문 라이브러리(sxtwl)와
대조하고, 1,813개의 절기 시각과 3개의 공지 기준일을 함께 검사합니다.

## 런칭 전 설정 (`assets/js/config.js`)

| 값 | 설명 |
|---|---|
| `siteUrl` | 실제 도메인. 현재 `https://saju4pillars.netlify.app`로 설정됨. 공유 카드 하단·OG 태그에 쓰입니다. |
| `checkoutUrl` | 2027 신년운세($1.99) 결제 URL (https만 허용) |
| `lifetimeLoveCheckoutUrl` | 평생 연애운($1.99) 결제 URL |
| `compatCheckoutUrl` | 두 사람 궁합($2.99) 결제 URL |
| `priceLabel` / `lifetimeLovePriceLabel` / `compatPriceLabel` | 화면에 표시되는 가격. 결제 페이지 가격과 반드시 일치시키세요. |

`config.js`에는 **접근 코드도, 해시도 없습니다.** 잠금 판정은 서버 함수가 합니다.

```
브라우저  assets/js/reading.js …        무료: 차트·성격·티저·챕터 제목(outline.js)
서버      netlify/functions/lib/*       유료 12·6·4챕터 전문 (배포 zip에만, GitHub 비공개)
게이트    netlify/functions/unlock.js   코드/라이선스 검증 → 해당 상품 챕터만 반환
```

> 이 **공개 GitHub 저장소에는 무료 사이트만** 있습니다. `netlify/functions/`(유료 본문)는
> 배포 zip(`k-saju-web-deploy.zip`)으로만 전달되고, 여기 올리면 유료 텍스트가 그대로 읽히기 때문에
> 의도적으로 제외했습니다. 그래서 이 저장소를 GitHub 연동으로 배포하면 무료 화면까지만 동작합니다.

환경변수는 Netlify에 넣습니다(없으면 503으로 닫힘 — fail-closed):

```bash
npx netlify env:set DODO_API_KEY dodo_live_...      # 서버에서만. 브라우저·Git·zip에 절대 넣지 않음
npx netlify env:set DODO_PRODUCT_SOLO pdt_...       # 라이브 상품 ID (…_LOVE, …_COMPAT)
npx netlify env:set DODO_TEST_PRODUCT_SOLO pdt_...  # 테스트 상품 ID (…_LOVE, …_COMPAT)
npx netlify env:set UNLOCK_TOKEN_SECRET <random 32+ bytes>
```

키의 접두사가 환경을 정합니다: `dodo_test_…`는 `test.dodopayments.com`, `dodo_live_…`는
`live.dodopayments.com`에서 결제를 확인합니다. 테스트 키로 라이브 결제를 확인할 수 없고,
그 반대도 마찬가지입니다.

### 결제 후 자동 열림 (코드 입력 없음)

1. 구매자가 **Pay**를 누르면 이 탭이 Dodo 체크아웃으로 넘어갑니다. 그 전에 계산된 사주
   (기둥·오행·파생값)만 `sessionStorage`에 남고, 생년월일·시간은 남지 않습니다.
2. 결제가 끝나면 Dodo가 `?payment_id=pay_…&status=succeeded`를 붙여 이 페이지로 돌려보냅니다.
3. 페이지가 그 payment id를 `/.netlify/functions/unlock`에 보내고, 함수는 **서버 키로 Dodo에서
   결제를 다시 조회**해 `status === 'succeeded'`와 상품 ID가 맞는지 확인한 뒤에만 유료 챕터와
   30일 서명 영수증을 돌려줍니다. 주소창의 `payment_id`는 즉시 지워집니다.
4. 다른 기기에서 돌아왔거나 탭 저장이 지워졌다면, 같은 payment id를 24시간 보관해 두고
   생년월일을 한 번 입력하면 자동으로 열립니다(코드는 여전히 없음).

라이선스 키 입력란은 없앴지만, 서버 함수는 Dodo·Creem·Polar 라이선스 키와 수동 접근 코드를
폴백으로 계속 받습니다(지원·선물용).

`KSAJU_CONFIG`는 deep freeze + 읽기 전용 전역이라 콘솔에서 `checkoutUrl`을 바꿔도 먹히지 않습니다.
데모/미리보기 버튼은 없습니다 — 유료 본문은 서버가 결제를 확인해야만 내려갑니다.

## 개인정보 — 저장 0건, 전송 0건

- 생년월일·시간·성별은 **자바스크립트 메모리에서만** 계산됩니다. 서버 전송은 물론
  `localStorage`, 쿠키, URL 쿼리스트링 어디에도 저장하지 않습니다.
- 유일한 예외는 **결제 직전 이 탭의 `sessionStorage`** 입니다. 체크아웃으로 나갔다 돌아오는 동안
  리포트를 다시 그리려고 계산된 사주(기둥·오행·파생값)만 담고, 생년월일·시간은 담지 않습니다.
  결제 확인이 끝나면 그 항목도 지웁니다.
- 새로고침·탭 종료 시 입력값과 차트는 즉시 사라집니다. 폼에는 `autocomplete="off"`가 걸려 있고,
  뒤로가기 캐시에서 복원될 때도 입력값을 지웁니다.
- 유료로 열 때만 계산된 사주(네 기둥·오행 개수·태어난 해)를 `/.netlify/functions/unlock`으로 보냅니다.
  서버는 그 값을 로그·DB에 남기지 않고 응답 직후 버립니다. 접근 코드는 브라우저에 저장하지 않고,
  대신 서명된 30일 영수증(`ksaju.gate.*`)과 라이선스 인스턴스 ID만 남습니다.
- `localStorage`에 남는 값은 세 상품의 언락 플래그(`ksaju.unlock.v1` 등 = `"1"`)와 UI 언어
  (`ksaju.lang` = `en`/`ko`)뿐입니다. 생년월일·시간·성별은 어디에도 없습니다.
- 결제와 구매자 이메일은 결제 플랫폼(MoR)이 처리합니다.
- 검증: `python3 tests/privacy_check.py` — URL·쿠키·스토리지·네트워크 요청을 실제 브라우저에서 검사합니다.

## 브라우저 지원

최신 Chrome / Safari / Firefox / Edge, iOS 16+, Android Chrome. `Intl`, `canvas.toBlob`,
`navigator.share`는 있으면 쓰고 없으면 자동으로 대체합니다.
