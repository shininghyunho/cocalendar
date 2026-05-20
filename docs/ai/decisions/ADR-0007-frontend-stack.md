# ADR-0007: 프론트엔드 스택 — Next.js + Spring REST 직호출 채택

- **Date**: 2026-05-19
- **Decider**: shininghyunho
- **Related**: `docs/PRD.md` §1·5, `docs/PAGES.md`, ADR-0004, ADR-0005

---

## Context

cocalendar 프론트엔드의 프레임워크와 백엔드 연동 방식을 결정해야 한다.

서비스의 핵심 차별점 (PRD §1):
> "로그인 없이도 캘린더를 바로 조회할 수 있다. 구독이 필요할 때만 OAuth 로그인."

이 차별점은 Guest 사용자가 첫 접속 시 캘린더를 **즉시, 빠르게** 볼 수 있어야 실현된다. 초기 렌더링 속도와 크롤러 인덱싱 가능성이 프론트엔드 기술 선택에 직접 영향을 미치는 요구사항이다.

페이지 구성 (`docs/PAGES.md`): 6개 페이지 중 캘린더 메인(`/`)·채널 탐색(`/explore`)·채널 상세(`/channels/:id`)는 Guest 접근 가능한 공개 페이지. 나머지(`/channels/new`, `/login`, `/admin`)는 인증 후 접근.

배포 제약 (PRD §5): "프론트엔드 + 백엔드 + DB 분리 구성." 웹 전용(모바일 앱 Out of Scope).

---

## Decision Drivers

1. **Guest 공개 페이지 초기 렌더링** — 비로그인 캘린더 조회가 서비스 차별점. SSR로 HTML을 완성해 전달하면 JS 실행 전에 일정이 보임. CSR은 JS 번들 로드·실행 후 API 호출이라 빈 화면 노출 시간 발생
2. **책임 경계 명확성** — 프론트엔드(화면 렌더링)와 백엔드(비즈니스 로직·데이터)의 경계가 명확해야 1인 개발·AI 협업 시 수정 범위가 예측 가능. 중간 레이어(BFF)는 경계를 흐리고 코드 중복을 유발할 수 있음
3. **인증 흐름 단순성** — OAuth 콜백과 토큰 발급은 Spring이 전담. 프론트엔드는 발급된 토큰을 받아 Spring REST를 직접 호출. BFF 경유 시 토큰 전달 레이어가 하나 더 생겨 인증 흐름이 복잡해짐
4. **배포 구성 단순성** — 프론트(Next.js)와 백(Spring Boot)이 각각 독립적으로 배포·스케일. 중간 레이어가 없을수록 장애 지점이 줄고 배포 파이프라인이 단순

---

## Options Considered

| 기준 | Vite + React SPA | Next.js + BFF (API Route 경유) | Next.js + Spring REST 직호출 |
|---|:---:|:---:|:---:|
| Guest 공개 페이지 초기 렌더링 | ❌ | ✅ | ✅ |
| 책임 경계 명확성 | ✅ | ⚠️ | ✅ |
| 인증 흐름 단순성 | ✅ | ⚠️ | ✅ |
| 배포 구성 단순성 | ✅ | ⚠️ | ✅ |

**Vite + React SPA**
- 장점: 설정 간단, 빌드 빠름, 백엔드와 역할 분리 명확
- 단점: CSR 전용이라 Guest 첫 접속 시 빈 화면 → JS 번들 로드 → API 호출 순서. 서비스 차별점(즉시 조회)과 직접 충돌. 공개 페이지 SEO 없음

**Next.js + BFF (API Route 경유)**
- 장점: SSR 지원. API Route가 프록시 역할을 해 브라우저에서 Spring URL 미노출. 미들웨어로 인증 처리 일원화 가능
- 단점: Server Component에서 Spring을 직접 호출할 수 있는데 API Route를 중간에 두면 코드 레이어만 늘어남. OAuth 콜백을 Spring이 처리하는 구조에서 BFF가 토큰을 중계하면 흐름이 복잡해짐. API Route 코드가 Spring 컨트롤러와 중복되는 thin wrapper가 되기 쉬움

