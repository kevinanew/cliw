const path = require('node:path');
const { defineConfig } = require('@playwright/test');
const functionalConfig = require('../../cases/playwright.config');

const reports = path.resolve(__dirname, '../../reports', process.env.E2E_RUN_ID || 'tutorial-009-feedback');

module.exports = defineConfig({
    ...functionalConfig,
    testDir: '.',
    outputDir: path.join(reports, 'results'),
    reporter: [
        ['list'],
        ['json', { outputFile: path.join(reports, 'results.json') }],
    ],
    projects: functionalConfig.projects.filter((project) => project.name === 'desktop'),
});
