const { expect, test } = require('@playwright/test');

// 缺陷修复部署前本用例预期失败，默认 CI 跳过；设置 REPRO_BUGS=1 单独运行。
test.skip(process.env.REPRO_BUGS !== '1', '缺陷复现用例：设置 REPRO_BUGS=1 后单独运行');
test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', '视口在用例内固定，只需运行一个 project');
});

// 页内锚点链接与小节标题目前没有 data-testid，这里使用页面公开的锚点地址和标题 id。
const headingPosition = (page) => page.evaluate(() => {
    const heading = document.getElementById('h5-android').getBoundingClientRect();
    const header = document.querySelector('[data-testid="navbar"]').getBoundingClientRect();
    return { belowHeader: Math.round(heading.top - header.bottom), insideViewport: heading.bottom <= window.innerHeight };
});

for (const [from, to] of [['en', 'zh'], ['zh', 'en'], ['zh-TW', 'en']]) {
    test(`TUTORIAL-005 ${from} 切换到 ${to} 后仍定位到 Android 小节`, async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 300 });
        await page.goto(`/h5-tutorial/laiwan-life?lang=${from}`);

        await test.step('点击页内 Android 锚点', async () => {
            await page.locator('a[href="#h5-android"]').click();
            await expect(page).toHaveURL(/#h5-android$/);
            await expect.poll(async () => (await headingPosition(page)).insideViewport).toBe(true);
        });

        await test.step('切换语言后锚点和小节位置保持正确', async () => {
            await page.getByTestId(`language-option-${to}`).click();
            await expect(page.locator('html')).toHaveAttribute('lang', new RegExp(`^${to === 'zh' ? 'zh(-CN|-Hans)?$' : to}`));
            await page.waitForLoadState('networkidle');
            // 等待语言切换引起的图片加载和滚动结束，再读取最终位置。
            await page.waitForTimeout(2000);
            await expect(page).toHaveURL(/#h5-android$/);
            const position = await headingPosition(page);
            expect.soft(position.belowHeader, '标题顶部相对固定页头底部').toBeGreaterThanOrEqual(0);
            expect.soft(position.insideViewport, '标题在视口内').toBe(true);
        });
    });
}
