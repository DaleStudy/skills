---
name: storybook
description: "Storybook 스토리 작성 및 CSF 4 베스트 프랙티스 스킬. 다음 상황에서 사용: (1) 새 스토리 파일(.stories.tsx, .stories.ts) 작성 시, (2) 기존 스토리 수정 또는 CSF 3에서 CSF 4로 마이그레이션 시, (3) Args, Decorators, Parameters 설정 시, (4) Storybook 설정 파일(.storybook/main, .storybook/preview) 작업 시, (5) 'story', 'stories', 'storybook', 'CSF', 'CSF 4', 'definePreview', 'preview.meta', 'meta.story' 키워드가 포함된 작업 시"
license: MIT
metadata:
  author: DaleStudy
  version: "2.0.0"
---

# Storybook

Storybook 11 기준. 예제는 React + Vite(`@storybook/react-vite`).

## 모범 관례

### 1. CSF 4 형식 사용

Storybook 11 문서는 CSF 4를 기준으로 하며, 새 TypeScript 스토리는 CSF 4로 작성하도록 권장. `definePreview`(preview 파일) → `preview.meta()` → `meta.story()` 팩토리 체인이 타입을 자동 추론하므로 `Meta`/`StoryObj` import, `satisfies`, `export default`가 필요 없음.

