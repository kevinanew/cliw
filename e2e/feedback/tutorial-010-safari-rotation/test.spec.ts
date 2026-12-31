import { expect, test, type Page } from '@playwright/test';

async function safariHeadingPosition(page: Page) {
    return page.locator('#h5-safari').evaluate((heading) => {
        const { top, bottom } = heading.getBoundingClientRect();
        const navigation = document.querySelector('[data-testid="navbar"]')!;
        const navigationBottom = navigation.getBoundingClientRect().bottom;
        const anchorOffset = Number.parseFloat(getComputedStyle(heading).scrollMarginTop);
        return {
            top,
            bottom,
            navigationBottom,
            anchorOffset,
            visible: top >= navigationBottom && bottom <= window.innerHeight,
            aligned: Math.abs(top - anchorOffset) <= 1,
        };
    });
}

for (const tutorial of ['laiwan-life', 'laiwanpai-com']) {
    for (const language of ['en', 'zh', 'zh-TW']) {
        test(`${tutorial} ${language} 点击 Safari 小节后转横屏`, async ({ page }) => {
            await page.setViewportSize({ width: 390, height: 844 });
            await page.goto(`/h5-tutorial/${tutorial}?lang=${language}`);
            await page.locator('a[href="#h5-safari"]').tap();
            await expect(page).toHaveURL(/#h5-safari$/);
            await page.evaluate(() => document.fonts.ready.then(() => undefined));
            await expect.poll(() => safariHeadingPosition(page), { message: '竖屏应定位到 Safari 小节' })
                .toMatchObject({ visible: true, aligned: true });

            await page.setViewportSize({ width: 844, height: 390 });
            // 与 Android 转屏用例相同，跳过转屏后的临时布局再读坐标。
            await page.evaluate(() => new Promise<void>((resolve) => {
                requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
            }));
            await expect(page).toHaveURL(/#h5-safari$/);
            const build = await page.locator('meta[name="build-version"]').getAttribute('content');
            console.log('教程实际构建和横屏标题位置', build, await safariHeadingPosition(page));
            await expect.poll(() => safariHeadingPosition(page), {
                message: '横屏 Safari 标题应完整显示在固定页头下方并对齐锚点',
                timeout: 8200,
            }).toMatchObject({ visible: true, aligned: true });
        });
    }
}
