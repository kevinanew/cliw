import { defineConfig } from '@playwright/test';
import base from '../playwright.config.js';

export default defineConfig({
    ...base,
    testDir: '.',
    testMatch: 'android.repro.ts',
    projects: base.projects.filter((project) => project.name === 'mobile'),
});
