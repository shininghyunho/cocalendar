# TestContainers 1.21.0 + Docker 29.x API 버전 호환성 진단

**날짜**: 2026-05-20
**모델**: Opus 4.7 (진단), Sonnet 4.6 (실행)
**상태**: 근본 원인 확인됨, 해결 방안 제안

## 증상

`UserRepositoryTest` 실행 시 TestContainers 초기화 실패:

```
UnixSocketClientProviderStrategy: failed with exception BadRequestException (Status 400):
{"message":"client version 1.32 is too old. Minimum supported API version is 1.40,
please upgrade your client to a newer version"}

java.lang.IllegalStateException: Could not find a valid Docker environment.
```

## 환경

| 컴포넌트 | 버전 |
|---|---|
| Docker Engine | 29.5.0 |
| Docker API | 1.54 (MinAPIVersion: **1.40**) |
| TestContainers | 1.21.0 |
| docker-java-api | 3.4.2 |
| docker-java-transport-zerodep | 3.4.2 |
| Spring Boot | 3.5.0 |
| Java | 21.0.7 |

## 근본 원인

Docker Engine 29.x는 **최소 API 버전 1.40** 미만 클라이언트를 거부함.
TestContainers 1.21.0 + docker-java 3.4.2 조합에서 `UnixSocketClientProviderStrategy`로 Docker 소켓 연결 시, docker-java가 URL 경로에 **`/v1.32/`** 접두사를 붙여 요청 → Docker가 400으로 거부.

직접 검증:
```bash
curl --unix-socket /var/run/docker.sock http://localhost/v1.40/version
# → 200 OK (API 1.54, MinAPIVersion 1.40)
```

`/v1.32/` 요청만 400 응답, `/v1.40/` 이상은 정상.

## 시도한 해결 방법 (모두 실패)

### 시도 1: `DOCKER_API_VERSION` 환경변수 (기존 데몬 사용)
```bash
DOCKER_API_VERSION=1.41 ./gradlew test
```
- 결과: 동일 에러. Gradle 데몬이 이전 환경을 캐싱.

### 시도 2: 데몬 재시작 후 환경변수
```bash
./gradlew --stop
DOCKER_API_VERSION=1.41 ./gradlew test
```
- 결과: 새 데몬이 시작되었으나 동일 에러.
- 추측: Gradle test 태스크가 fork 한 테스트 JVM에 환경변수가 명시적으로 전달되지 않음, 또는 TestContainers/docker-java가 해당 변수를 무시.

## docker-java가 1.32를 사용하는 이유

`org.testcontainers.dockerclient.DockerClientProviderStrategy`는 `DefaultDockerClientConfig.createDefaultConfigBuilder()`로 설정을 만든다. 이 빌더는 환경변수 `DOCKER_API_VERSION`을 읽어야 하지만:

1. Gradle 데몬이 호스트 셸의 환경변수를 테스트 fork JVM에 자동 전달하는지 불확실
2. 셸에서 export 한 `DOCKER_API_VERSION`을 셸에서 `env | grep` 로는 확인되지만, 테스트 JVM이 받는지는 검증 안 됨

→ **테스트 fork JVM에 명시적으로 환경변수를 주입**하는 것이 가장 확실한 해결책.

## 해결 방안 (제안)

### A안: `build.gradle.kts` 테스트 태스크에 환경변수 명시 주입 (권장)

```kotlin
tasks.withType<Test> {
    useJUnitPlatform()
    environment("DOCKER_API_VERSION", "1.41")
}
```

- **Before**: TestContainers 초기화 실패로 Repository 테스트 실행 불가
- **After**: 테스트 JVM이 1.41 API 버전으로 Docker 요청 → 정상 동작
- **Side effect**: Docker 환경 변화 시 버전 하드코딩 유지보수 필요. 단, Docker 27+(2024)부터 minAPI 1.40이 기본이므로 1.41은 향후 수 년간 안전.

### B안: `~/.testcontainers.properties` (효과 미확실)

해당 파일은 `docker.host`, `docker.tls.verify` 등은 지원하지만 API 버전 직접 설정 옵션은 공식 문서에 없음. 시도 가치 낮음.

### C안: socat으로 TCP 프록시 (지양)

```bash
socat TCP-LISTEN:2375,fork UNIX-CONNECT:/var/run/docker.sock &
export DOCKER_HOST=tcp://localhost:2375
```
- 워크어라운드성 hack, 개발 환경 유지보수 부담.

## 추천

**A안 채택**: 4줄 변경, 영향 범위 최소, 명시적·검증 가능.
변경 후 `UserRepositoryTest` 1개 실행으로 검증.
