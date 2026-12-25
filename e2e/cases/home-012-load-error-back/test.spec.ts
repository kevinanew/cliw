import { test, expect } from '@playwright/test';

// 缺陷修复部署并验证通过前，默认 CI 跳过本用例。
test.skip(!process.env.REPRO_BUGS, 'ac-gp/laiwan_io_web#2178 修复前仅用于复现');

for (const language of ['zh', 'zh-TW', 'en']) {
    test(`HOME-012 ${language} 页面加载失败后后退恢复上一页`, async ({ page, context }, testInfo) => {
        const tutorialUrl = new RegExp(`/h5-tutorial/laiwan-life\\?lang=${language}$`);
        const tutorialLink = page.getByTestId('h5-tutorial-url-link-0');
        const loadError = page.getByTestId('route-load-error');

        await test.step('打开教程页', async () => {
            await page.goto(`/h5-tutorial/laiwan-life?lang=${language}`);
            await expect(tutorialLink).toBeVisible();
            await page.waitForLoadState('networkidle');
        });

        await test.step('断网后进入学习页，出现加载失败提示', async () => {
            await context.setOffline(true);
            if (testInfo.project.name === 'mobile') {
                await page.getByTestId('navbar-mobile-menu-button').click();
                await page.getByTestId('navbar-mobile-menu-item-navbar_learning').click();
            } else {
                await page.getByTestId('navbar-link-navbar_learning').click();
            }
            await expect(loadError).toBeVisible();
        });

        await test.step('仍在断网时后退，显示已加载过的教程页', async () => {
            await page.goBack();
            await expect(page).toHaveURL(tutorialUrl);
            await expect(tutorialLink).toBeVisible();
            await expect(loadError).toHaveCount(0);
        });

        await test.step('恢复网络后前进，学习页重新加载成功', async () => {
            await context.setOffline(false);
            await page.goForward();
            await expect(page).toHaveURL(new RegExp(`/learning\\?lang=${language}$`));
            await expect(page.getByTestId('learning-page')).toBeVisible();
            await expect(loadError).toHaveCount(0);
        });
    });
}
