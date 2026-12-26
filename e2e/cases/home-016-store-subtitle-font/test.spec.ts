import { expect, test, type Locator } from '@playwright/test';

const languages = [
    { language: 'en', iosSubtitle: '(Supports iOS)', androidSubtitle: '(Supports Android)' },
    { language: 'zh', iosSubtitle: '(支持 iOS)', androidSubtitle: '(支持安卓)' },
    { language: 'zh-TW', iosSubtitle: '(支援 iOS)', androidSubtitle: '(支援安卓)' },
];

/** 读取已经定位的副标题字号，单位是 CSS 像素。 */
async function measureFontSize(subtitle: Locator) {
    return subtitle.evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
}

/** 在已经定位的 iOS 按钮内测量当前语言的副标题文字。 */
async function measureIosSubtitleFont(button: Locator, expectedSubtitle: string) {
    return button.evaluate((element, expectedText) => {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        const matches: Element[] = [];

        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            if (node.textContent === expectedText && node.parentElement) matches.push(node.parentElement);
        }
        if (matches.length !== 1) throw new Error(`iOS 下载按钮应包含唯一副标题「${expectedText}」`);

        return Number.parseFloat(getComputedStyle(matches[0]).fontSize);
    }, expectedSubtitle);
}

for (const { language, iosSubtitle, androidSubtitle } of languages) {
    test(`HOME-016 ${language}: 手机首页下载按钮与网页版按钮的副标题字号一致`, async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'mobile', '此案例覆盖手机断点');

        const homeTitle = page.getByTestId('home-title');
        const iosButton = page.getByTestId('ios-download-trigger');
        const android = page.getByTestId('download-button-icon-subtitle');
        const web = page.getByTestId('h5-play-link-laiwan-life').getByTestId('h5-button-subtitle');

        await test.step('打开指定语言的首页并确认三个副标题', async () => {
            await page.setViewportSize({ width: 390, height: 844 });
            await page.goto(`/?lang=${language}`, { waitUntil: 'domcontentloaded' });
            for (const target of [homeTitle, iosButton, android, web]) {
                await expect(target).toHaveCount(1);
                await expect(target).toBeVisible();
            }
            await expect(iosButton).toContainText(iosSubtitle);
            await expect(android).toHaveText(androidSubtitle);
        });

        for (const width of [390, 800]) {
            await test.step(`${width} px：比较三个按钮的实际副标题字号`, async () => {
                await page.setViewportSize({ width, height: 844 });
                const [iosSize, androidSize, webSize] = await Promise.all([
                    measureIosSubtitleFont(iosButton, iosSubtitle),
                    measureFontSize(android),
                    measureFontSize(web),
                ]);

                expect.soft(webSize, '网页版按钮副标题基准字号').toBe(10);
                expect.soft(iosSize, 'iOS 下载按钮副标题应与网页版按钮一致').toBe(webSize);
                expect.soft(androidSize, '安卓下载按钮副标题应与网页版按钮一致').toBe(webSize);
            });
        }
    });
}
