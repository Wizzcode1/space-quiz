import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4201';

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  projects: [
    {
      name: 'mobile-chromium',
      use: {
        ...devices['Pixel 7'],
        baseURL,
        reducedMotion: 'reduce',
        // Keep real WebGL available on headless runners without a GPU.
        launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
        trace: 'retain-on-failure',
      },
    },
  ],
  webServer: {
    command: 'pnpm start --host 127.0.0.1 --port 4201',
    url: baseURL,
  },
});
