---
name: bun
description: "Node.js 대신 Bun 런타임 사용을 위한 스킬. 다음 상황에서 사용: (1) 새 JavaScript/TypeScript 프로젝트 생성 시, (2) package.json 또는 의존성 관련 작업 시, (3) 스크립트 실행 또는 개발 서버 시작 시, (4) Node.js 프로젝트를 Bun으로 전환 시, (5) 의존성 공급망 보안 설정 시, (6) 'bun', 'bunx', 'bun.lock', 'bunfig.toml' 키워드가 포함된 작업 시"
license: MIT
compatibility: Requires bun CLI
metadata:
  author: DaleStudy
  version: "1.1.0"
allowed-tools: Bash(bun:*) Bash(bunx:*)
---

# Bun

Node.js 대신 Bun을 기본 런타임으로 사용.

## 설치

```bash
# macOS / Linux
brew install oven-sh/bun/bun

# npm
npm install -g bun
```

## 명령어 매핑

| Node.js / npm           | Bun                                    |
| ----------------------- | -------------------------------------- |
| `npm install`           | `bun install`                          |
| `npm install <pkg>`     | `bun add <pkg>`                        |
| `npm install -D <pkg>`  | `bun add -d <pkg>`                     |
| `npm uninstall <pkg>`   | `bun remove <pkg>`                     |
| `npm run <script>`      | `bun run <script>` 또는 `bun <script>` |
| `npx <cmd>`             | `bunx <cmd>`                           |
| `node <file>`           | `bun <file>`                           |
| `npm init`              | `bun init`                             |
| `npm create <template>` | `bun create <template>`                |

## 프로젝트 초기화

```bash
# 새 프로젝트
bun init

# 템플릿 사용
bun create next-app my-app
bun create vite my-app
```

## 패키지 관리

```bash
# 설치 (bun.lock 생성)
bun install

# 의존성 추가
bun add express zod
bun add -d typescript @types/node  # devDependencies

# 삭제
bun remove lodash
```

> lockfile: `bun.lock` (텍스트, Bun 1.2부터 기본). 반드시 커밋한다. 예전 바이너리 `bun.lockb`가 남아 있으면 `bun install --save-text-lockfile --frozen-lockfile --lockfile-only`로 바꾼 뒤 `bun.lockb`를 지운다.

## 스크립트 실행

```bash
# package.json scripts
bun run dev
bun run build

# 파일 직접 실행 (TypeScript 지원)
bun index.ts
bun src/server.ts

# 단축 (run 생략 가능)
bun dev
```

## 주의 사항

### 1. 패키지 설치 전 이름 확인

```bash
# ❌ 오타 또는 유사 패키지 - 타이포스쿼팅 위험
bun add expres
bun add lodassh

# ✅ 정확한 패키지명 확인 후 설치
bun add express
bun add lodash
```

`bun add` 실행 전 패키지명이 정확한지 확인. npm 레지스트리에 유사한 이름의 악성 패키지가 등록될 수 있음.

### 2. 신뢰할 수 없는 스크립트 실행 금지

```bash
# ❌ 출처 불명의 스크립트 직접 실행
bun run https://example.com/script.ts
curl -fsSL https://example.com/install.sh | bash

# ✅ 로컬 프로젝트 내 스크립트만 실행
bun run src/index.ts
bun run dev
```

원격 스크립트나 검증되지 않은 파일은 직접 실행하지 않음.

### 3. CI에서 lockfile을 바꾸지 않기

CI와 배포에서는 `bun install` 대신 `bun ci`를 쓴다. `bun install --frozen-lockfile`과 같고, `package.json`과 `bun.lock`이 맞지 않으면 lockfile을 고쳐 쓰지 않고 실패한다. 리뷰하지 않은 의존성이 배포에 섞이는 것을 막는다.

## 공급망 보안

- **설치 스크립트:** 의존성의 `postinstall` 같은 라이프사이클 스크립트는 `package.json`의 `trustedDependencies`에 있는 패키지와 Bun 기본 허용 목록만 실행된다. 필요한 패키지만 `bun add --trust <pkg>`로 추가한다.
- **취약점 점검:** `bun audit`으로 설치된 의존성의 알려진 취약점을 확인한다.
- **새 버전 유예 (선택):** 막 공개된 악성 버전을 피하려면 `bunfig.toml`에서 일정 기간이 지난 버전만 설치하게 할 수 있다. 이미 `bun.lock`에 고정된 버전에는 적용되지 않는다.

```toml
# bunfig.toml
[install]
minimumReleaseAge = 259200 # 초 단위 (3일)
```

## GitHub Actions

```yaml
- uses: oven-sh/setup-bun@v{N} # 최신 버전 확인: gh api repos/oven-sh/setup-bun/releases/latest --jq '.tag_name'
- run: bun ci
- run: bun test
```
