# npm lock file @emnapi CI 실패 버그

**날짜**: 2026-05-19
**상태**: 미해결 — 다음 세션에서 Opus로 재시도
**관련 PR**: #14 (feat/#13-msw-setup → dev)

---

## 증상

GitHub Actions CI (`ubuntu-latest`, Node 24) 에서 `npm ci` 실패:

```
npm error `npm ci` can only install packages when your package.json and package-lock.json are in sync.
npm error Missing: @emnapi/runtime@1.10.0 from lock file
npm error Missing: @emnapi/core@1.10.0 from lock file
```

로컬 (Linux x64, Node 24.12.0, npm 11.6.2) 에서는 `npm ci` 통과.

---

## 진단 결과

### lock file 구조 분석

`@emnapi/runtime`, `@emnapi/core` resolved entry가 lock file에 **없음**. 참조만 존재:

| 패키지 | 요구 버전 | lock file resolved |
|--------|----------|-------------------|
| `@tailwindcss/oxide-wasm32-wasi@4.3.0` | `@emnapi/runtime@^1.10.0`, `@emnapi/core@^1.10.0` | ❌ 없음 |
| `@unrs/resolver-binding-wasm32-wasi@1.12.1` | `@emnapi/runtime@1.10.0`, `@emnapi/core@1.10.0` | ❌ 없음 |
| `@img/sharp-wasm32` | `@emnapi/runtime@^1.7.0` | ❌ 없음 |
| `@napi-rs/wasm-runtime` | `@emnapi/runtime@^1.7.1`, `@emnapi/core@^1.7.1` | ❌ 없음 |
| `@tailwindcss/oxide-wasm32-wasi` | `@emnapi/wasi-threads@^1.2.1` | ✅ 1.2.1 있음 |

### 문제 패키지 속성

```python
# 확인된 패키지 특성
@tailwindcss/oxide-wasm32-wasi:  optional=True, cpu=['wasm32']
@unrs/resolver-binding-wasm32-wasi:  optional=True, cpu=['wasm32']
```

### 로컬 vs CI 차이

로컬 npm: `cpu: ['wasm32']` optional 패키지의 transitive dep 검증 건너뜀 → 통과
CI npm: lock file 내 모든 optional 패키지 검증 → `@emnapi/runtime@1.10.0` 없음 → 실패

### 시도한 수정 (전부 실패)

1. `npm install` 재실행 → lock file 불변
2. `npm cache clean --force` + `rm -rf node_modules` + `npm install` → 불변
3. `npm install --include=optional` → 불변
4. `npm install @emnapi/runtime@^1.10.0 @emnapi/core@^1.10.0 --save-optional --package-lock-only` → package.json에 optionalDependencies 추가됐으나 lock file에 resolved 안 됨
5. `npm install @emnapi/runtime@1.10.0` 직접 설치 → node_modules/@emnapi/ 에 설치 안 됨, lock file 불변

### 미해결 질문

- npm이 x64 환경에서 `@emnapi/runtime`을 설치하지 않는 이유 불명 (npm registry에서 cpu 제한 없음 확인됨)
- `--package-lock-only`로 추가해도 resolved entry가 생기지 않는 이유 불명
- CI npm과 로컬 npm의 validation 차이가 버전 차이인지 플래그 차이인지 불명

---

## 다음 세션 조사 방향 (Opus 권장)

### 1. CI 정확한 npm 버전 확인

CI 워크플로우에 다음 추가 후 버전 확인:
```yaml
- run: npm --version
- run: node --version
```

로컬 npm 11.6.2 vs CI npm 버전이 다른지 확인.

### 2. npm이 @emnapi/runtime을 왜 설치 안 하는지 추적

```bash
npm install @emnapi/runtime@1.10.0 --verbose 2>&1 | grep -E "skip|cpu|arch|optional|emnapi" | head -30
```

wasm32 cpu 때문에 skip되는지 확인.

### 3. @tailwindcss/oxide-wasm32-wasi의 의존성이 왜 lock file에 없는지 확인

```bash
# npm이 이 패키지를 어떻게 처리하는지 확인
npm ls @emnapi/runtime 2>&1
npm why @emnapi/runtime 2>&1
```

### 4. 대안 접근

만약 npm으로 직접 해결 불가 시:
- tailwindcss를 최신 버전으로 업데이트 → 새로 생성된 lock file에 모든 deps 포함 여부 확인
- CI workflow에서 `npm ci` 대신 `npm install --frozen-lockfile` (존재하지 않음) 또는 `npm install` 사용
- `overrides`를 package.json에 추가해 @emnapi 버전 고정

### 5. 참고 명령

```bash
# lock file의 @emnapi 관련 모든 항목 확인
python3 -c "
import json
with open('package-lock.json') as f:
    data = json.load(f)
for k, v in data['packages'].items():
    if 'emnapi' in k:
        print(k, v.get('version'), 'optional:', v.get('optional'))
    for dep_k in list(v.get('dependencies',{}).keys()) + list(v.get('optionalDependencies',{}).keys()):
        if 'emnapi' in dep_k:
            print(f'  <- {k} requires {dep_k}: {v[\"dependencies\"].get(dep_k) or v[\"optionalDependencies\"].get(dep_k)}')
"

# CI 환경 재현 시도
docker run --rm -v $(pwd):/app -w /app node:24 npm ci
```

---

## 관련 파일

- `frontend/package.json` — optionalDependencies에 @emnapi/runtime, @emnapi/core 임시 추가됨 (제거 필요 또는 유지 판단 필요)
- `frontend/package-lock.json` — 현재 @emnapi resolved entry 없음
- `.github/workflows/*.yml` — `npm ci` 사용 중
