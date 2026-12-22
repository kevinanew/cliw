const { defineConfig } = require('@playwright/test');
const functionalConfig = require('../playwright.config');

// 原版缺陷回归暂独立运行，修复部署验证后再纳入功能测试。
module.exports = defineConfig({
    ...functionalConfig,
    testDir: '.',
    testMatch: 'repro.spec.ts',
    projects: functionalConfig.projects.filter((project) => project.name === 'desktop'),
});