- **전제:** `.storybook/preview`가 `definePreview`로 작성되어 있어야 함 ([설정 파일](#storybook-설정-파일) 참고). 아직 CSF 3 프로젝트라면 [마이그레이션](#csf-3--csf-4-마이그레이션)부터 진행
- 한 파일 안에서 CSF 3과 CSF 4 혼용 불가. 파일 단위로 점진 전환 가능
- CSF 1~3도 계속 동작하지만, 공식 문서의 CSF 3 예제에는 향후 버전에서 제거될 예정이라는 경고가 붙어 있음
- CSF 4 지원 렌더러: React, Vue, Angular, Web Components, Svelte, SolidJS

```tsx
// ❌ 새 스토리를 CSF 3으로 작성 — 타입 import, satisfies, export default 보일러플레이트
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';

const meta = { component: Button } satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Primary: Story = {};

// ✅ CSF 4 (권장)
import preview from '../.storybook/preview';
import { Button } from './Button';

const meta = preview.meta({
  component: Button,
  tags: ['autodocs'], // 자동 문서 생성 (@storybook/addon-docs 필요)
  args: { variant: 'primary', children: 'Click me' },
});

// meta가 필수 args를 모두 채우면 인자 없이 호출 가능
export const Primary = meta.story();

export const Secondary = meta.story({
  args: { variant: 'secondary' },
});
```

> `../.storybook/preview` 상대 경로가 깊어지면 `package.json`의 `imports`(subpath imports)로 `#.storybook/preview`처럼 절대 경로 사용 가능.

### 2. Args 기반 스토리 작성

컴포넌트 Props를 Args로 정의하여 Controls 패널에서 인터랙티브하게 조작 가능.

- **기본값은 `args`에서 선언**. `argTypes.defaultValue`는 Storybook 11에서 제거됨
- **여러 스토리에 공통으로 필요한 args는 meta 수준에서 선언**하고, 개별 스토리에서는 차이점만 오버라이드
- **기존 스토리를 바탕으로 새 스토리를 만들 때는 `.extend()`** 사용. `Primary.args` 직접 접근은 CSF 4에서 deprecated

```tsx
// ❌ 하드코딩된 Props
export const Disabled = meta.story({
  render: () => <Button disabled>Disabled</Button>,
});

// ❌ 여러 스토리에서 같은 args 중복
export const Primary = meta.story({
  args: { children: 'Click me', variant: 'primary' },
});
export const Secondary = meta.story({
  args: { children: 'Click me', variant: 'secondary' },
});

// ✅ meta에서 공통 args 선언, 스토리에서 차이점만 오버라이드
const meta = preview.meta({
  component: Button,
  args: { children: 'Click me', variant: 'primary' },
});

export const Primary = meta.story();

export const Secondary = meta.story({
  args: { variant: 'secondary' },
});

// ✅ 다른 스토리를 확장 (args는 얕은 병합, parameters는 깊은 병합)
export const PrimaryDisabled = Primary.extend({
  args: { disabled: true },
});
```

### 3. title 생략 — 파일 경로 기반 자동 추론

`title`을 문자열로 직접 명시하면 타입 안전하지 않고, 컴포넌트 이름/경로 변경 시 싱크가 깨지기 쉬움. Storybook은 파일 경로에서 사이드바 계층을 자동 추론하므로 `title` 생략.

```tsx
// ❌ title 직접 명시 — 싱크 깨짐 위험
const meta = preview.meta({
  title: 'Components/Button',
  component: Button,
});

// ✅ title 생략 — 파일 경로에서 자동 추론
const meta = preview.meta({
  component: Button,
});
```

### 4. 타입은 추론에 맡기고, 추가 args만 `preview.type`으로 선언

CSF 4에서는 컴포넌트 Props 타입이 자동 추론되므로 `Meta<typeof Button>`, `satisfies`, `as const`가 필요 없음. 대신 meta `args`의 모든 키는 컴포넌트 Props(또는 타입이 있는 `render`, decorator가 읽는 arg)여야 함. Props에 없는 arg는 `preview.type`으로 선언.

```tsx
// ❌ Props에 없는 arg를 그대로 넣음 — 타입 에러
const meta = preview.meta({
  component: Button,
  args: { children: 'Hi', theme: 'dark' },
});

// ✅ 추가 arg 타입만 선언 (컴포넌트 Props는 계속 자동 추론)
const meta = preview.type<{ args: { theme: 'light' | 'dark' } }>().meta({
  component: Button,
  args: { children: 'Hi', theme: 'dark' },
});

// ✅ 한 스토리에서만 필요한 arg는 meta.type
export const WithIcon = meta.type<{ args: { icon: string } }>().story({
  args: { icon: 'star' },
});
```

### 5. Decorators로 컨텍스트 제공

공통 래퍼나 Provider를 Decorator로 적용.

```tsx
// 개별 스토리에 Decorator 적용
export const WithTheme = meta.story({
  decorators: [
    (Story) => (
      <ThemeProvider theme="dark">
        <Story />
      </ThemeProvider>
    ),
  ],
});

// 파일의 모든 스토리에 Decorator 적용
const meta = preview.meta({
  component: Button,
  decorators: [
    (Story) => (
      <div style={{ padding: '3rem' }}>
        <Story />
      </div>
    ),
  ],
});
```

### 6. Parameters와 Globals로 동작 커스터마이즈

배경색은 `parameters.backgrounds.options`에 선택지를 정의하고, 특정 스토리의 배경은 `globals`로 지정. 예전 `default` + `values` 배열 형식은 사용하지 않음.

```tsx
// ❌ 구형 backgrounds 형식 (default + values 배열)
backgrounds: { default: 'light', values: [{ name: 'light', value: '#ffffff' }] },

// ✅ options 객체 + globals
const meta = preview.meta({
  component: Button,
  parameters: {
    layout: 'centered', // 스토리를 중앙 정렬
    backgrounds: {
      options: {
        light: { name: 'Light', value: '#ffffff' },
        dark: { name: 'Dark', value: '#000000' },
      },
    },
  },
});

// 개별 스토리 배경 지정 — globals로 지정하면 툴바에서 바꿀 수 없도록 고정됨
export const OnDark = meta.story({
  globals: {
    backgrounds: { value: 'dark' },
  },
});
```

프로젝트 전체의 초기 배경은 preview의 `initialGlobals: { backgrounds: { value: 'light' } }`로 설정.

### 7. ArgTypes — 자동 추론 우선, 수동 지정 최소화

Storybook은 컴포넌트의 TypeScript 타입에서 argType을 자동 추론함. 수동으로 덮어쓰면 컴포넌트 타입 변경 시마다 argType 싱크를 맞춰야 하므로 **타당한 이유 없이 argType을 직접 지정하지 않음**.

**수동 지정이 타당한 경우:**

- `ReactNode` 타입인데 Controls에서 텍스트 입력이 필요할 때 → `control: 'text'`
- Compound pattern (컴포넌트를 여러 개 export) → argTypes로 명시
- 특정 스토리에서 항상 고정되어야 하는 prop → `control: false`

```tsx
// ❌ 불필요한 argType 수동 지정 — 타입 변경 시 싱크 깨짐
const meta = preview.meta({
  component: Button,
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'tertiary'] },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
  },
});

// ✅ 자동 추론에 맡기고, 필요한 경우만 수동 지정
const meta = preview.meta({
  component: Button,
  argTypes: {
    // ReactNode 타입이지만 텍스트 입력이 필요한 경우
    children: { control: 'text' },
  },
});

// ✅ 특정 스토리에서 prop을 고정할 때 — control: false
export const Horizontal = meta.story({
  args: { orientation: 'horizontal' },
  argTypes: {
    orientation: { control: false }, // 이 스토리에서는 항상 horizontal
  },
});
```

### 8. 이벤트 핸들러는 `fn()`으로 명시

`actions.argTypesRegex`로 생성되는 암묵적 action은 play 함수에서 스파이로 쓸 수 없고, Storybook 11에서는 렌더링이나 play 도중 호출되면 `ImplicitActionsDuringRendering` 에러를 던짐. 이벤트 핸들러 arg에는 `storybook/test`의 `fn()`을 직접 할당.

```tsx
// ❌ 암묵적 action에 의존
parameters: {
  actions: { argTypesRegex: '^on[A-Z].*' },
},

// ✅ fn() — Actions 패널에 기록되고 play 함수에서 검증 가능
import { expect, fn } from 'storybook/test';

const meta = preview.meta({
  component: Button,
  args: { onClick: fn() },
});

export const Clicked = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'));
    await expect(args.onClick).toHaveBeenCalled();
  },
});
```

`mockResolvedValue` 같은 mock API를 쓸 때는 `mocked(args.getUsers).mockResolvedValue(...)`처럼 `storybook/test`의 `mocked()`로 감싸야 함. `expect(...).toHaveBeenCalled()` 같은 단언은 그대로 사용 가능.

## 권장 스토리 구조

```tsx
import { fn } from 'storybook/test';

import preview from '../.storybook/preview';
import { Button } from './Button';

// 1. meta 정의 — title 생략, 공통 args 선언, argTypes는 자동 추론에 위임
const meta = preview.meta({
  component: Button,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: { children: 'Button', size: 'md', variant: 'primary', onClick: fn() },
});

// 2. 기본 스토리 — meta args를 그대로 사용
export const Primary = meta.story();

// 3. 변형 스토리들 — 차이점만 오버라이드
export const Secondary = meta.story({ args: { variant: 'secondary' } });

export const Disabled = meta.story({ args: { disabled: true } });

// 4. prop 고정이 필요한 스토리 — control: false 사용
export const Horizontal = meta.story({
  args: { orientation: 'horizontal' },
  argTypes: {
    orientation: { control: false },
  },
});

// 5. 복잡한 상태나 컨텍스트가 필요한 경우
export const WithCustomTheme = meta.story({
  decorators: [
    (Story) => (
      <ThemeProvider theme="custom">
        <Story />
      </ThemeProvider>
    ),
  ],
});
```

## ArgTypes 수동 지정이 필요한 경우 참고

> **원칙:** 대부분의 argType은 Storybook이 컴포넌트 타입에서 자동 추론. 아래는 자동 추론이 부적절할 때만 사용.
>
> **기본값은 `args`에서 선언. 이벤트 핸들러는 argTypes가 아니라 `args: { onClick: fn() }`으로.**

```tsx
argTypes: {
  // ReactNode 타입이지만 텍스트 입력이 필요할 때
  children: { control: 'text' },

  // Range slider (자동 추론이 적절하지 않을 때)
  opacity: {
    control: { type: 'range', min: 0, max: 1, step: 0.1 },
  },

  // Control 비활성화 (특정 스토리에서 prop 고정)
  orientation: { control: false },
}
```

## 자주 사용되는 Parameters

```tsx
parameters: {
  // 레이아웃 설정 (기본값 'padded')
  layout: 'centered' | 'fullscreen' | 'padded',

  // 배경 선택지 (스토리별 고정은 globals.backgrounds.value, 6번 참고)
  backgrounds: { options: { light: { name: 'Light', value: '#ffffff' } } },

  // Docs 설명 — 가능하면 meta/스토리 위 JSDoc 주석을 우선 사용
  docs: {
    description: {
      component: '버튼 컴포넌트 상세 설명',
    },
  },
}
```

## Decorators 패턴

```tsx
// 1. 스타일 래퍼
(Story) => (
  <div style={{ padding: '3rem' }}>
    <Story />
  </div>
)

// 2. Theme Provider
(Story) => (
  <ThemeProvider theme="dark">
    <Story />
  </ThemeProvider>
)

// 3. Router Provider (React Router 사용 시)
(Story) => (
  <MemoryRouter initialEntries={['/']}>
    <Story />
  </MemoryRouter>
)

// 4. 다국어 Provider
(Story) => (
  <I18nProvider locale="ko">
    <Story />
  </I18nProvider>
)

// 5. 전역 상태 Provider
(Story) => (
  <Provider store={mockStore}>
    <Story />
  </Provider>
)
```

## 파일 명명 규칙

```
Component.tsx           # 컴포넌트 구현
Component.stories.tsx   # 스토리 파일 (같은 디렉토리)
Component.test.tsx      # 테스트 파일
```

## Storybook 설정 파일

```typescript
// .storybook/main.ts
import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: [
    '@storybook/addon-docs', // autodocs 태그, Docs 페이지
  ],
});
```

- Controls, Actions, Backgrounds, Viewport, Interactions(play 함수 패널)는 코어에 내장. `@storybook/addon-essentials`, `@storybook/addon-interactions`는 8.6.14에서 멈춘 패키지이므로 설치하거나 등록하지 않음
- 스토리를 Vitest 테스트로 실행하려면 `npx storybook add @storybook/addon-vitest` (설정 파일 자동 갱신)

```tsx
// .storybook/preview.tsx
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-vite';

export default definePreview({
  // 필수 필드. 여기 등록한 애드온의 parameters/globals 타입이 스토리까지 전파됨
  addons: [addonDocs()],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    backgrounds: {
      options: {
        light: { name: 'Light', value: '#ffffff' },
        dark: { name: 'Dark', value: '#333333' },
      },
    },
  },
  initialGlobals: {
    backgrounds: { value: 'light' },
  },
  // 모든 스토리에 적용될 전역 Decorators
  decorators: [
    (Story) => (
      <div style={{ fontFamily: 'Arial, sans-serif' }}>
        <Story />
      </div>
    ),
  ],
});
```

## CSF 3 → CSF 4 마이그레이션

```bash
# 1. Storybook 업그레이드 (Storybook 9 이하라면 10을 먼저 거쳐야 이전 automigration이 적용됨)
npx storybook@latest upgrade

# 2. CSF 2 스토리가 있다면 먼저 CSF 3으로 (CSF 4 자동 변환은 CSF 3만 대상)
npx storybook migrate csf-2-to-3 --glob="**/*.stories.tsx"

# 3. CSF 3 → CSF 4 자동 변환 (defineMain/definePreview 전환 + 스토리 변환)
npx storybook automigrate csf-factories

# 모노레포: Storybook 설정 디렉터리마다 실행
npx storybook automigrate csf-factories --config-dir apps/admin/.storybook
```

- 수동 전환 시: `main`은 `defineMain`, `preview`는 `definePreview`로 바꾼 뒤, 스토리의 meta 객체를 `preview.meta({...})`, 스토리 객체를 `meta.story({...})`로 감싸고 `Meta`/`StoryObj` import와 `export default meta`를 삭제
- Vitest 애드온을 쓰면 CSF 4 전환 후 `.storybook/vitest.setup.ts`는 삭제
- CSF 3으로 남겨 두는 파일은 타입을 `@storybook/react`가 아닌 프레임워크 패키지(`@storybook/react-vite`)에서 import
