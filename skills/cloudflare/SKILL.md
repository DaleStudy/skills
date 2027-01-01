---
name: cloudflare
description: "DaleStudy 조직의 Cloudflare 사용 규칙 (cf CLI, Workers 배포, 시크릿 관리, PR 미리보기, URL 형식). 다음 상황에서 사용: (1) cloudflare.config.ts를 작업하거나 Wrangler 프로젝트를 cf로 옮길 때, (2) Worker 배포 워크플로우(deploy.yml, preview.yml) 작성·수정 시, (3) Worker에 시크릿이나 환경 변수를 추가·변경할 때, (4) PR 미리보기 설정 시, (5) 페이지 URL·트레일링 슬래시·canonical·sitemap 작업 시, (6) 'Cloudflare', 'cf', 'cloudflare.config.ts', 'cf migrate', 'wrangler', 'trailing slash', 'htmlHandling', 'Workers', 'Workers Builds' 키워드가 포함된 작업 시"
license: MIT
compatibility: Requires Cloudflare CLI (cf) on Node.js 22.18 or later
metadata:
  author: DaleStudy
  version: "4.0.0"
---

# Cloudflare

Cloudflare 작업에는 `cf` CLI를 쓴다. `cf`는 아직 베타라 명령과 설정이 바뀔 수 있다. 명령은 기억으로 옮기지 말고 `cf cli search "<할 일>"`과 `--help`로 확인하고, 처음 쓰는 명령은 `--dry-run`으로 미리 본다.

## cf 사용 원칙

