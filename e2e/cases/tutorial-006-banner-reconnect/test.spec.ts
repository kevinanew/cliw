const { expect, test } = require('@playwright/test');

test.beforeEach(({}, testInfo) => {
    // 缺陷尚未修复：仅在显式复现时运行，避免默认 CI 失败。
    test.skip(!process.env.REPRO_BUGS, '复现 ac-gp/laiwan_io_web#2180 时设置 REPRO_BUGS=1');
    test.skip(testInfo.project.name !== 'desktop', '顶部横幅只在桌面宽度显示');
});

for (const [from, to] of [['zh', 'en'], ['en', 'zh-TW'], ['zh-TW', 'zh']]) {
    test(`TUTORIAL-006 断网时 ${from} 切换到 ${to}，联网后顶部横幅恢复`, async ({ page, context }) => {
        // 横幅目前没有 data-testid，它是正文区域唯一的直接子图片。
        const banner = page.locator('main > img');
        const bannerWidth = () => banner.evaluate((image) => (image.complete ? image.naturalWidth : -1));

        await page.goto(`/h5-tutorial/laiwan-life?lang=${from}`);
        await page.waitForLoadState('networkidle');
        await expect.poll(bannerWidth).toBeGreaterThan(0);
        const originalSource = await banner.getAttribute('src');

        await test.step('断网后切换语言，新横幅加载失败', async () => {
            await context.setOffline(true);
            await page.getByTestId(`language-option-${to}`).click();
            await expect(banner).not.toHaveAttribute('src', originalSource);
            await expect.poll(bannerWidth).toBe(0);
        });

        await test.step('恢复网络后横幅自动重新加载', async () => {
            await context.setOffline(false);
            await expect.poll(bannerWidth).toBeGreaterThan(0);
        });
    });
}
