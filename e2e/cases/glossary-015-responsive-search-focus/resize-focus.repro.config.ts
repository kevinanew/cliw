import { defineConfig } from '@playwright/test';
import functionalConfig from '../playwright.config.js';

export default defineConfig({
    ...functionalConfig,
    testDir: '.',
    testMatch: 'resize-focus.repro.ts',
    projects: functionalConfig.projects.filter((project) => project.name === 'desktop'),
});