**Next.js + Spring REST 직호출**
- 장점: Server Component에서 Spring REST를 직접 fetch → SSR로 Guest 공개 페이지 즉시 렌더링. Client Component는 브라우저에서 Spring REST 직접 호출. API Route 불필요해 레이어 단순. 책임: Next.js = 렌더링, Spring = 비즈니스 로직·데이터. CORS는 Spring에서 허용 origin 명시로 해결
- 단점: 브라우저 → Spring REST 직접 호출이므로 CORS 설정 필수. Spring API URL이 클라이언트에 노출되나 공개 REST API이므로 보안 문제 없음

---

## Decision

**선택: Next.js (App Router) + Spring REST 직호출**

- Driver 1(초기 렌더링): 공개 페이지(`/`, `/explore`, `/channels/:id`)를 Server Component로 구현해 Spring REST를 서버에서 직접 호출 → 완성된 HTML 전달. Guest가 JS 없이도 일정을 즉시 확인 가능
- Driver 2(책임 경계): Next.js = 렌더링·라우팅, Spring = 비즈니스 로직·데이터. 중간 BFF 레이어가 없어 각자의 책임이 명확. AI 협업 시 "프론트엔드 작업"과 "백엔드 작업"이 파일 단위로 분리
- Driver 3(인증 단순성): OAuth 콜백 → Spring 처리 → JWT 발급 → 브라우저 쿠키/localStorage 저장 → 이후 API 호출에 포함. BFF가 없으므로 토큰이 Spring ↔ 브라우저 직접 흐름. 인증 디버깅 경로가 단순
- Driver 4(배포): Next.js는 Vercel 또는 Render Node 서비스로, Spring Boot는 Render Web Service로 독립 배포. 레이어 추가 없이 두 서비스만 관리

**Next.js 활용 방식**:
- Server Component: 공개 페이지 SSR (`/`, `/explore`, `/channels/:id`)
- Client Component: 인터랙션 중심 UI (`ChannelFilterSidebar`, `EventFormModal`, 구독 버튼 등)
- API Route: 미사용

탈락 이유:
- **Vite + React SPA 탈락**: Driver 1 미충족. CSR 구조가 서비스 차별점(Guest 즉시 조회)과 정면 충돌
- **Next.js + BFF 탈락**: Driver 2·3 약화. Server Component에서 Spring을 직접 호출할 수 있는데 API Route를 경유하면 thin wrapper가 늘어날 뿐. 인증 흐름도 복잡해짐

---

## Consequences

**얻은 것**
- 공개 페이지 SSR로 Guest 첫 접속 경험 개선 — 서비스 차별점 기술적으로 구현
- 프론트·백 책임 경계 명확 → AI 협업·코드 리뷰 범위 예측 가능
- Next.js App Router + Server Component 학습이 포트폴리오에 반영

**감수한 것 (Known Trade-offs)**
- Spring Boot에 CORS 설정 필수 (`@CrossOrigin` 또는 `CorsConfigurationSource` Bean)
- 환경별 Spring API URL을 Next.js 환경변수(`NEXT_PUBLIC_API_URL`)로 관리해야 함
- Server Component에서 Spring 호출 실패 시 에러 페이지 처리를 Next.js `error.tsx`로 명시해야 함

**모니터링 지점**
- CORS 설정이 개발·스테이징·운영 환경에서 일관되게 적용되는지 확인
- Guest 공개 페이지의 Core Web Vitals(LCP)를 배포 후 측정해 SSR 효과 검증

---

## References

- [Next.js App Router](https://nextjs.org/docs/app)
- [Next.js Server Components](https://nextjs.org/docs/app/building-your-application/rendering/server-components)
- [Spring CORS](https://docs.spring.io/spring-framework/reference/web/webmvc-cors.html)
