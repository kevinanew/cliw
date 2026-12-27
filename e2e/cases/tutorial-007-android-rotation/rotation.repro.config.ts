import { defineConfig } from '@playwright/test';
import functionalConfig from '../playwright.config.js';

export default defineConfig({
    ...functionalConfig,
    testDir: '.',
    testMatch: 'rotation.repro.ts',
    projects: functionalConfig.projects.filter((project) => project.name === 'mobile'),
    reporter: 'list',
});
