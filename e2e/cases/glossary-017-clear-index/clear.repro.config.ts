import { defineConfig } from '@playwright/test';
import functionalConfig from '../playwright.config.js';

export default defineConfig({
    ...functionalConfig,
    testDir: '.',
    testMatch: 'clear.repro.ts',
    projects: functionalConfig.projects.map((project) => ({
        ...project,
        grep: project.name === 'mobile' ? /移动端/ : /桌面/,
    })),
    reporter: 'list',
});
