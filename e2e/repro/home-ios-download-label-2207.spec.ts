import { expect, test } from '@playwright/test';

const { requireStagingUrl } = require('../staging-url');

test.use({
    baseURL: requireStagingUrl(),
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
});

const languages = [
    { language: 'zh', title: 'App Store 下载', unbrokenWord: '下载' },
    { language: 'zh-TW', title: 'App Store 下載', unbrokenWord: '下載' },
    { language: 'en', title: 'App Store download', unbrokenWord: 'download' },
];

for (const width of [320, 360]) {
    for (const { language, title, unbrokenWord } of languages) {
        test(`${language} 首页在 ${width}px 宽度下的 App Store 按钮标题排版`, async ({ page }) => {
            await page.setViewportSize({ width, height: 700 });
            await page.goto(`/?lang=${language}`, { waitUntil: 'domcontentloaded' });

            const trigger = page.getByTestId('ios-download-trigger');
            const label = trigger.getByText(title, { exact: true });
            await expect(label).toBeVisible();
            await expect(trigger.locator('img')).toBeVisible();
            await page.evaluate(() => document.fonts.ready.then(() => undefined));

            const layout = await label.evaluate((element, word) => {
                const icon = element.closest('button')?.querySelector('img');
                if (!icon) throw new Error('找不到 App Store 下载按钮的图标');
                const iconRect = icon.getBoundingClientRect();

                // 测量实际文字区域，允许标题容器里的整词使用单独的元素。
                const text = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
                const range = document.createRange();
                const characterRects: DOMRect[] = [];
                for (let node = text.nextNode(); node; node = text.nextNode()) {
                    for (let index = 0; index < (node.textContent?.length ?? 0); index += 1) {
                        range.setStart(node, index);
                        range.setEnd(node, index + 1);
                        characterRects.push(range.getBoundingClientRect());
                    }
                }

                const wordStart = (element.textContent ?? '').indexOf(word);
                if (wordStart < 0) throw new Error(`找不到标题中的 ${word}`);
                const wordRects = characterRects.slice(wordStart, wordStart + word.length);
                const wordTop = wordRects.map((rect) => rect.top);
                const wordLineSpread = Math.max(...wordTop) - Math.min(...wordTop);
                const overlappingLines = characterRects.filter(
                    (rect) => rect.bottom > iconRect.top && rect.top < iconRect.bottom && rect.width > 0,
                );
                // 鼠标未悬停，文字与图标垂直范围相交时，比较它们的水平间距。
                const iconGap = overlappingLines.length > 0
                    ? Math.min(...overlappingLines.map((rect) => rect.left - iconRect.right))
                    : null;

                return { wordLineSpread, iconGap };
            }, unbrokenWord);

            const build = await page.locator('meta[name="build-version"]').getAttribute('content');
            console.log({ language, width, build, ...layout });
            expect.soft(layout.wordLineSpread, `「${unbrokenWord}」应保留在同一行`).toBeLessThan(1);
            if (layout.iconGap !== null) {
                expect.soft(layout.iconGap, '标题与 App Store 图标不得重叠').toBeGreaterThanOrEqual(0);
            }
        });
    }
}
