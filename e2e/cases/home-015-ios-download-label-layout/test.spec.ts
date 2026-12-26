import { expect, test, type Locator } from '@playwright/test';

const languages = [
    { language: 'zh', title: 'App Store 下载', unbrokenWord: '下载' },
    { language: 'zh-TW', title: 'App Store 下載', unbrokenWord: '下載' },
    { language: 'en', title: 'App Store download', unbrokenWord: 'download' },
];

/** 在已经定位的下载按钮内测量标题里的文字与装饰图标。 */
async function measureTitleLayout(button: Locator, title: string, word: string) {
    return button.evaluate(async (element, { title, word }) => {
        const icons = element.getElementsByTagName('img');
        if (icons.length !== 1) throw new Error('App Store 下载按钮应包含一个图标');
        const icon = icons[0];
        await icon.decode();
        const iconRect = icon.getBoundingClientRect();

        // 汇总标题各文字节点的字形，保留跨元素的整词断行判据。
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        const nodes: Text[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            nodes.push(node as Text);
        }
        const text = nodes.map((node) => node.data).join('');
        const titleStart = text.indexOf(title);
        const wordStart = title.indexOf(word);
        if (titleStart < 0 || text.indexOf(title, titleStart + title.length) >= 0 || wordStart < 0) {
            throw new Error(`未在 App Store 下载按钮内找到唯一标题「${title}」及词「${word}」`);
        }

        const range = document.createRange();
        const characterRects: DOMRect[] = [];
        let nodeStart = 0;
        for (const node of nodes) {
            const start = Math.max(0, titleStart - nodeStart);
            const end = Math.min(node.length, titleStart + title.length - nodeStart);
            for (let index = start; index < end; index += 1) {
                range.setStart(node, index);
                range.setEnd(node, index + 1);
                characterRects.push(range.getBoundingClientRect());
            }
            nodeStart += node.length;
        }

        const wordRects = characterRects.slice(wordStart, wordStart + word.length);
        if (wordRects.length !== word.length || wordRects.some((rect) => rect.width <= 0 || rect.height <= 0)) {
            throw new Error('App Store 下载标题的目标词应完整显示');
        }
        if (iconRect.width <= 0 || iconRect.height <= 0) throw new Error('App Store 下载图标应可见');
        const wordTops = wordRects.map((rect) => rect.top);
        const overlappingLines = characterRects.filter(
            (rect) => rect.bottom > iconRect.top && rect.top < iconRect.bottom && rect.width > 0,
        );
        // 只有同时占据同一高度的字形与图标才可能相互遮挡。
        const iconGaps = overlappingLines.map((rect) => Math.max(rect.left - iconRect.right, iconRect.left - rect.right));

        return {
            wordLineSpread: Math.max(...wordTops) - Math.min(...wordTops),
            iconGap: iconGaps.length > 0 ? Math.min(...iconGaps) : null,
        };
    }, { title, word });
}

for (const { language, title, unbrokenWord } of languages) {
    test(`HOME-015 ${language}: 窄屏 App Store 下载标题保持整词且不遮挡图标`, async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'mobile', '此案例覆盖手机断点');

        const homeTitle = page.getByTestId('home-title');
        const iosButton = page.getByTestId('ios-download-trigger');
        await test.step('打开指定语言的首页和 App Store 下载入口', async () => {
            await page.setViewportSize({ width: 320, height: 700 });
            await page.goto(`/?lang=${language}`, { waitUntil: 'domcontentloaded' });
            await expect(homeTitle).toHaveCount(1);
            await expect(homeTitle).toBeVisible();
            await expect(iosButton).toHaveCount(1);
            await expect(iosButton).toBeVisible();
            await expect(iosButton).toContainText(title);
        });

        for (const width of [320, 360]) {
            await test.step(`${width} px：比较标题字形和图标的实际位置`, async () => {
                await page.setViewportSize({ width, height: 700 });
                await page.evaluate(async () => { await document.fonts.ready; });
                const { wordLineSpread, iconGap } = await measureTitleLayout(iosButton, title, unbrokenWord);

                expect.soft(wordLineSpread, `「${unbrokenWord}」应保留在同一行`).toBeLessThan(1);
                expect.soft(iconGap ?? 0, '标题与 App Store 图标不得重叠').toBeGreaterThanOrEqual(0);
            });
        }
    });
}
