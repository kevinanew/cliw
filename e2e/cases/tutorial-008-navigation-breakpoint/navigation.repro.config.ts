import { defineConfig } from '@playwright/test';
import functionalConfig from '../playwright.config.js';

export default defineConfig({
    ...functionalConfig,
    testDir: '.',
    testMatch: 'navigation.repro.ts',
    projects: functionalConfig.projects.filter((project) => project.name === 'desktop'),
    outputDir: '../../reports/tutorial-008-repro',
    reporter: 'list',
    fullyParallel: true,
});
