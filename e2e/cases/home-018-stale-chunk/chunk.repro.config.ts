import { defineConfig } from '@playwright/test';
import base from '../playwright.config.js';

export default defineConfig({
    ...base,
    testDir: '.',
    testMatch: 'chunk.repro.ts',
    projects: base.projects.filter((project) => project.name === 'desktop'),
});
