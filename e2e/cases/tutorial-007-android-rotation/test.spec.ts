import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ mode: 'parallel' });

test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', '转屏用例仅在触屏移动项目运行');
});

async function androidPosition(page: Page) {
    return page.locator('#h5-android').evaluate((title) => {
        const { top, bottom } = title.getBoundingClientRect();
        const navigationBottom = document.querySelector('[data-testid="navbar"]')!.getBoundingClientRect().bottom;
        const offset = Number.parseFloat(getComputedStyle(title).scrollMarginTop);
        return {
            top, bottom, navigationBottom, offset,
            visible: top >= navigationBottom && bottom <= window.innerHeight,
            aligned: Math.abs(top - offset) <= 1,
        };
    });
}

for (const motion of ['reduce', 'no-preference'] as const) {
    for (const slug of ['laiwan-life', 'laiwanpai-com']) {
        for (const language of ['zh', 'zh-TW', 'en']) {
            for (const entry of ['直达', '点击']) {
                test(`TUTORIAL-007 ${motion} ${slug} ${language} ${entry} Android 锚点后转横屏`, async ({ page }) => {
                    await page.emulateMedia({ reducedMotion: motion });
                    await page.setViewportSize({ width: 390, height: 844 });
                    const path = `/h5-tutorial/${slug}?lang=${language}`;
                    await page.goto(entry === '直达' ? path + '#h5-android' : path);
                    expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches))
                        .toBe(motion === 'reduce');
                    if (entry === '点击') await page.locator('a[href="#h5-android"]').click();
                    await expect(page).toHaveURL(/#h5-android$/);
                    await expect(page.locator('#h5-android')).toBeVisible();
                    await page.evaluate(() => document.fonts.ready.then(() => undefined));
                    await expect.poll(() => androidPosition(page), { message: '竖屏定位到 Android 小节' })
                        .toMatchObject({ visible: true, aligned: true });

                    await page.setViewportSize({ width: 844, height: 390 });
                    // 转屏时浏览器会先短暂对齐旧布局，等后续排版完成再读取坐标。
                    await page.evaluate(() => new Promise<void>((resolve) => {
                        requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
                    }));
                    await expect(page).toHaveURL(/#h5-android$/);
                    const build = await page.locator('meta[name="build-version"]').getAttribute('content');
                    console.log('TUTORIAL-007 实际构建与横屏标题位置', build, await androidPosition(page));
                    await expect.poll(() => androidPosition(page), { message: '横屏标题完整可见并按锚点偏移对齐', timeout: 8200 })
                        .toMatchObject({ visible: true, aligned: true });
                });
            }
        }
    }
}
