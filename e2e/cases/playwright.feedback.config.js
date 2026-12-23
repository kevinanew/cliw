const { defineConfig } = require('@playwright/test');
const functionalConfig = require('./playwright.config');

// 反馈流程只运行尚待修复的独立复现用例。
module.exports = defineConfig({
    ...functionalConfig,
    testMatch: '**/feedback.spec.ts',
});
