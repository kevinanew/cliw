import { defineConfig } from '@playwright/test';
import defaultConfig from '../playwright.config.js';

// 独立运行待修复的回归案例，复用正式功能测试的浏览器项目。
export default defineConfig(defaultConfig, {
    testDir: '.',
    testMatch: 'feedback.spec.ts',
});
