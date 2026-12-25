import { test, expect, type Page } from '@playwright/test';

/** 读取首页标题、两个下载按钮与版本信息在文档中的位置和尺寸，以及页面总高。 */
async function homeLayout(page: Page) {
    return page.evaluate(() => {
        const box = (element: Element) => {
            const rect = element.getBoundingClientRect();
            return [rect.x, rect.y + window.scrollY, rect.width, rect.height].map(Math.round);
        };
        const iosButton = document.querySelector('[data-testid="ios-download-trigger"]')!;
        const version = document.querySelector('[data-testid="home-version-text"]')!;
        // 安卓按钮没有专用定位标识，取版本信息前一排下载按钮中的第二个。
        const androidButton = version.previousElementSibling!.children[1];
        return {
            title: box(document.querySelector('[data-testid="home-title"]')!),
            iosButton: box(iosButton),
            androidButton: box(androidButton),
            version: box(version),
            pageHeight: document.documentElement.scrollHeight,
        };
    });
}

for (const language of ['zh', 'zh-TW', 'en']) {
    // 缺陷尚未修复：仅在显式复现时运行，避免默认 CI 失败。
    test.describe(`HOME-014 ${language}`, () => {
        test.skip(!process.env.REPRO_BUGS, '复现 ac-gp/laiwan_io_web#2181 时设置 REPRO_BUGS=1');

        test('iOS 下载弹窗加载失败不改变首页布局，并可就地重试', async ({ page, context }) => {
            await page.goto(`/?lang=${language}`);
            await page.waitForLoadState('networkidle');
            await expect(page.getByTestId('home-version-text')).toContainText(/\d/);
            const before = await homeLayout(page);

            await context.setOffline(true);
            const trigger = page.getByTestId('ios-download-trigger');
            await trigger.click();
            const error = page.getByTestId('route-load-error');
            await expect(error).toBeVisible();
            await expect(trigger).toHaveAttribute('aria-busy', 'false');

            // 移开指针，避免按钮悬停放大影响尺寸比较。
            await page.mouse.move(0, 0);
            await expect.poll(() => homeLayout(page)).toEqual(before);

            // 失败提示紧邻按钮下方，且不超出页面左右边缘。
            const button = (await trigger.boundingBox())!;
            const panel = (await error.boundingBox())!;
            expect(panel.y - (button.y + button.height)).toBeGreaterThanOrEqual(0);
            expect(panel.y - (button.y + button.height)).toBeLessThanOrEqual(24);
            expect(panel.x).toBeGreaterThanOrEqual(0);
            expect(panel.x + panel.width).toBeLessThanOrEqual(page.viewportSize()!.width);

            await context.setOffline(false);
            // 普通点击会校验重试按钮未被其他内容遮挡。
            await page.getByTestId('route-load-retry').click();
            await expect(page.getByTestId('ios-download-modal')).toBeVisible();
            await expect(error).toHaveCount(0);
        });
    });
}
