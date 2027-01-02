import { expect, test } from '@playwright/test';

const scenarios = [
    { title: '短窗口页首对照', height: 232, scrollOffset: 0 },
    { title: '正常高度窗口滚动后对照', height: 844, scrollOffset: 735 },
    { title: '短窗口滚动后切换英文', height: 232, scrollOffset: 735 },
];

test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', '使用固定的窄窗口和原报告中的鼠标操作');
});

for (const { title, height, scrollOffset } of scenarios) {
    test(`GLOSSARY-019 ${title}`, async ({ page }) => {
        const menuButton = page.getByTestId('navbar-mobile-menu-button');
        const menu = page.getByTestId('navbar-mobile-menu');
        const english = menu.getByTestId('language-option-en');
        const backToTop = page.getByTestId('glossary-to-top-button');
        const heading = page.getByTestId('glossary-header');

        await test.step('打开中文术语表，确认页首导航的英文选项', async () => {
            await page.setViewportSize({ width: 320, height });
            await page.goto('/glossary?lang=zh', { waitUntil: 'domcontentloaded' });
            await expect(heading).toHaveCount(1);
            await expect(heading).toHaveText('德州扑克术语表');
            // 标题会先于词库出现。词条加载前滚动可能命中页脚，随后被浏览器锚定到新页底。
            await expect(page.getByTestId(/^glossary-term-name-/).first()).toBeAttached();
            const buildVersion = await page.locator('meta[name="build-version"]').getAttribute('content');
            console.log('GLOSSARY-019 实际构建：', buildVersion);
            await expect(menuButton).toHaveCount(1);
            await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
            await menuButton.click();
            await expect(menu).toHaveCount(1);
            await expect(english).toHaveCount(1);
            await expect(english).toBeInViewport();
            await menuButton.click();
            await expect(menu).toHaveCount(0);
        });

        await test.step('在指定滚动位置重新展开移动导航', async () => {
            await page.evaluate((offset) => window.scrollTo({ top: offset, behavior: 'instant' }), scrollOffset);
            if (scrollOffset > 0) {
                await expect(backToTop).toHaveCount(1);
                await expect(backToTop).toBeInViewport();
                // 滚动会让词条进入渲染范围。等布局与字体稳定后，在菜单关闭时校准位置。
                await expect.poll(() => page.evaluate(async () => {
                    const height = document.documentElement.scrollHeight;
                    const top = window.scrollY;
                    await new Promise<void>((resolve) => {
                        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
                    });
                    return document.fonts.status === 'loaded'
                        && document.documentElement.scrollHeight === height
                        && window.scrollY === top;
                }), { message: '展开菜单前，词条布局、字体和滚动位置应保持稳定' }).toBe(true);
                await page.evaluate((offset) => {
                    if (window.scrollY !== offset) window.scrollTo({ top: offset, behavior: 'instant' });
                }, scrollOffset);
            } else {
                await expect(backToTop).toHaveCount(0);
            }
            await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(scrollOffset);
            await menuButton.click();
            await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
            await expect(english).toHaveCount(1);
            await expect(english).toBeInViewport();
        });

        await test.step('点击 EN 中心并确认英文术语表打开', async () => {
            await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(scrollOffset);
            const { x, y, target, reachesEnglish } = await english.evaluate((button) => {
                const bounds = button.getBoundingClientRect();
                const x = bounds.left + bounds.width / 2;
                const y = bounds.top + bounds.height / 2;
                const hit = document.elementFromPoint(x, y);
                return {
                    x,
                    y,
                    target: hit?.closest('[data-testid]')?.getAttribute('data-testid') ?? '未命中控件',
                    reachesEnglish: button.contains(hit),
                };
            });
            expect.soft(reachesEnglish, `EN 中心 (${x}, ${y}) 的实际点击目标：${target}`).toBe(true);
            // 直接使用鼠标坐标，保留浏览器的实际命中目标和点击结果。
            await page.mouse.click(x, y);
            await expect.poll(
                () => page.evaluate(() => ({
                    language: new URL(location.href).searchParams.get('lang'),
                    scrollOffset: window.scrollY,
                })),
                { message: '点击导航里的 EN 后应切换为英文，失败时同时显示实际滚动位置', timeout: 3_000 },
            ).toMatchObject({ language: 'en' });
            await expect(heading).toHaveText("Texas Hold'em Poker Glossary");
            await expect(menu).toHaveCount(0);
        });
    });
}
