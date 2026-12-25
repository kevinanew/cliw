import { test, expect, type Locator, type Page } from '@playwright/test';

// WCAG 2.1 SC 1.4.3：正文文字与背景的对比度至少为 4.5:1。
const MIN_CONTRAST = 4.5;

/** 隐藏文字后截取文字所在区域，返回文字颜色与实际渲染背景之间的最低对比度。 */
async function lowestContrast(page: Page, message: Locator): Promise<number> {
    await message.scrollIntoViewIfNeeded();
    const { textColor, clip } = await message.evaluate((element: HTMLElement) => {
        const color = getComputedStyle(element).color;
        const range = document.createRange();
        range.selectNodeContents(element);
        const rect = range.getBoundingClientRect();
        element.style.color = 'transparent';
        return { textColor: color, clip: { x: rect.x, y: rect.y, width: rect.width, height: rect.height } };
    });
    const background = await page.screenshot({ clip, animations: 'disabled' });
    await message.evaluate((element: HTMLElement) => element.style.removeProperty('color'));

    return page.evaluate(
        async ({ png, color }) => {
            const bytes = Uint8Array.from(atob(png), (char) => char.charCodeAt(0));
            const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
            const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
            const drawing = canvas.getContext('2d')!;
            drawing.drawImage(bitmap, 0, 0);
            const pixels = drawing.getImageData(0, 0, bitmap.width, bitmap.height).data;

            /** WCAG 定义的相对亮度。 */
            const luminance = (red: number, green: number, blue: number) => {
                const [r, g, b] = [red, green, blue].map((value) => {
                    const channel = value / 255;
                    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
                });
                return 0.2126 * r + 0.7152 * g + 0.0722 * b;
            };
            const [red, green, blue] = color.match(/[\d.]+/g)!.map(Number);
            const text = luminance(red, green, blue);
            let lowest = 21;
            for (let i = 0; i < pixels.length; i += 4) {
                const behind = luminance(pixels[i], pixels[i + 1], pixels[i + 2]);
                lowest = Math.min(lowest, (Math.max(text, behind) + 0.05) / (Math.min(text, behind) + 0.05));
            }
            return lowest;
        },
        { png: background.toString('base64'), color: textColor },
    );
}

for (const language of ['zh', 'zh-TW', 'en']) {
    // 缺陷尚未修复：仅在显式复现时运行，避免默认 CI 失败。
    test.describe(`HOME-013 ${language}`, () => {
        test.skip(!process.env.REPRO_BUGS, '复现 ac-gp/laiwan_io_web#2179 时设置 REPRO_BUGS=1');

        test('整页加载失败提示在浅色背景上清晰可读', async ({ page, context }, testInfo) => {
            await page.goto(`/tutorial?lang=${language}`);
            await page.waitForLoadState('networkidle');
            await context.setOffline(true);
            if (testInfo.project.name === 'mobile') {
                await page.getByTestId('mobile-nav-menu-button').click();
                await page.getByTestId('mobile-nav-link-learning').click();
            } else {
                await page.getByTestId('tutorial-nav-link-navbar_learning').click();
            }
            const message = page.getByTestId('route-load-error-message');
            await expect(message).toBeVisible();

            expect(await lowestContrast(page, message)).toBeGreaterThanOrEqual(MIN_CONTRAST);
        });

        test('首页 iOS 下载弹窗加载失败提示在深色背景上清晰可读', async ({ page, context }) => {
            await page.goto(`/?lang=${language}`);
            await page.waitForLoadState('networkidle');
            await context.setOffline(true);
            await page.getByTestId('ios-download-trigger').click();
            const message = page.getByTestId('route-load-error-message');
            await expect(message).toBeVisible();

            expect(await lowestContrast(page, message)).toBeGreaterThanOrEqual(MIN_CONTRAST);
        });
    });
}
