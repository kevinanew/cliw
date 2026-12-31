import { defineConfig } from '@playwright/test';
import functionalConfig from '../../cases/playwright.config.js';

export default defineConfig({
    ...functionalConfig,
    testDir: '.',
    outputDir: '../../reports/tutorial-010-feedback/results',
    reporter: 'list',
    projects: functionalConfig.projects.filter((project: { name: string }) => project.name === 'mobile'),
});
