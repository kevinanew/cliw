const { expect, test } = require('@playwright/test');

// 缺陷修复部署前本用例预期失败，默认 CI 跳过；设置 REPRO_BUGS=1 单独运行。
test.skip(process.env.REPRO_BUGS !== '1', '缺陷复现用例：设置 REPRO_BUGS=1 后单独运行');
test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', '视口在用例内固定，只需运行一个 project');
});

const fontSize = (locator) => locator.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));

for (const language of ['zh', 'zh-TW', 'en']) {
    for (const width of [770, 800]) {
        test(`TUTORIAL-004 ${language} ${width}px iOS 教程顶栏字号与学习页一致`, async ({ page }) => {
            await page.setViewportSize({ width, height: 800 });
            const option = page.getByTestId(`language-option-${language}`);

            await page.goto(`/learning?lang=${language}`);
            const learningNav = await fontSize(page.getByTestId('navbar-link-navbar_learning'));
            const learningOption = await fontSize(option);

            await page.goto(`/tutorial?lang=${language}`);
            const tutorialNav = await fontSize(page.getByTestId('tutorial-nav-link-navbar_learning'));
            const tutorialOption = await fontSize(option);

            expect.soft(tutorialNav, '教程页主导航字号').toBeGreaterThanOrEqual(learningNav);
            expect.soft(tutorialOption, '教程页语言选项字号').toBeGreaterThanOrEqual(learningOption);
        });
    }
}
