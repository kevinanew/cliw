import { test, expect } from '@playwright/test';

// 只按首选语言（navigator.languages 第一项）决定首访语言；书写系统标记优先于地区代码。
const languageCases = [
    // 带简体标记 Hans，无论地区都显示简中。
    { languages: ['zh-Hans'], expected: 'zh' },
    { languages: ['zh-Hans-CN'], expected: 'zh' },
    { languages: ['zh-Hans-SG'], expected: 'zh' },
    { languages: ['zh-Hans-HK'], expected: 'zh' },
    { languages: ['zh-Hans-TW'], expected: 'zh' },
    { languages: ['zh-Hans-MO'], expected: 'zh' },
    // 带繁体标记 Hant，无论地区都显示繁中。
    { languages: ['zh-Hant'], expected: 'zh-TW' },
    { languages: ['zh-Hant-CN'], expected: 'zh-TW' },
    { languages: ['zh-Hant-HK'], expected: 'zh-TW' },
    { languages: ['zh-Hant-TW'], expected: 'zh-TW' },
    { languages: ['zh-Hant-MO'], expected: 'zh-TW' },
    // 没有书写系统标记时按地区推断。
    { languages: ['zh-CN'], expected: 'zh' },
    { languages: ['zh-HK'], expected: 'zh-TW' },
    { languages: ['zh-TW'], expected: 'zh-TW' },
    { languages: ['zh-MO'], expected: 'zh-TW' },
    // 多个首选语言时以第一项为准。
    { languages: ['zh-Hans-HK', 'zh-TW'], expected: 'zh' },
    { languages: ['zh-Hans-TW', 'en-US'], expected: 'zh' },
    { languages: ['zh-Hant-CN', 'zh-CN'], expected: 'zh-TW' },
    { languages: ['en-US', 'zh-Hans-TW'], expected: 'en' },
];

for (const { languages, expected } of languageCases) {
    test(`HOME-012: 首选语言 ${languages.join(', ')} 首访显示 ${expected}`, async ({ page }) => {
        test.skip(!process.env.REPRO_BUGS, '复现用例：设置 REPRO_BUGS=1 单独运行');

        await test.step('设置浏览器首选语言后，不带语言参数和 Cookie 打开首页', async () => {
            // Playwright 的 locale 只能设置一种语言，这里直接替换完整的语言列表。
            await page.addInitScript((preferred) => {
                Object.defineProperty(navigator, 'languages', { get: () => preferred });
            }, languages);
            await page.goto('/', { waitUntil: 'domcontentloaded' });
            await expect(page.getByTestId('home-title')).toBeVisible();
        });

        await test.step('核对页面语言', async () => {
            await expect(page.locator('html')).toHaveAttribute('lang', expected);
        });
    });
}
