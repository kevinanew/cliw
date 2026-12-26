import { expect, test } from '@playwright/test';

test('HOME-007: 切换桌面导航时保留术语焦点，进入正文后窄屏菜单保持收起', async ({ page }) => {
    const menuButton = page.getByTestId('navbar-mobile-menu-button');
    const mobileMenu = page.getByTestId('navbar-mobile-menu');
    const mobileGlossary = page.getByTestId('navbar-mobile-menu-item-navbar_terminology_list');
    const desktopGlossary = page.getByTestId('navbar-link-navbar_terminology_list');
    const bodyLink = page.getByTestId('h5-play-link-laiwan-life');

    await test.step('打开窄屏菜单，按两次 Tab 聚焦术语链接', async () => {
        await page.setViewportSize({ width: 680, height: 520 });
        await page.goto('/?lang=zh', { waitUntil: 'domcontentloaded' });
        await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
        await menuButton.click();
        await expect(mobileMenu).toBeVisible();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await expect(mobileGlossary).toBeFocused();
    });

    await test.step('切换桌面导航并用 Tab 进入正文', async () => {
        await page.setViewportSize({ width: 920, height: 520 });
        await expect(desktopGlossary).toBeVisible();
        await expect(mobileMenu).toBeHidden();
        await expect.soft(desktopGlossary, '切换桌面导航后，焦点应保留在对应的术语链接').toBeFocused({
            timeout: 2000,
        });

        // 焦点可能从对应桌面链接继续，允许按 Tab 经过仍可操作的导航项。
        for (let presses = 0; presses < 12; presses += 1) {
            if (await bodyLink.evaluate((link) => document.activeElement === link)) {
                break;
            }
            await page.keyboard.press('Tab');
        }
        await expect(bodyLink).toBeFocused();
    });

    await test.step('切回窄屏时继续聚焦正文，菜单不自行展开', async () => {
        await page.setViewportSize({ width: 680, height: 520 });
        await expect(menuButton).toBeVisible();
        await expect(bodyLink).toBeFocused();
        await expect(menuButton, '正文有焦点时，切回窄屏不应展开移动菜单').toHaveAttribute('aria-expanded', 'false', {
            timeout: 2000,
        });
        await expect(mobileMenu).toBeHidden();
    });
});
