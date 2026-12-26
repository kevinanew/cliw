import { expect, test, type Locator } from '@playwright/test';

const { requireStagingUrl } = require('../staging-url');

test.use({
    baseURL: requireStagingUrl(),
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
});

const languages = [
    { language: 'en', iosSubtitle: '(Supports iOS)', androidSubtitle: '(Supports Android)' },
    { language: 'zh', iosSubtitle: '(支持 iOS)', androidSubtitle: '(支持安卓)' },
    { language: 'zh-TW', iosSubtitle: '(支援 iOS)', androidSubtitle: '(支援安卓)' },
];

/** 读取已渲染文字的实际字号，单位为 CSS 像素。 */
async function measureFontSize(locator: Locator): Promise<number> {
    await expect(locator).toBeVisible();
    return locator.evaluate(
        /** 从浏览器计算样式取得字号。 */ (element) => Number.parseFloat(getComputedStyle(element).fontSize),
    );
}

for (const { language, iosSubtitle, androidSubtitle } of languages) {
    test(`${language} 首页下载按钮与网页版按钮的副标题字号一致`, async ({ page }) => {
        await page.goto(`/?lang=${language}`, { waitUntil: 'domcontentloaded' });

        const ios = page.getByTestId('ios-download-trigger').getByText(iosSubtitle, { exact: true });
        const android = page.getByTestId('download-button-icon-link').getByText(androidSubtitle, { exact: true });
        const web = page.getByTestId('h5-play-link-laiwan-life').getByTestId('h5-button-subtitle');
        await expect(page.getByTestId('home-title')).toBeVisible();

        const build = await page.locator('meta[name="build-version"]').getAttribute('content');
        for (const width of [390, 800]) {
            await page.setViewportSize({ width, height: 844 });
            const [iosSize, androidSize, webSize] = await Promise.all(
                [measureFontSize(ios), measureFontSize(android), measureFontSize(web)],
            );

            console.log({ language, width, build, iosSize, androidSize, webSize });
            expect.soft(webSize, `${width}px 网页版按钮副标题基准字号`).toBe(10);
            expect.soft(iosSize, `${width}px iOS 下载按钮副标题应与网页版按钮一致`).toBe(webSize);
            expect.soft(androidSize, `${width}px 安卓下载按钮副标题应与网页版按钮一致`).toBe(webSize);
        }
    });
}
