// Vitest 글로벌 테스트 설정
// tests/setup.ts

import { afterEach, beforeAll, afterAll } from 'vitest';
import { cleanup } from '@testing-library/react';
// jest-dom matchers를 Vitest의 expect에 등록
import '@testing-library/jest-dom/vitest';
import { server } from './mocks/server';

// 각 테스트 후 cleanup (자동이지만 명시적으로 설정)
afterEach(() => {
  cleanup();
});

// MSW 서버 설정
// 핸들러가 없는 요청은 테스트를 실패시킨다 (MSW 3부터 onUnhandledRequest 대신 onUnhandledFrame)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
