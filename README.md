# Four Pillars — K-Saju web app

**라이브: https://saju4pillars.netlify.app** (Netlify 정적 배포)

영어권·한국어 사용자를 위한 한국 사주(四柱) 웹앱입니다. 빌드 도구도, 서버도, 데이터베이스도 없습니다.
`index.html`과 `assets/`만 정적 호스팅에 올리면 바로 동작합니다. 모바일 우선으로 설계했고,
데스크톱에서는 가운데 정렬된 앱 카드로 보입니다. `EN | 한국어` 버튼 한 번으로 전체 UI와 풀이가 전환됩니다.

- **무료 (모든 모드)**: 사주팔자(년·월·일·시), 기둥별 천간·지지 오행 색과 **십성 배지**, **신살 태그**(도화·역마·화개·천을귀인·문창귀인·양인·홍염), 오행 분포, 일간 아키타입, 기본 성격 설명(장점·그늘), 일지 12지신 일러스트(**캐릭터 몸 색까지 일간 오행** — 목=초록·화=빨강·토=노랑·금=연회색·수=파랑, 프레임·링·배지도 같은 색)
- **첫인상**: 생년월일 없이 한 번에 눌러 보는 “예시 사주” 칩, 숫자만 쳐도 `YYYY-MM-DD`로 바뀌는 텍스트 날짜 입력(윤년·월별 일수·1900–2050 검증)
- **타이포그래피**: Pretendard(본문) + Noto Serif KR(한국어 제목) CDN, 한자 서브셋은 동봉(오프라인 안전). 차단 시 시스템 한글 폰트로 폴백
- **상품 1 — 2027 신년운세 ($1.99)**: 핵심 키워드·연애·재물/소비·커리어·학업·건강·열두 달·조심할 달·오행 도구함·개운 팁. 12개 챕터
- **상품 2 — 평생 연애운 ($1.99)**: 대운·배우자성·도화·일지 합충으로 강한 연애 시기, 연애 스타일, 끌리는 사람 vs 잘 맞는 사람, 미래 배우자 프로필(외모·직업·성격 + 일러스트), 반복되는 실수, 연애운 높이는 팁. 6개 챕터
- **상품 3 — 두 사람 궁합 ($2.99)**: 십성 양방향, 천간합·충, 일지·년지 육합·삼합·충·형·파·해, 오행 보완. 4개 챕터(케미·사랑에 빠질 때·다툼과 화해·2027) + 2인 공유 카드
- **계산 엔진**: 입춘·절기(태양 황경), 오호둔·오서둔, JDN 기반 60갑자, 대운(3일=1년, 양남음녀 순행), 한국 진태양시 −30분 보정(시주·조자시 경계). 1900–2050 검증 완료

---

## 폴더 구조

```
saju/
├─ index.html                  # 랜딩 + 입력 + 결과 + 리포트 (한 페이지)
├─ assets/
│  ├─ css/app.css              # 모바일 우선 · 한지 크림 · pill/라운드 디자인
│  ├─ js/config.js             # 상품 가격·결제 링크·접근 코드 해시 (배포 전 설정)
│  ├─ js/i18n.js               # EN/KO UI 사전 + 화면 적용
│  ├─ js/zodiac.js             # 12지신 일러스트 — 일지 동물 × 일간 오행 5색 = 60종
│  ├─ js/saju.js               # 만세력 엔진 + 대운 + 도화
│  ├─ js/josa.js               # 한국어 조사(이/가·은/는·을/를·과/와·으로/로) + 목록 연결
│  ├─ js/reading.js            # 2027 리포트 데이터 (EN/KO)
│  ├─ js/compat.js             # 궁합 계산 엔진
│  ├─ js/compat-reading.js     # 궁합 해석 (EN/KO)
│  ├─ js/lifetime.js           # 평생 연애운 엔진
│  ├─ js/lifetime-reading.js   # 평생 연애운 해석 (EN/KO)
│  ├─ js/card.js               # Canvas 공유 카드 3종 (1080×1920 / 1080×1080)
│  ├─ js/app.js                # 3모드 UI + 언어 전환
│  ├─ img/zodiac/              # 12지신 × 오행 5색 = 60종 + 원본 12종, 512² WebP (투명 배경)
│  ├─ img/spouse/              # 미래 배우자 초상 20종 (오행5 × 분위기2 × 남녀2, 512×640 WebP)
│  ├─ fonts/                   # Fraunces(Latin) + Noto Serif KR 한자 서브셋(동봉, 오프라인용)
│  └─ og.png                   # OG 이미지 1200×630
├─ tests/                      # 로컬 검증 스크립트 (저장소에는 커밋하지 않음)
│  ├─ chart.test.js            # 만세력 검증 (6,680 assertions)
│  ├─ compat.test.js           # 궁합 계산·해석 검증
│  ├─ lifetime.test.js         # 대운·배우자성·도화·평생 연애운 검증
│  ├─ content.test.js          # EN/KO 데이터 누락·구조 일치 검증
│  ├─ josa.test.js             # 한국어 조사·접속사 검증 (오행 단독·2개·3개 이상)
│  ├─ run_js_tests.py          # 위 JS 테스트를 브라우저(CSP 그대로)에서 실행
│  ├─ privacy_check.py         # 3모드 저장·전송 0건 검증
│  ├─ fixtures.json            # sxtwl로 생성한 오라클 데이터
│  ├─ make_fixtures.py         # fixtures 재생성 (pip install sxtwl)
│  ├─ screenshots.py           # Playwright 렌더링·콘솔 검사·스크린샷
│  ├─ zodiac_recolor.py        # 12지신 → 오행 5색 60종 리컬러 (CIELAB)
│  ├─ pack_deploy.py           # 배포 zip 생성 + 테스트/찌꺼기 유입 차단
│  └─ make_og.py               # OG 이미지 재생성
├─ screenshots/                # 로컬 검증 스크린샷 (저장소에는 커밋하지 않음)
├─ _headers                    # Cloudflare Pages / Netlify 보안 헤더
├─ robots.txt
└─ README.md
```

