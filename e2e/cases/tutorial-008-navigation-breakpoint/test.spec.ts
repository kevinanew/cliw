import { expect, test, type Locator, type Page } from '@playwright/test';

test.describe.configure({ mode: 'parallel' });

test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', '固定窗口宽度和键盘操作，仅在桌面项目运行');
});

const drawerWidth = 599;
const desktopWidth = 600;
const widths = [drawerWidth, desktopWidth];

// 只按 Tab 移动焦点；定位器的 focus 或 press 会主动设置焦点，掩盖布局切换造成的失焦。
async function tabToLearning(page: Page, learning: Locator) {
    await expect(learning).toBeVisible();
    for (let step = 0; step < 10; step++) {
        await page.keyboard.press('Tab');
        if (await learning.evaluate((link) => link === document.activeElement)) return;
    }
    await expect(learning, '按 Tab 应能聚焦学习链接').toBeFocused();
}

for (const language of ['zh', 'zh-TW', 'en']) {
    for (const from of widths) {
        for (const to of widths) {
            test(`TUTORIAL-008 ${language} iOS 教程 ${from}→${to} px 键盘导航`, async ({ page }) => {
                const menu = page.getByTestId('mobile-nav-menu-button');
                const mobileLink = page.getByTestId('mobile-nav-link-learning');
                const desktopLink = page.getByTestId('tutorial-nav-link-navbar_learning');

                await test.step('打开 iOS 教程，按 Tab 聚焦学习链接', async () => {
                    await page.setViewportSize({ width: from, height: 520 });
                    await page.goto(`/tutorial?lang=${language}`, { waitUntil: 'domcontentloaded' });
                    await expect(page.getByTestId('tutorial-step-one')).toBeVisible();
                    console.log('TUTORIAL-008 实际构建', await page.locator('meta[name="build-version"]').getAttribute('content'));
                    if (from === drawerWidth) await menu.click();
                    await tabToLearning(page, from === drawerWidth ? mobileLink : desktopLink);
                });

                const returnToMenu = from === desktopWidth && to === drawerWidth;
                if (from !== to) {
                    await test.step('只调整宽度，等待新布局接收键盘焦点', async () => {
                        await page.setViewportSize({ width: to, height: 520 });
                        const target = returnToMenu ? menu : desktopLink;
                        await expect(target).toBeVisible();
                        await expect.soft(target, '切换后焦点应留在可用导航控件').toBeFocused({ timeout: 2000 });
                        console.log('切换后焦点', await page.evaluate(() => document.activeElement?.tagName));
                    });
                }

                await test.step('直接按 Enter，确认能继续导航并保留语言', async () => {
                    await page.keyboard.press('Enter');
                    if (returnToMenu) {
                        await expect(mobileLink, '按 Enter 应重新打开抽屉').toBeVisible({ timeout: 3000 });
                        await tabToLearning(page, mobileLink);
                        await page.keyboard.press('Enter');
                    }
                    await expect(page, '按 Enter 应进入当前语言的学习页').toHaveURL(
                        (url) => url.pathname === '/learning' && url.searchParams.get('lang') === language,
                    );
                    await expect(page.getByTestId('learning-page')).toBeVisible();
                });
            });
        }
    }
}
