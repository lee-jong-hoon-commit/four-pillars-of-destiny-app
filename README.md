# 사주풀이 앱 (Four Pillars of Destiny)

pnpm 워크스페이스 기반 모노레포.

```
packages/saju-core        # 계산 엔진: 만세력/절기 기반 사주팔자, 오행, 십성, 궁합
packages/interpretation    # 해석 엔진: 규칙 기반 해석 포인트 + LLM(Claude) 하이브리드
apps/api                  # Fastify 백엔드: /saju/basic, /saju/compatibility, /saju/daily-fortune
apps/web                  # Next.js 웹 클라이언트
apps/mobile               # Expo(React Native) 모바일 클라이언트
```

## 시작하기

```bash
pnpm install
pnpm -r --filter=./packages/* build   # saju-core, interpretation 빌드
pnpm -r --filter=./packages/* test    # 유닛 테스트

cd apps/api && cp .env.example .env   # ANTHROPIC_API_KEY 설정 (없으면 규칙 기반 텍스트로 폴백)
pnpm dev                              # http://localhost:4000

cd apps/web && cp .env.local.example .env.local
pnpm dev                              # http://localhost:3000

cd apps/mobile && cp .env.example .env
pnpm start
```

## 계산 엔진 (packages/saju-core)

- 일주(day pillar): 율리우스일(Julian Day) 기반 60갑자 순환 계산. `1986-05-29 = 癸酉`
  (6tail/lunar-javascript 공개 예제)로 교차 검증.
- 년주/월주: 저정밀 태양 황경(Meeus 공식)으로 24절기 시각을 근사 계산해 입춘/절 경계를 판정.
  입춘 기준 Feb 3-5, 동지 기준 Dec 20-23 범위에 들어오는지 테스트로 검증.
- 시주: 오서둔시법, 월주: 오호둔법 (표준 명리학 규칙).
- 오행 분포, 십성(비견/겁재/식신/상관/편재/정재/편관/정관/편인/정인), 궁합(일주 비교) 포함.

**알려진 단순화** (후속 개선 대상):
- 지지의 지장간(hidden stems)은 반영하지 않고 지지 자체 오행만 집계.
- 진태양시(경도 보정) 미적용 - 표준시 오프셋만 입력받음.
- 절기 계산은 ~0.01도(약 ±15분) 정밀도의 저정밀 공식 사용.

## 해석 엔진 (packages/interpretation)

규칙 엔진이 오행/십성 조합을 구조화된 `InsightPoint[]`로 먼저 뽑고, `LlmClient`가 주어지면
그 포인트들을 컨텍스트로 자연스러운 문장을 생성한다. LLM 호출이 없거나 실패하면 규칙 기반
텍스트로 자동 폴백한다 (`apps/api`에서 `ANTHROPIC_API_KEY` 미설정 시 기본 동작).
