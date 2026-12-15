import { defineConfig, devices } from '@playwright/test';
import { requireStagingUrl } from '../../staging-url';

export default defineConfig({
    testMatch: 'repro.spec.ts',
    outputDir: '../../reports/h5-tutorial-001-step-typography',
    use: {
        ...devices['Desktop Chrome'],
        baseURL: requireStagingUrl(),
        screenshot: 'only-on-failure',
    },
});
