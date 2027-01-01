// vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // describe, it, expect를 import 없이 전역으로 사용
    // TypeScript에서는 tsconfig의 "types"에 "vitest/globals"를 추가한다
    globals: true,

    // jsdom 환경 (브라우저 시뮬레이션)
    environment: 'jsdom',

    // 테스트 설정 파일
    setupFiles: './tests/setup.ts',

    // 커버리지 설정
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      // 지정하지 않으면 테스트가 불러온 파일만 리포트에 나온다
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'node_modules/',
        'tests/',
        '**/*.config.ts',
        '**/*.d.ts',
      ],
    },

    // include/exclude 패턴
    include: ['**/*.{test,spec}.{ts,tsx}'],
    exclude: ['node_modules', 'dist', '.idea', '.git', '.cache'],
  },
});
