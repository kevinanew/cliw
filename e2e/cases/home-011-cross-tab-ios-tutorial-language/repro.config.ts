import { defineConfig, devices } from '@playwright/test';
import { requireStagingUrl } from '../../staging-url';

export default defineConfig({
    testDir: '.',
    testMatch: 'repro.spec.ts',
    timeout: 45_000,
    expect: { timeout: 3000 },
    use: { ...devices['Desktop Chrome'], viewport: { width: 960, height: 720 }, baseURL: requireStagingUrl() },
});
