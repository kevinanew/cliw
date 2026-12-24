const { expect, test } = require('@playwright/test');

test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', '视口在用例内固定，只需运行一个 project');
});

const searches = [
    { language: 'zh', query: '同花', height: 720 },
    { language: 'zh-TW', query: '同花', height: 720 },
    { language: 'en', query: 'flush', height: 720 },
    { language: 'zh', query: 'check-raise', height: 400 },
];

for (const { language, query, height } of searches) {
    test(`GLOSSARY-012 ${language} 1280x${height} 在列表底部搜索 ${query} 后首项可见`, async ({ page }) => {
        await page.setViewportSize({ width: 1280, height });
        await page.goto(`/glossary?lang=${language}`);

        await test.step('点击字母 Z 滚动到列表末段', async () => {
            await page.getByTestId('glossary-letter-Z').click();
            await expect(page.getByTestId('glossary-group-Z')).toBeInViewport();
        });

        const input = page.getByTestId('glossary-search-input');
        const items = page.getByTestId(/^glossary-item-/);
        await test.step('不回顶部直接搜索', async () => {
            const total = await items.count();
            await input.fill(query);
            await expect.poll(() => items.count()).toBeLessThan(total);
        });

        await test.step('首个匹配项完整位于固定索引栏下方，输入框保持焦点', async () => {
            await expect(input).toBeFocused();
            const stickyBottom = () => page.getByTestId('glossary-sticky-index').evaluate((element) => element.getBoundingClientRect().bottom);
            const itemTop = () => items.first().evaluate((element) => element.getBoundingClientRect().top);
            await expect.poll(async () => (await itemTop()) - (await stickyBottom()), { message: '首项顶部与固定栏底部的距离' }).toBeGreaterThanOrEqual(0);
            await expect(items.first()).toBeInViewport({ ratio: 1 });
        });
    });
}

// 窄桌面宽度下英文字母索引换成两行，固定栏从 116px 增高到 150px。
// 缺陷修复部署前只在设置 REPRO_BUGS=1 时运行，默认功能测试跳过。
const narrowDesktopSearches = [
    { language: 'zh', query: '同花' },
    { language: 'zh-TW', query: '同花' },
    { language: 'en', query: 'flush' },
];

for (const width of [770, 800, 820]) {
    for (const { language, query } of narrowDesktopSearches) {
        test(`GLOSSARY-012 ${language} ${width}x600 在列表底部粘贴 ${query} 后首项可见`, async ({ page, context, baseURL }) => {
            test.skip(!process.env.REPRO_BUGS, '复现用例：设置 REPRO_BUGS=1 单独运行');
            await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(baseURL).origin });
            await page.setViewportSize({ width, height: 600 });
            await page.goto(`/glossary?lang=${language}`);

            await test.step('点击字母 Z 滚动到列表末段', async () => {
                await page.getByTestId('glossary-letter-Z').click();
                await expect(page.getByTestId('glossary-group-Z')).toBeInViewport();
            });

            const input = page.getByTestId('glossary-search-input');
            const items = page.getByTestId(/^glossary-item-/);
            await test.step('点击固定搜索框，一次性粘贴查询', async () => {
                const total = await items.count();
                await page.evaluate((text) => navigator.clipboard.writeText(text), query);
                await input.click();
                await page.keyboard.press('ControlOrMeta+V');
                await expect(input).toHaveValue(query);
                await expect.poll(() => items.count()).toBeLessThan(total);
            });

            await test.step('首个匹配项完整位于固定索引栏下方，输入框保持焦点', async () => {
                await expect(input).toBeFocused();
                const stickyBottom = () => page.getByTestId('glossary-sticky-index').evaluate((element) => element.getBoundingClientRect().bottom);
                const itemTop = () => items.first().evaluate((element) => element.getBoundingClientRect().top);
                await expect.poll(async () => (await itemTop()) - (await stickyBottom()), { message: '首项顶部与固定栏底部的距离' }).toBeGreaterThanOrEqual(0);
                await expect(items.first()).toBeInViewport({ ratio: 1 });
            });
        });
    }
}