- **설정 파일은 `cloudflare.config.ts`다.** `wrangler.jsonc` 대신 이 파일에 Worker 설정과 바인딩을 둔다.
- **Wrangler 프로젝트는 먼저 옮긴다.** `wrangler.jsonc`만 있는 저장소에서 `cf dev`, `cf build`, `cf deploy`를 바로 실행하지 않는다. Wrangler 설정을 무시한 새 설정을 만들거나 실패한다. 로컬에서 `cf migrate --dry-run`으로 확인하고 `cf migrate`로 옮긴 뒤, 생성된 `cloudflare.config.ts`의 `TODO(@cloudflare)`를 해결하고 커밋한다. 저장소별 전환 현황은 [DaleStudy/DaleStudy#49](https://github.com/DaleStudy/DaleStudy/issues/49)를 본다.
- **`cf`는 Node.js로 실행된다.** Node.js 22.18 이상이 필요하고, Bun 런타임으로 실행하면 `cloudflare.config.ts`를 읽지 못한다. `bunx cf`와 `bun run` 스크립트는 `cf`의 Node shebang을 따라 Node로 실행하므로 그대로 쓰되, `--bun`은 붙이지 않는다. `npx cf`는 `package.json`의 `devEngines`가 Bun을 강제하면 거부되므로 `bunx cf`를 쓴다. GitHub Actions 러너에는 Node가 기본 설치되어 있어(`ubuntu-latest`는 24.x) `setup-node`를 추가하지 않는다.
- **Vite 플러그인 2.0은 `.cloudflare/output`에 빌드한다.** `@cloudflare/vite-plugin` 2.0은 `cloudflare.config.ts`를 읽고, 빌드 결과를 `dist/`가 아니라 `.cloudflare/output`에 Build Output 형식으로 쓴다. 정적 에셋은 `.cloudflare/output/v1/workers/default/assets`에 있으니 빌드 산출물을 읽는 테스트의 경로를 바꾸고, `.cloudflare/`는 `.gitignore`에 넣는다.
- **버전을 고정한다.** `cf`를 개발 의존성(`bun add -d cf`)으로 설치해 기여자, 에이전트, CI가 같은 버전을 쓴다.
- **바인딩 타입은 `cf workers types`로 만든다.** D1, KV 같은 바인딩을 쓰는 Worker는 `typecheck` 스크립트에서 `cf workers types`를 먼저 실행해 `.cloudflare/types`에 `Env` 타입을 만든다. TypeScript는 점으로 시작하는 폴더를 와일드카드로 찾지 않으니 `tsconfig.json`의 `include`에 `.cloudflare/types`를 직접 넣는다.
- **`cf`가 아직 지원하지 않는 작업만 Wrangler로 한다.** 명령은 `cf cli search`로 먼저 찾는다. 예를 들어 실시간 로그는 `cf observability tail`이다. 정말 없으면 프로젝트에 Wrangler를 추가하지 말고 `bunx wrangler <명령>`처럼 실행한다. 지원 목록은 [Wrangler to cf reference](https://developers.cloudflare.com/cf/wrangler/reference/)를 본다.

### Wrangler와 다르게 동작하는 것

- **D1 마이그레이션은 기본이 원격이다.** `wrangler d1 migrations apply`와 반대로, `cf d1 migrations apply <데이터베이스 ID>`는 `--local`이 없으면 운영 데이터베이스에 바로 적용한다. 로컬에서는 반드시 `--local`을 붙인다.
- **로컬 상태 폴더가 바뀐다.** `.wrangler/state` 대신 `.cloudflare/state`를 쓰므로, 옮긴 직후에는 로컬 데이터베이스가 비어 있다. `--local`로 마이그레이션을 다시 적용한다.
- **환경은 모드로 나눈다.** `cf`는 `CLOUDFLARE_ENV`를 읽지 않으니 명령마다 `--mode <이름>`을 붙인다. 모드끼리 설정을 물려받지 않으므로, 함수형 설정에서 모드마다 완전한 설정을 돌려준다.
- **`cf migrate`는 스크립트를 바꾸지 않을 수 있다.** Wrangler 번들러로 옮기면 `package.json`의 `wrangler dev`, `wrangler deploy`를 직접 `cf dev`, `cf deploy`로 바꾼다. 그대로 두면 옛 설정 파일로 배포된다. `"type": "module"`이 없으면 추가한다. `cf migrate`는 Git 작업 트리가 깨끗해야 파일을 쓴다.
- **Vite+ 프로젝트는 `vite` 별칭이 필요하다.** `vite-plus`가 의존성에 있으면 `cf build`가 `vp build`에 빌드를 넘기는데, `vite`가 Vite+ 코어 패키지(`@voidzero-dev/vite-plus-core`)의 별칭이 아니면 실패한다.

## Workers 배포와 시크릿

DaleStudy는 오픈소스 커뮤니티라 모든 기여자에게 Cloudflare 접근 권한을 줄 수 없다. 그래서 배포와 시크릿을 **GitHub 쪽에 모은다**. 빌드 로그는 누구나 Actions에서 볼 수 있고, 시크릿은 GitHub secret 한 곳에서 관리한다.

### 규칙

1. **배포는 GitHub Actions로만 한다.** 워크플로우에서 `cf deploy`로 배포하고, Cloudflare 대시보드의 Workers Builds(Git 연결)는 쓰지 않는다. 둘을 함께 켜면 한 번 머지에 두 번 배포된다.
2. **시크릿의 원본은 GitHub secret이다.** 여러 저장소가 쓰는 값은 조직 secret, 한 저장소만 쓰는 값은 저장소 secret에 둔다. 배포 워크플로우가 `--secrets-file`로 Worker에 넣는다.
3. **Worker secret을 직접 바꾸지 않는다.** `cf workers secrets`나 대시보드로 넣은 값은 GitHub에 기록이 남지 않아 다른 운영진이 출처를 모르고, 다음 배포와 어긋난다.
4. **공개해도 되는 값은 `cloudflare.config.ts`에 둔다.** App ID, Client ID, 공개 URL 같은 값은 `bindings.text()`로, 시크릿은 이름만 `bindings.secret()`으로 선언한다. 같은 이름을 두 곳에 두지 않는다.
5. **계정 ID는 `cloudflare.config.ts`의 `accountId`에 둔다.** 비밀이 아니므로 GitHub secret으로 만들지 않는다.
6. **로컬 개발 값은 `.dev.vars`에 둔다.** `cf dev`가 읽는다. 커밋하지 않는다.

### 시크릿 추가 절차

새 시크릿 `FOO_API_KEY`가 필요하면:

1. 조직에서 이미 쓰는 값인지 먼저 확인한다: `gh secret list --org DaleStudy`
2. 없으면 운영진에게 GitHub secret 등록을 요청한다. 직접 권한이 있다면 `gh secret set FOO_API_KEY --org DaleStudy --repos <repo>` 또는 `--repo DaleStudy/<repo>`
3. `cloudflare.config.ts`에 `FOO_API_KEY: bindings.secret()`을 추가한다
4. `deploy.yml`에서 시크릿 파일에 넣는 목록에 추가한다

### 배포 워크플로우

```yaml
# .github/workflows/deploy.yml
name: Deploy 🚀

on:
  push:
    branches: [main]
  workflow_dispatch:

concurrency:
  group: deploy-production
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    environment:
      name: production
      url: https://example.dalestudy.com
    steps:
      - uses: actions/checkout@v{N}
        with:
          persist-credentials: false
      - uses: oven-sh/setup-bun@v{N}
      - run: bun ci
      - run: bun run build # 빌드 스크립트가 없으면 bunx cf build

      - name: Deploy
        run: |
          jq -n --arg FOO_API_KEY "$FOO_API_KEY" '$ARGS.named' > "$RUNNER_TEMP/secrets.json"
          bunx cf deploy --prebuilt --secrets-file "$RUNNER_TEMP/secrets.json"
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          FOO_API_KEY: ${{ secrets.FOO_API_KEY }}
```

- `CLOUDFLARE_API_TOKEN`은 조직 secret이다. 저장소마다 새 토큰을 만들지 않는다.
- 시크릿은 JSON 파일로 넘긴다. `jq`로 만들면 값에 줄바꿈이나 따옴표가 있어도 깨지지 않는다. 시크릿이 없는 Worker는 `--secrets-file`과 시크릿 `env`를 뺀다.
- 빌드는 한 번만 하고 `--prebuilt`로 그 결과를 배포한다. 빌드 스크립트가 타입 검사나 사전 작업을 함께 하면 그 스크립트를 쓴다.
- 액션 버전은 `github-actions` 스킬대로 최신 메이저를 확인해 쓴다.

### PR 미리보기

PR마다 Worker Preview(`cf previews deploy --preview-name pr-<번호>`)로 미리보기를 띄운다. 주소는 job의 `environment`로 GitHub 배포에 기록되어 PR 타임라인에 "deployed to preview"와 View deployment 버튼으로 나타난다. 댓글을 달지 않고, 오래된 미리보기는 Cloudflare가 Worker당 개수 제한에 맞춰 정리하므로 지우지 않는다.

환경 이름은 운영 배포의 `production`과 짝을 맞춰 단수형 `preview`로 한다. 미리보기 이름(`pr-<번호>`)을 환경 이름으로 쓰지 않는다. GitHub 환경이 PR 수만큼 쌓이고 `GITHUB_TOKEN`으로는 지울 수도 없다.

미리보기 주소는 운영 도메인의 하위 도메인 `pr-<번호>.<운영 도메인>`이다 (예: `pr-12.survey.dalestudy.com`). 미리보기 전용 도메인(`survey-preview.dalestudy.com`)이나 `workers.dev`를 따로 두지 않고, `worker.domains`의 운영 커스텀 도메인이 미리보기도 제공하게 한다. Wrangler 라우트의 `previews_enabled`는 `cf migrate`가 옮겨 준다. 도메인 설정은 운영 배포 때 반영되고 미리보기 업로드는 반영하지 않으므로, 이 설정을 추가한 PR의 미리보기에는 아직 주소가 붙지 않는다.

```ts
// cloudflare.config.ts
worker: {
  domains: [{ hostname: "survey.dalestudy.com", production: true, previews: true }],
},
```

예외는 `dalestudy.com`처럼 다른 서비스의 하위 도메인(`github.`, `survey.` 등)을 함께 쓰는 apex 도메인이다. 와일드카드가 그 하위 도메인 자리를 모두 차지하므로 `workers.dev` 미리보기(`worker.previewUrls: true`)를 쓴다. 이런 Worker를 route(`triggers.fetch()`)로 연결했다면, 미리보기 업로드는 `triggers`를 받지 않으므로 설정을 함수로 내보내 미리보기에서 빼야 한다.

```ts
// cloudflare.config.ts
export default defineConfig((ctx) => ({
  worker: {
    previewUrls: true,
    ...(ctx.isPreview
      ? {}
      : { triggers: [triggers.fetch({ pattern: "dalestudy.com/*", zone: "dalestudy.com" })] }),
  },
}));
```

미리보기 주소를 서버에서 확인하는 설정(Turnstile 허용 호스트, OAuth 콜백 등)은 PR마다 바뀌는 하위 도메인을 받아야 한다. Turnstile 위젯은 등록한 호스트의 하위 도메인까지 허용하므로 운영 호스트만 등록하면 된다. GitHub 앱 콜백 URL도 운영 URL 하나만 두되, 그 URL의 **Allow wildcard matching**을 켜야 미리보기 하위 도메인에서 로그인된다.

```yaml
# .github/workflows/preview.yml
name: Preview 🔍

on:
  pull_request:

concurrency:
  group: preview-${{ github.event.pull_request.number }}
  cancel-in-progress: true

jobs:
  preview:
    # 포크 PR에는 secret이 전달되지 않으므로 같은 저장소의 PR만 미리보기를 만든다
    if: >
      github.event.pull_request.head.repo.full_name == github.repository &&
      github.actor != 'dependabot[bot]'
    runs-on: ubuntu-latest
    permissions:
      contents: read
    # 미리보기 주소는 GitHub 배포(preview 환경)로 PR에 표시된다. 오래된 미리보기는 Cloudflare가 정리한다
    environment:
      name: preview
      url: ${{ steps.preview.outputs.url }}
    steps:
      - uses: actions/checkout@v{N}
        with:
          persist-credentials: false
      - uses: oven-sh/setup-bun@v{N}
      - run: bun ci

      # Vite 플러그인이 미리보기용 Build Output을 만든다
      - run: bun run build
        env:
          CLOUDFLARE_PREVIEW_BUILD: "true"

      - name: Deploy preview
        id: preview
        run: |
          bunx cf previews deploy --prebuilt --preview-name "pr-$PR_NUMBER" > "$RUNNER_TEMP/preview.json"
          echo "url=$(jq -r '.preview_urls[0]' "$RUNNER_TEMP/preview.json")" >> "$GITHUB_OUTPUT"
        env:
          PR_NUMBER: ${{ github.event.pull_request.number }}
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
```

운영 배포 job에도 `environment: { name: production, url: <운영 주소> }`를 두면 저장소의 Deployments 탭에서 두 환경의 이력을 함께 볼 수 있다.

미리보기에는 운영과 다른 설정이 필요할 수 있다. `cloudflare.config.ts`를 함수로 내보내면 미리보기 빌드(`CLOUDFLARE_PREVIEW_BUILD=true`)와 `cf previews deploy`가 `isPreview: true`로 평가하므로, 그 분기에서 미리보기용 `bindings.text()` 값과 바인딩을 돌려준다. 운영 D1을 미리보기와 같이 써도 되면 같은 데이터베이스를 바인딩하고, 분리해야 하면 미리보기용 D1을 따로 둔다 ([feedback](https://github.com/DaleStudy/feedback/blob/main/.github/workflows/preview.yml) 참고). 미리보기에는 운영 시크릿이 들어가지 않는다. 미리보기에 시크릿이 필요하면 `cf previews deploy --secrets-file`로 넣는다.

웹훅·봇 서버처럼 미리보기로 확인할 화면이 없는 Worker는 미리보기를 두지 않는다.

### 안티 패턴

```bash
# ❌ Worker secret을 직접 넣기 - GitHub에 기록이 없어 다른 운영진은 값의 출처를 모른다
bunx cf workers secrets update FOO_API_KEY --worker <Worker 이름>

# ❌ 로컬 DB에 적용하려고 --local 없이 실행 - 운영 DB에 바로 적용된다
bunx cf d1 migrations apply <데이터베이스 ID>

# ❌ Wrangler 설정만 있는 저장소에서 바로 배포 - cf migrate로 먼저 옮긴다
bunx cf deploy

# ❌ Bun 런타임으로 cf 실행 - cloudflare.config.ts를 읽지 못한다
bunx --bun cf deploy
```

- ❌ Cloudflare 대시보드에서 저장소를 연결해 Workers Builds 켜기
- ❌ 저장소마다 Cloudflare API 토큰 새로 만들기
- ❌ 공개 값(Client ID 등)을 secret으로 두기 - `bindings.text()`로 충분하다

> 참고: [Use cf in CI](https://developers.cloudflare.com/cf/ci/), [Migrate a Wrangler project](https://developers.cloudflare.com/cf/wrangler/migrate/), [Develop, build, and deploy](https://developers.cloudflare.com/cf/projects/)

## URL 형식 (트레일링 슬래시)

DaleStudy 사이트의 정규 URL은 **슬래시 없는 형태**다 (`/about`, 도메인 루트 `/`만 예외). API·웹훅·OAuth 콜백 경로가 모두 이 형태로 외부에 등록되어 있고, 앱 프레임워크(TanStack, React Router)도 이 형태로 링크를 만들기 때문이다.

정적 파일로 서빙하는 페이지는 Cloudflare 기본값이 `about/index.html`을 `/about/`에서 서빙하므로, 설정으로 맞춘다.

| 구성 | 설정 |
| --- | --- |
| Workers 정적 에셋 (prerender, SPA, Astro 모두) | `cloudflare.config.ts`의 `worker.assets.htmlHandling: "drop-trailing-slash"` |
| Astro | 위 설정과 함께 `astro.config.mjs`에 `trailingSlash: "never"`, `build: { format: "file" }` |
| TanStack Start·Router, React Router (SSR) | 기본값 그대로 |

- canonical, sitemap, 내부 링크는 모두 슬래시 없는 형태로 쓴다.
- Workers 정적 에셋의 리다이렉트는 307(임시)이고 바꿀 수 없다. 리다이렉트가 일어날 일 자체를 줄이도록 링크를 정규 형태로 맞춘다.
- 확인: `curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n'`로 주요 페이지를 두 형태로 요청해, 슬래시 없는 쪽만 200이고 슬래시 있는 쪽은 그쪽으로 리다이렉트되는지 본다.