## 로컬에서 열기

```bash
cd saju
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

## 배포 전 설정 (`assets/js/config.js`)

| 값 | 설명 |
|---|---|
| `siteUrl` | 실제 도메인. 현재 `https://saju4pillars.netlify.app`. 공유 카드 하단·OG 태그에 쓰입니다. |
| `checkoutUrl` / `unlockCodeHash` | 2027 신년운세($1.99) 결제 URL·접근 코드 해시 |
| `lifetimeLoveCheckoutUrl` / `lifetimeLoveUnlockHash` | 평생 연애운($1.99) 결제 URL·해시 |
| `compatCheckoutUrl` / `compatUnlockHash` | 두 사람 궁합($2.99) 결제 URL·해시 |
| `priceLabel` / `lifetimeLovePriceLabel` / `compatPriceLabel` | 화면에 표시되는 가격. 결제 페이지 가격과 반드시 일치시키세요. |

`config.js`는 **평문 코드를 담지 않습니다.** 구매자에게 줄 코드를 정한 뒤 해시만 넣습니다.

```bash
python3 -c "import hashlib;print(hashlib.sha256(b'YOUR-CODE'.encode()).hexdigest())"
# → unlockCodeHash에 붙여넣기 (코드는 대문자 기준, 입력은 대소문자 무시)
```

`KSAJU_CONFIG`는 deep freeze + 읽기 전용 전역이라 콘솔에서 `unlockCodeHash`·`checkoutUrl`을 바꿔도 먹히지 않습니다.
데모/미리보기 버튼은 없습니다 — 유료 본문은 구매자에게 발송한 접근 코드를 넣어야만 열립니다.

## 개인정보 — 저장 0건, 전송 0건

- 생년월일·시간·성별은 **자바스크립트 메모리에서만** 계산됩니다. 서버 전송은 물론
  `localStorage`, `sessionStorage`, 쿠키, URL 쿼리스트링 어디에도 저장하지 않습니다.
- 새로고침·탭 종료 시 입력값과 차트는 즉시 사라집니다. 폼에는 `autocomplete="off"`가 걸려 있고,
  뒤로가기 캐시에서 복원될 때도 입력값을 지웁니다.
- `localStorage`에 남는 값은 세 상품의 언락 플래그(`ksaju.unlock.v1` 등 = `"1"`)와 UI 언어
  (`ksaju.lang` = `en`/`ko`)뿐입니다. 생년월일·시간·성별은 어디에도 없습니다.
- 결제와 구매자 이메일은 결제 플랫폼(MoR)이 처리합니다.
- 검증: `python3 tests/privacy_check.py` — URL·쿠키·스토리지·네트워크 요청을 실제 브라우저에서 검사합니다.

## 브라우저 지원

최신 Chrome / Safari / Firefox / Edge, iOS 16+, Android Chrome. `Intl`, `canvas.toBlob`,
`navigator.share`는 있으면 쓰고 없으면 자동으로 대체합니다.
