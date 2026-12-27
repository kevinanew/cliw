import { defineConfig } from '@playwright/test';
import functionalConfig from '../playwright.config.js';

export default defineConfig({
    ...functionalConfig,
    testDir: '.',
    testMatch: 'search-from-top.repro.ts',
    projects: functionalConfig.projects.filter((project) => project.name === 'desktop'),
    outputDir: '../../reports/glossary-016-repro',
    reporter: 'list',
});
