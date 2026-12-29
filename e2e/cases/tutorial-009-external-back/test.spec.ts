import { expect, test, type Page } from '@playwright/test';

test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', '视口在用例内固定，只需运行桌面项目');
});

const realApple = process.env.TUTORIAL_009_REAL_APPLE === '1';
const variants = [
    { language: 'zh', appleLanguage: 'zh-cn', viewport: { width: 900, height: 600 } },
    { language: 'zh-TW', appleLanguage: 'zh-tw', viewport: { width: 390, height: 700 } },
    { language: 'en', appleLanguage: 'en-us', viewport: { width: 390, height: 640 } },
] as const;
const readingPositionTolerance = 120;

if (realApple) {
    test.use({ launchOptions: { ignoreDefaultArgs: ['--disable-back-forward-cache'] } });
}

async function currentScroll(page: Page) {
    return page.evaluate(() => Math.round(window.scrollY));
}

for (const { language, appleLanguage, viewport } of variants) {
    test(`TUTORIAL-009 ${language} 从外部支持文档后退回到第 3 节阅读位置`, async ({ page }, testInfo) => {
        const support = `https://support.apple.com/${appleLanguage}/118283`;
        const tutorial = `/tutorial?lang=${language}`;
        // 原构建的支持链接没有 test ID，先用精确的原始网址固定反馈的同一真实入口。
        const regionImage = page.getByTestId('tutorial-step-image-ios-country-region');
        const supportLink = page.locator(`a[href="${support}"]`);
        await page.setViewportSize(viewport);

        if (!realApple) {
            // 只替代外部支持文档响应，网站文档和真实浏览器历史由 Staging 与 Chromium 提供。
            await page.route(support, (route) => route.fulfill({
                status: 200,
                contentType: 'text/html; charset=utf-8',
                headers: { 'Cache-Control': 'no-store' },
                body: '<!doctype html><title>外部支持文档反馈夹具</title><h1>外部支持文档反馈夹具</h1>',
            }));
        }

        let beforeScroll = 0;
        let initialBuild: string | null = null;
        await test.step('打开公开教程并滚动至地区变更说明', async () => {
            const response = await page.goto(tutorial, { waitUntil: 'domcontentloaded' });
            expect(response?.status()).toBe(200);
            await expect(regionImage).toHaveCount(1);
            await expect(supportLink).toHaveCount(1);
            await expect(page.getByTestId('tutorial-step-one')).toBeInViewport();
            initialBuild = await page.locator('meta[name="build-version"]').getAttribute('content');
            expect(initialBuild).toMatch(/^staging - [a-f0-9]{7,} - /);
            if (process.env.TUTORIAL_009_BUILD) {
                expect(initialBuild?.split(' - ')[1]).toBe(process.env.TUTORIAL_009_BUILD);
            }

            await supportLink.scrollIntoViewIfNeeded();
            await expect(supportLink).toBeInViewport();
            beforeScroll = await currentScroll(page);
            expect(beforeScroll).toBeGreaterThan(viewport.height);
        });

        await test.step('同一标签打开外部文档并后退，验证教程文档确实重新加载', async () => {
            const [externalResponse] = await Promise.all([
                page.waitForResponse(response => response.url() === support && response.request().isNavigationRequest()),
                supportLink.click(),
            ]);
            expect(externalResponse.status()).toBe(200);
            await expect(page).toHaveURL(support);

            const replay = await page.goBack({ waitUntil: 'domcontentloaded' });
            expect(replay?.status(), '后退必须命中真实重新请求的教程文档').toBe(200);
            expect(replay?.request().resourceType()).toBe('document');
            await expect(page).toHaveURL((url) => url.pathname + url.search === tutorial);
            await expect(regionImage).toHaveCount(1);
            expect(await page.locator('meta[name="build-version"]').getAttribute('content')).toBe(initialBuild);
            expect(await page.evaluate(() => performance.getEntriesByType('navigation')
                .map((entry) => (entry as PerformanceNavigationTiming).type).at(-1))).toBe('back_forward');
        });

        await test.step('后退后原阅读位置仍在第 3 节', async () => {
            const firstPosition = await currentScroll(page);
            await testInfo.attach('历史返回位置', {
                contentType: 'application/json',
                body: JSON.stringify({ build: initialBuild, language, source: realApple ? 'Apple' : '浏览器外部文档夹具', beforeScroll, firstPosition }),
            });
            await expect.poll(async () => Math.abs(await currentScroll(page) - beforeScroll), {
                message: `原阅读位置为 ${beforeScroll} px，重新进入同一文档后应恢复到此位置附近`,
                timeout: 4000,
            }).toBeLessThanOrEqual(readingPositionTolerance);
            await expect(supportLink).toBeInViewport();
        });
    });
}

test('TUTORIAL-009 对照：在同一站点的新教程记录仍从页首打开', async ({ page }) => {
    await page.setViewportSize(variants[0].viewport);
    await test.step('先打开教程并离开页首', async () => {
        await page.goto('/tutorial?lang=zh', { waitUntil: 'domcontentloaded' });
        const image = page.getByTestId('tutorial-step-image-ios-country-region');
        await expect(image).toHaveCount(1);
        await image.scrollIntoViewIfNeeded();
        expect(await currentScroll(page)).toBeGreaterThan(variants[0].viewport.height);
    });

    await test.step('新导航打开同一教程，不能继承旧历史记录的阅读位置', async () => {
        await page.goto('/tutorial?lang=zh&feedbackControl=new-entry', { waitUntil: 'domcontentloaded' });
        await expect(page.getByTestId('tutorial-step-one')).toBeInViewport();
        await expect.poll(() => currentScroll(page)).toBe(0);
    });
});
