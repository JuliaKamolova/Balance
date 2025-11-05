import { defineConfig } from 'vitest/config';
import path from 'path';
export default defineConfig({
  test: { environment: 'node', globals: true, setupFiles: ['./vitest.setup.ts'] },
  resolve: { alias: {
    '@app': path.resolve(__dirname, 'src/app'),
    '@shared': path.resolve(__dirname, 'src/shared'),
    '@entities': path.resolve(__dirname, 'src/entities'),
    '@features': path.resolve(__dirname, 'src/features'),
    '@widgets': path.resolve(__dirname, 'src/widgets'),
    '@pages': path.resolve(__dirname, 'src/pages'),
    '@processes': path.resolve(__dirname, 'src/processes'),
  } },
});
