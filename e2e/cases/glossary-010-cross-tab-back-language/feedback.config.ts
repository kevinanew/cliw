import { defineConfig } from '@playwright/test';
import defaultConfig from '../playwright.config.js';

// 独立运行待修复的用例，保留默认 CI 的测试范围。
export default defineConfig(defaultConfig, {
    testDir: '.',
    testMatch: 'feedback.spec.ts',
});
