import { expect, test } from '@playwright/test';

test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', '短桌面视口在用例内固定，只需运行桌面项目');
});

const searches = [
    { language: 'zh', width: 1000, height: 520, term: '同花顺' },
    { language: 'zh-TW', width: 1000, height: 520, term: '同花順' },
    { language: 'en', width: 770, height: 600, term: 'Straight Flush' },
];

for (const { language, width, height, term } of searches) {
    test(`GLOSSARY-016 ${language} ${width}×${height} 从页面顶部搜索后首项可见`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto(`/glossary?lang=${language}`, { waitUntil: 'domcontentloaded' });
        const input = page.getByTestId('glossary-search-input');
        const items = page.getByTestId(/^glossary-item-/);

        await test.step('停留在术语表顶部，点击搜索框露在视口内的部分', async () => {
            await expect(items.first()).toBeAttached();
            console.log('GLOSSARY-016 实际构建', await page.locator('meta[name="build-version"]').getAttribute('content'));
            await expect(input).toBeInViewport();
            expect(await page.evaluate(() => window.scrollY)).toBe(0);
            // 定位器点击会先把整个输入框滚入视口，改变短窗口下的起始位置。
            const { x, y } = await input.evaluate((element) => {
                const rect = element.getBoundingClientRect();
                return { x: rect.left + rect.width / 2, y: (rect.top + Math.min(rect.bottom, window.innerHeight)) / 2 };
            });
            await page.mouse.click(x, y);
            await expect(input).toBeFocused();
        });

        await test.step('直接输入 straightflush，等待唯一匹配词条出现', async () => {
            await page.keyboard.type('straightflush', { delay: 120 });
            await expect(input).toHaveValue('straightflush');
            await expect(page).toHaveURL((url) => url.searchParams.get('q') === 'straightflush');
            await expect(items).toHaveCount(1);
            await expect(items).toHaveText(term);
        });

        await test.step('不滚动页面，匹配词条完整显示在索引栏下方且搜索框保持焦点', async () => {
            const link = items.getByRole('link', { name: term, exact: true });
            const index = page.getByTestId('glossary-sticky-index');
            await expect(input).toBeFocused();
            await expect.poll(async () => {
                const top = await link.evaluate((element) => element.getBoundingClientRect().top);
                const indexBottom = await index.evaluate((element) => element.getBoundingClientRect().bottom);
                return top - indexBottom;
            }, { message: '首项顶部应在索引栏下方' }).toBeGreaterThanOrEqual(0);
            await expect.poll(() => link.evaluate((element) => element.getBoundingClientRect().bottom), {
                message: '首项链接底边应在视口内',
            }).toBeLessThanOrEqual(height);
        });
    });
}
