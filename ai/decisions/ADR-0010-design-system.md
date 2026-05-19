# ADR-0010: 디자인 시스템 — Clay 스타일 채택 (getdesign.md)

- **Date**: 2026-05-18
- **Decider**: shininghyunho
- **Related**: `DESIGN.md`, `docs/PAGES.md`, ADR-0007, ADR-0008

---

## Context

프론트엔드 구현(Next.js, ADR-0007)에 일관된 시각 언어를 제공할 디자인 시스템을 결정해야 했다.

포트폴리오 프로젝트로서 두 가지 요구가 충돌한다.

1. **완성도**: 직접 방문자·채용 담당자가 보는 UI가 조잡해서는 안 된다
2. **속도**: 디자인 시스템을 처음부터 설계할 시간이 없다. 1인 AI 협업, 구현이 우선

---

## Decision Drivers

1. **포트폴리오 시각 품질** — 실제 제품 수준의 디자인 시스템을 참조하면 Tailwind 기본 스타일보다 완성도 높은 UI를 단기간에 구현할 수 있다
2. **AI 인풋 직접 활용** — `getdesign.md` CLI로 추출한 DESIGN.md(토큰·컴포넌트 명세)를 Claude Code 컨텍스트에 직접 투입 가능. 색상·타이포·spacing 토큰이 텍스트로 정의되어 있어 AI가 Tailwind 클래스나 CSS 변수로 바로 변환
3. **Clay 스타일 적합성** — Cream canvas + 채널별 brand-color 카드 + rounded 컴포넌트 구성이 cocalendar의 채널 색상 시스템(EventChip, ChannelCard)과 자연스럽게 연결됨

---

## Options Considered

| 기준 | 직접 설계 | Tailwind 기본 | Clay 시스템 (getdesign.md) |
|---|:---:|:---:|:---:|
| 포트폴리오 시각 품질 | ✅ (시간 필요) | ⚠️ 무난함 | ✅ 즉시 높은 완성도 |
| AI 인풋 호환 | ⚠️ 정의 필요 | ⚠️ 클래스 나열 | ✅ DESIGN.md 토큰 직접 사용 |
| 채널 색상 시스템 연결 | ✅ | ⚠️ | ✅ brand-color 팔레트 기존재 |
| 설계 시간 | ❌ 오래 걸림 | ✅ 없음 | ✅ 추출 즉시 사용 |

**직접 설계**: 완전한 자유도. 하지만 색상 시스템·타이포·컴포넌트 스펙을 처음부터 정의하는 데 상당한 시간이 소요됨.

**Tailwind 기본 스타일**: 빠른 시작. 하지만 특색 없는 UI가 되기 쉬움. 포트폴리오 어필 약함.

**Clay 시스템 (getdesign.md)**: `getdesign.md` CLI가 clay.com의 디자인 토큰을 DESIGN.md로 추출. 색상(`brand-pink`, `brand-teal` 등), 타이포(`display-xl`~`caption`), spacing, rounded, 컴포넌트 명세가 완성된 형태로 제공됨.

---

## Decision

**선택: Clay 디자인 시스템 참조 (`DESIGN.md`)**

- `getdesign.md` CLI로 추출한 `DESIGN.md`를 프로젝트 루트에 배치
- 색상·타이포·spacing·rounded 토큰을 Tailwind CSS 커스텀 설정(`tailwind.config`) 또는 CSS 변수로 매핑
- 채널 색상은 Clay `brand-color` 팔레트(pink, teal, lavender, peach, ochre, mint, coral)를 EventChip·ChannelCard에 할당

**CSS 프레임워크**: Tailwind CSS — Clay 토큰을 `tailwind.config`에 확장하여 Clay 스타일을 유틸리티 클래스로 사용

---

## Consequences

**얻은 것**
- 실제 제품 수준의 디자인 시스템으로 포트폴리오 UI 완성도 확보
- DESIGN.md 토큰이 텍스트로 정의되어 Claude Code가 컴포넌트 구현 시 직접 참조 가능
- 채널 색상(brand-color) 팔레트가 EventChip·ChannelCard 시스템과 자연스럽게 연결

**감수한 것 (Known Trade-offs)**
- Clay는 Tailwind 기반이 아닌 자체 설계이므로, 토큰을 `tailwind.config`에 수동 매핑해야 함
- Plain Black 폰트는 Clay 라이선스 폰트 — Inter 500 + 음수 letter-spacing으로 대체 사용

---

## References

- [DESIGN.md](../DESIGN.md)
- [Clay.com](https://clay.com)
- [Tailwind CSS Configuration](https://tailwindcss.com/docs/configuration)
