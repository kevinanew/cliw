import { expect, test, type Page } from '@playwright/test';

test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', '转屏用例仅在触屏移动项目运行');
});

async function safariHeadingPosition(page: Page) {
    const [position, navigationBottom] = await Promise.all([
        page.getByTestId('h5-tutorial-safari-title').evaluate((heading) => {
            const { top, bottom } = heading.getBoundingClientRect();
            const anchorOffset = Number.parseFloat(getComputedStyle(heading).scrollMarginTop);
            return { top, bottom, anchorOffset, viewportHeight: window.innerHeight };
        }),
        page.getByTestId('navbar').evaluate((navigation) => navigation.getBoundingClientRect().bottom),
    ]);
    const { top, bottom, anchorOffset, viewportHeight } = position;
    return {
        top,
        bottom,
        navigationBottom,
        anchorOffset,
        visible: top >= navigationBottom && bottom <= viewportHeight,
        aligned: Math.abs(top - anchorOffset) <= 1,
    };
}

for (const tutorial of ['laiwan-life', 'laiwanpai-com']) {
    for (const language of ['en', 'zh', 'zh-TW']) {
        test(`TUTORIAL-010 ${tutorial} ${language} 点击 Safari 小节后转横屏`, async ({ page }) => {
            await test.step('在竖屏点按 Safari 入口并核对小节位置', async () => {
                await page.setViewportSize({ width: 390, height: 844 });
                await page.goto(`/h5-tutorial/${tutorial}?lang=${language}`);
                const anchor = page.getByTestId('h5-tutorial-safari-link');
                const heading = page.getByTestId('h5-tutorial-safari-title');
                await expect(anchor).toHaveCount(1);
                await expect(heading).toHaveCount(1);
                await expect(page.getByTestId('navbar')).toHaveCount(1);
                await expect(anchor).toHaveAttribute('href', '#h5-safari');
                await expect(heading).toHaveAttribute('id', 'h5-safari');
                await anchor.tap();
                await expect(page).toHaveURL(/#h5-safari$/);
                await page.evaluate(() => document.fonts.ready.then(() => undefined));
                await expect.poll(() => safariHeadingPosition(page), { message: '竖屏应定位到 Safari 小节' })
                    .toMatchObject({ visible: true, aligned: true });
            });

            await test.step('切换横屏并核对当前小节位置', async () => {
                await page.setViewportSize({ width: 844, height: 390 });
                // 与 Android 转屏用例相同，跳过转屏后的临时布局再读坐标。
                await page.evaluate(() => new Promise<void>((resolve) => {
                    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
                }));
                await expect(page).toHaveURL(/#h5-safari$/);
                const build = await page.locator('meta[name="build-version"]').getAttribute('content');
                console.log('TUTORIAL-010 实际构建和横屏标题位置', build, await safariHeadingPosition(page));
                await expect.poll(() => safariHeadingPosition(page), {
                    message: '横屏 Safari 标题应完整显示在固定页头下方并对齐锚点',
                    timeout: 8200,
                }).toMatchObject({ visible: true, aligned: true });
            });
        });
    }
}
