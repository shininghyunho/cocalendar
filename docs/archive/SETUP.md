# cocalendar — Day 0 Setup Checklist

> 본 문서는 cocalendar 신규 git 레포 생성 직후 1회 실행할 체크리스트다.
> 모든 단계 완료 후 본 파일은 삭제 또는 `docs/archive/`로 이동한다.

---

## Phase 0. 사전 준비 (현재 portfolio 레포에서)

이미 완료된 항목:

- [x] 제안서 (`cocalendar/proposal.md`)
- [x] 방법론 골격 (`cocalendar/ai_methodology.md`)
- [x] ADR-0001 (`cocalendar/ai/decisions/ADR-0001-toolchain-adoption.md`)
- [x] 사전 조사 노트 (`cocalendar/ai/research/research-notes.md`)
- [x] 사용자 수정본 (`cocalendar/cocalendar_me.md`)

---

## Phase 1. 신규 레포 생성

```bash
# portfolio 레포 부모 디렉토리에서
cd ~/Documents/github

# GitHub 레포 생성 (public/private는 사용자 결정)
gh repo create cocalendar --private --clone

# portfolio의 cocalendar/ 내용을 신규 레포로 이전
cp -r ~/Documents/github/portfolio/cocalendar/* ~/Documents/github/cocalendar/
cp -r ~/Documents/github/portfolio/cocalendar/.* ~/Documents/github/cocalendar/ 2>/dev/null || true

cd ~/Documents/github/cocalendar
```

---

## Phase 2. 디렉토리 스캐폴드

```bash
# AI 관련 디렉토리 (이전 누락분 보완)
mkdir -p ai/journals ai/retros ai/metrics ai/templates

# 빈 placeholder 파일
touch ai/metrics.md
touch ai/templates/.gitkeep ai/journals/.gitkeep ai/retros/.gitkeep
```

기대 구조:

```
cocalendar/
├── README.md                       # (Phase 4에서 작성)
├── CLAUDE.md                       # (Phase 3에서 작성)
├── SETUP.md                        # 이 파일 (작업 후 archive)
├── proposal.md
├── cocalendar_me.md
├── ai_methodology.md
└── ai/
    ├── decisions/
    │   └── ADR-0001-toolchain-adoption.md
    ├── research/
    │   └── research-notes.md
    ├── journals/
    ├── retros/
    ├── templates/
    └── metrics.md
```

---

## Phase 3. CLAUDE.md 작성 (우선순위 헤더 박기)

`cocalendar/CLAUDE.md` 신규 생성:

```markdown
# cocalendar 프로젝트 룰

## 룰 우선순위 (위가 우선)

1. 사용자 보편 선호 (~/.claude/CLAUDE.md)
2. 본 프로젝트 룰 (이 파일)
3. AI 방법론 (@ai_methodology.md)
4. Superpowers Skills (.claude/skills/*)

## 명시적 오버라이드

- 커밋 메시지·PR 본문·코드 주석: 한국어 (Superpowers 영어 기본값 무시)
- Worktree 강제 예외: 1파일 ≤ 10줄 단순 수정은 skip
- /clear 정책: milestone 종료 시마다 강제
- 모든 기능 작업 시작 전 Ambiguity Score 채점 (@ai_methodology.md 챕터 1)

## 기술 스택

(추후 ADR-0002에서 결정)

## 빌드·테스트 명령

(추후 ADR-0002 결정 후 기입)

## 추가 참조

@ai_methodology.md
@ai/decisions/ADR-0001-toolchain-adoption.md
```

---

## Phase 4. Superpowers 프로젝트-로컬 설치

```bash
# cocalendar 레포 안에서
git clone --depth=1 https://github.com/obra/superpowers .superpowers-src
mkdir -p .claude/skills
cp -r .superpowers-src/skills/* .claude/skills/
rm -rf .superpowers-src

# .gitignore 보강
cat <<EOF >> .gitignore
.superpowers-src/
.claude/local/
EOF
```

설치 확인:

```bash
ls .claude/skills/
# brainstorming, writing-plans, test-driven-development, ... 등이 보여야 함
```

---

## Phase 5. Ambiguity Score 템플릿 작성

`cocalendar/ai/templates/ambiguity-score.md`:

```markdown
# Ambiguity Score — 자가 채점 템플릿

## 점수 (1-5)

| 항목 | 가중치 | 점수 | 근거 |
|---|---|---|---|
| 목표 명확성 | 40% | _ | _ |
| 제약 명확성 | 30% | _ | _ |
| 성공 기준 | 30% | _ | _ |

## 계산

- 점수 = 목표×0.4 + 제약×0.3 + 성공×0.3 = **_**
- 모호함 = (5 - 점수) / 4 = **_**

## 진입 판정

- 모호함 ≤ 0.20 → 코드 진입 OK
- 0.20 < 모호함 ≤ 0.40 → Brainstorming 1회 더
- 모호함 > 0.40 → AskUserQuestion 강제

**결과**: _
```

---

## Phase 6. 최초 커밋

```bash
git add .
git commit -m "chore: 초기 설정 — 방법론 골격, ADR-0001, Superpowers 설치"
git push -u origin main
```

---

## Phase 7. portfolio 레포 정리

portfolio 레포(현재 위치)에서:

```bash
# 신규 레포로 이전된 cocalendar/ 디렉토리 제거
git rm -rf cocalendar/
git commit -m "chore: cocalendar 별도 레포로 이전"
git push
```

`docs/handoff/cocalendar.md`는 portfolio에 남겨서 메타 추적용으로 계속 활용 (별도 커밋).

---

## Phase 8. 첫 작업 시작 — V1 P0 첫 기능

```bash
# Claude Code 시작
claude

# 첫 프롬프트 예시
"V1 P0 첫 기능으로 '채널 생성 + 운영자 승인 플로우'를 진행하려고 한다.
Ambiguity Score를 먼저 채점한다. ai/templates/ambiguity-score.md 템플릿을
복사해서 ai/journals/$(date +%Y-%m-%d)-channel-creation.md로 만들고
나에게 채점에 필요한 질문을 해달라."
```

이 시점부터 Superpowers의 7단계 워크플로우가 자동 트리거된다.

---

## 완료 후 체크

- [x] cocalendar 신규 레포 생성됨 (GitHub)
- [x] 디렉토리 스캐폴드 완성
- [x] cocalendar/CLAUDE.md 작성 (우선순위 헤더 포함)
- [x] Superpowers `.claude/skills/` 설치 확인
- [x] Ambiguity Score 템플릿 작성
- [x] 최초 커밋 푸시
- [x] portfolio에서 cocalendar/ 제거 커밋
- [x] 본 SETUP.md를 docs/archive/로 이동 또는 삭제
