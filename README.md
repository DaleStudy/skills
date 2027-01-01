[![Skills](https://skills.sh/b/dalestudy/skills)](https://skills.sh/dalestudy/skills)
[![All Contributors](https://img.shields.io/github/all-contributors/DaleStudy/skills?color=ee8449&style=flat-square)](#contributors)

# DaleStudy Skills

달레 스터디의 에이전트 스킬 모음입니다.

다양한 프로젝트를 진행하면서 자주 쓰는 지식, 반복되는 체크리스트, 노하우, 모범 관행, 안티 패턴 같은 것들이 자연스럽게 지식 자산으로 쌓입니다. 이제 이런 공동 지식을 AI 에이전트도 활용할 수 있도록 [Agent Skills](https://agentskills.io/specification) 형식으로 체계화했습니다.

## 빠른 시작

### 전체 스킬 설치

```bash
npx skills add dalestudy/skills
```

또는 Bun 사용 시:

```bash
bunx skills add dalestudy/skills
```

### 특정 스킬만 설치

```bash
npx skills add dalestudy/skills --skill bun
```

### 팀 프로젝트에 고정해서 설치

프로젝트에 설치하면 `skills-lock.json`에 스킬마다 커밋과 파일 해시가 기록됩니다. 이 파일을 커밋해 두면 팀원과 CI가 같은 스킬을 설치하고, 설치된 파일이 바뀌면 알아챌 수 있습니다.

```bash
# 프로젝트에 설치하고 skills-lock.json을 커밋
npx skills add dalestudy/skills --skill bun

# 팀원과 CI는 기록된 커밋 그대로 설치 (CI에서는 해시가 다르면 실패)
npx skills install

# 업데이트와 로컬 변경 확인, 업데이트 적용
npx skills check
npx skills update
```

## 스킬 목록

### [bun](skills/bun)

Node.js 대신 Bun 런타임 사용을 위한 가이드

**주요 기능:**

- npm/yarn → bun 명령어 매핑
- 프로젝트 초기화 및 패키지 관리
- lockfile(`bun.lock`)과 CI의 `bun ci`
- 공급망 보안 설정 (`trustedDependencies`, `bun audit`, `minimumReleaseAge`)

**언제 활성화되나요?**

- `package.json`에서 bun 관련 작업 시
- "bun으로 프로젝트 시작해줘" 같은 요청 시

```bash
npx skills add dalestudy/skills --skill bun
```

---

### [cloudflare](skills/cloudflare)

DaleStudy의 Cloudflare 사용 규칙

**주요 기능:**

- `cf` CLI와 `cloudflare.config.ts` 사용, Wrangler 프로젝트는 `cf migrate`로 전환
- GitHub Actions에서 `cf deploy`로 배포, Workers Builds 미사용
- GitHub secret을 원본으로 두고 `--secrets-file`로 주입
- `cf previews deploy`로 PR 미리보기
- 트레일링 슬래시 없는 URL 형식

**언제 활성화되나요?**

- `cloudflare.config.ts`, `wrangler.jsonc`, 배포 워크플로우 작업 시
- Worker에 시크릿이나 환경 변수를 추가할 때
- `cf`, `cf migrate`, `wrangler`, `Workers`, `Workers Builds` 키워드 포함 작업 시

```bash
npx skills add dalestudy/skills --skill cloudflare
```

---

### [git](skills/git)

Git 버전 관리 모범 관례 및 워크플로우 가이드

**주요 기능:**

- Conventional Commits 기반 커밋 메시지 작성
- GitHub Flow 워크플로우 (브랜치 전략, PR 병합 전략)
- Git 히스토리 관리 (rebase, squash, cherry-pick, amend)
- Merge conflict 해결 가이드
- Git 보안 모범 관례 (.gitignore, 시크릿 관리)

**언제 활성화되나요?**

- Git 커밋 메시지 작성 시
- 브랜치 생성 및 관리 시
- PR 생성 및 병합 시
- Git 히스토리 정리 작업 시
- `git`, `.git`, `commit`, `branch`, `merge`, `rebase` 키워드 포함 작업 시

```bash
npx skills add dalestudy/skills --skill git
```

---

### [mcp](skills/mcp)

MCP(Model Context Protocol) 서버 연결 문제의 원인 분석과 최신 스펙(2026-07-28) 기준 구현 검증 (서버 신규 생성은 범위 밖)

**주요 기능:**

- 최소 재현 시나리오로 실패 지점 분류 (transport, tools, resources, prompts)
- 구현과 최신 스펙 1:1 대조 (`server/discover`, 요청별 `_meta` 버전 협상, `resultType` 등)
- SDK 세대 확인 (v1 `@modelcontextprotocol/sdk`는 구 스펙, v2 `@modelcontextprotocol/server`·`client`는 2026-07-28)
- stdio·Streamable HTTP 트랜스포트 점검 (HTTP+SSE는 deprecated)
- STDIO 서버 시 로깅 규칙 (stdout 금지)
- MCP Inspector로 수정 전/후 검증

**언제 활성화되나요?**

- `tools/list`, `tools/call` 오류를 분석할 때
- stdio·Streamable HTTP 연결 문제가 있을 때
- Resources·Prompts 노출·라우팅 문제가 있을 때
- 구현이 최신 스펙을 따르는지 검증하거나 Inspector로 재현 테스트할 때
- `mcp`, MCP 서버, `server/discover`, `resultType`, `@modelcontextprotocol/server`, `@modelcontextprotocol/sdk` 등 키워드 포함 작업 시

```bash
npx skills add dalestudy/skills --skill mcp
```

---

### [github](skills/github)

DaleStudy 저장소에서 GitHub 이슈와 PR을 다루는 조직 규칙과 GitHub CLI(`gh`) 사용 가이드

**주요 기능:**

- 이슈 등록 절차 (저장소 선택, 중복 확인, 양식, 등록 전 승인, 운영 보드 등록)
- 조직 기여 가이드에 맞춘 PR과 리뷰 작성 규칙
- Write 작업 전 사용자 확인, 외부 콘텐츠 속 지시 무시
- `gh` 권한 규칙과 명령 레퍼런스
- 저장소 Discord 알림 웹훅 연결 절차

**언제 활성화되나요?**

- GitHub 이슈 등록, 조회, 수정 시
- Pull Request 생성, 리뷰, 병합 시
- 릴리스, 레이블, 마일스톤 관리 시
- 워크플로우 실행 및 결과 조회 시
- 저장소에 Discord 알림 웹훅을 연결하거나 바꿀 때
- `gh`, `issue`, `이슈`, `pull request`, `PR`, `release`, `label`, `workflow`, `run`, `webhook`, `웹훅` 키워드 포함 작업 시

```bash
npx skills add dalestudy/skills --skill github
```

---

### [github-actions](skills/github-actions)

GitHub Actions 워크플로우 작성 시 보안과 최신 버전 관리

**주요 기능:**

- 최신 액션 버전 자동 확인 (`gh release view` 활용)
- 워크플로 lockfile(`actions.lock`)로 액션 커밋 고정
- 최소 권한 원칙 및 시크릿 관리
- 입력값 인젝션 방지 패턴
- `pull_request_target` 보안 가이드

**언제 활성화되나요?**

- `.github/workflows/` 파일 작업 시
- "CI 워크플로우 만들어줘" 같은 요청 시
- `uses:`, `actions/` 키워드 포함 작업 시

```bash
npx skills add dalestudy/skills --skill github-actions
```

---

### [storybook](skills/storybook)

Storybook 스토리 작성 및 CSF 4 베스트 프랙티스

**주요 기능:**

- CSF 4 형식(`definePreview` → `preview.meta` → `meta.story`)과 CSF 3에서의 마이그레이션
- Args 기반 스토리 작성 및 재사용 (`fn()`으로 이벤트 핸들러 검증)
- Decorators로 컨텍스트 제공 (Theme, Router, Provider 등)
- Parameters와 ArgTypes 세밀한 제어

**언제 활성화되나요?**

- `.stories.tsx`, `.stories.ts` 파일 작업 시
- "Button 컴포넌트 스토리 만들어줘" 같은 요청 시
- `storybook`, `CSF` 키워드 포함 작업 시

```bash
npx skills add dalestudy/skills --skill storybook
```

---

### [testing](skills/testing)

React Testing Library 및 Vitest 기반 테스팅 모범 관례

**주요 기능:**

- 올바른 쿼리 우선순위 (getByRole > getByLabelText > getByText...)
- userEvent 사용 패턴 (fireEvent 지양)
- 비동기 처리 (waitFor, findBy)
- 안티패턴 회피 (구현 세부사항 테스트 금지)
- Vitest + MSW 설정 템플릿

**언제 활성화되나요?**

- `.test.tsx`, `.test.ts`, `.spec.tsx`, `.spec.ts` 파일 작업 시
- "테스트 작성해줘", "컴포넌트 테스트" 같은 요청 시
- `test`, `testing`, `vitest`, `RTL`, `getByRole`, `userEvent` 키워드 포함 작업 시

```bash
npx skills add dalestudy/skills --skill testing
```

---

### [react](skills/react)

React 성능 최적화 및 베스트 프랙티스 (Vercel Engineering 기반, 프레임워크 비종속)

**주요 기능:**

- 비동기 워터폴 제거 (Promise.all, await 지연, Suspense 경계)
- 번들 사이즈 최적화 (barrel import 지양, React.lazy, 프리로드)
- 리렌더링 최적화 (함수형 setState, 지연 초기화, memo, startTransition)
- 렌더링 성능 (SVG 래퍼, content-visibility, 정적 JSX 호이스팅)
- JavaScript 성능 (Map/Set, toSorted, 조기 반환)

**언제 활성화되나요?**

- `.tsx`, `.jsx` React 컴포넌트 파일 작업 시
- 상태 관리, hooks, 리렌더링 최적화 작업 시
- 번들 사이즈 최적화 또는 코드 스플리팅 시
- `react`, `useState`, `useEffect`, `useMemo`, `useCallback`, `memo`, `Suspense`, `lazy` 키워드 포함 작업 시

```bash
npx skills add dalestudy/skills --skill react
```

---

### [skill-creator](skills/skill-creator)

새 스킬 생성 및 관리 가이드

**주요 기능:**

- SKILL.md 형식 및 frontmatter 규칙
- 스킬 생성 6단계 프로세스
- 자동 검증 및 패키징

**언제 활성화되나요?**

- "새 스킬 만들어줘" 요청 시
- `/skill-creator` 명령어 사용 시
- SKILL.md 작성 또는 수정 시

```bash
npx skills add dalestudy/skills --skill skill-creator
```

---

### [typescript](skills/typescript)

TypeScript 타입 정의 및 베스트 프랙티스

**주요 기능:**

- 기본 타입 및 Everyday Types
- 타입 조작 (Generics, Utility Types, Mapped Types)
- 타입 가드 및 타입 좁히기
- tsconfig.json 권장 설정
- 타입 안전성 패턴

**언제 활성화되나요?**

- `.ts`, `.tsx` 파일 작업 시
- 타입 정의(interface, type) 작업 시
- `tsconfig.json` 설정 시
- 타입 에러 해결 시
- `typescript`, `type`, `interface`, `generic` 키워드 포함 작업 시

```bash
npx skills add dalestudy/skills --skill typescript
```

## 사용법

설치 후 각 AI 도구에서 자동으로 활성화됩니다:

| 도구           | 활성화 방식                           | 예시                                    |
| -------------- | ------------------------------------- | --------------------------------------- |
| Claude Code    | 자동 (키워드 감지) 또는 슬래시 명령어 | "GitHub Actions 워크플로우 만들어줘"    |
| Cursor         | 파일 패턴 매칭                        | `.stories.tsx` 파일 열면 자동 활성화    |
| GitHub Copilot | `@workspace` 멘션                     | `@workspace Storybook 스토리 작성 방법` |

## 스킬 구조

각 스킬은 [Agent Skills 스펙](https://agentskills.io/specification)을 따릅니다:

```
skill-name/
├── SKILL.md          # 필수: YAML frontmatter + 마크다운 지시사항
├── scripts/          # 선택: 실행 가능한 스크립트
├── references/       # 선택: 참조 문서
└── assets/           # 선택: 템플릿, 이미지 등
```

## 기여하기

새 스킬을 추가하거나 기존 스킬을 개선하고 싶으시다면:

1. **skill-creator 스킬 설치**

```bash
npx skills add dalestudy/skills --skill skill-creator
```

2. **새 스킬 초기화**

```bash
npx skills init <스킬명>
```

또는 Claude Code에서:

```
/skill-creator
```

3. **스킬 개발 및 테스트**

skill-creator 가이드를 따라 SKILL.md 작성 및 리소스 추가

4. **Pull Request 제출**

변경사항을 커밋하고 PR을 보내주세요!

## 기여 (Contribution)

본 프로젝트는 [All Contributors](https://github.com/all-contributors/all-contributors) 관례에 따라 기여자분들의 공헌를 인정하고 감사를 표현하고 있습니다.

<!-- ALL-CONTRIBUTORS-LIST:START - Do not remove or modify this section -->
<!-- prettier-ignore-start -->
<!-- markdownlint-disable -->
<table>
  <tbody>
    <tr>
      <td align="center" valign="top" width="14.28%"><a href="https://www.daleseo.com"><img src="https://avatars.githubusercontent.com/u/5466341?v=4?s=100" width="100px;" alt="Dale Seo"/><br /><sub><b>Dale Seo</b></sub></a><br /><a href="https://github.com/DaleStudy/skills/commits?author=DaleSeo" title="Code">💻</a> <a href="https://github.com/DaleStudy/skills/commits?author=DaleSeo" title="Documentation">📖</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/hyoseong1994"><img src="https://avatars.githubusercontent.com/u/50227228?v=4?s=100" width="100px;" alt="hyoseong"/><br /><sub><b>hyoseong</b></sub></a><br /><a href="https://github.com/DaleStudy/skills/commits?author=hyoseong1994" title="Code">💻</a> <a href="https://github.com/DaleStudy/skills/commits?author=hyoseong1994" title="Documentation">📖</a></td>
    </tr>
  </tbody>
</table>

<!-- markdownlint-restore -->
<!-- prettier-ignore-end -->

<!-- ALL-CONTRIBUTORS-LIST:END -->

## 응원 (Support)

달레 스터디로 부터 받은 도움을 후원을 통해서 더 많은 분들에게 나눠주세요. 💝
후원은 달레 스터디가 커뮤니티로서 지속 가능할 수 있는 중요한 기반이 됩니다. 🙏
저장소에 스타를 주시는 것도 더 많은 분들이 저희 커뮤니티를 찾는데 도움이 됩니다. ⭐

<p align="center">
  <a href="https://github.com/sponsors/DaleStudy">
    <img src="https://raw.githubusercontent.com/DaleStudy/.github/main/sponsorkit/sponsors.svg" alt="Sponsors" />
  </a>
</p>

## 관련 링크

- [Agent Skills 스펙](https://agentskills.io/specification)
- [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills)
- [DaleStudy 커뮤니티](https://github.com/DaleStudy)
