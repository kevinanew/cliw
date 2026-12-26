import { test, expect } from '@playwright/test';

test('HOME-007: 主导航进入学习页并通过品牌链接返回', async ({ page }, testInfo) => {
    const mobile = testInfo.project.name === 'mobile';
    await test.step('打开中文首页并准备主导航', async () => {
        await page.goto('/?lang=zh', { waitUntil: 'domcontentloaded' });
        await expect(page.getByTestId('home-title')).toHaveCount(1);
        if (mobile) {
            const toggle = page.getByTestId('navbar-mobile-menu-button');
            await expect(toggle).toHaveCount(1);
            await expect(toggle).toHaveAttribute('aria-expanded', 'false');
            await toggle.click();
            await expect(toggle).toHaveAttribute('aria-expanded', 'true');
            await expect(page.getByTestId('navbar-mobile-menu')).toHaveCount(1);
            await expect(page.getByTestId('navbar-mobile-menu')).toBeVisible();
        }
    });
    await test.step('进入学习页并确认手机菜单关闭', async () => {
        const link = page.getByTestId(
            mobile ? 'navbar-mobile-menu-item-navbar_learning' : 'navbar-link-navbar_learning',
        );
        await expect(link).toHaveCount(1);
        await expect(link).toHaveAttribute('href', '/learning?lang=zh');
        await link.click();
        await expect(page).toHaveURL((url) => url.pathname === '/learning' && url.search === '?lang=zh');
        await expect(page.getByTestId('learning-page')).toHaveCount(1);
        await expect(page.getByTestId('learning-page')).toBeVisible();
        if (mobile) {
            await expect(page.getByTestId('navbar-mobile-menu')).toHaveCount(0);
            await expect(page.getByTestId('navbar-mobile-menu-button')).toHaveAttribute('aria-expanded', 'false');
        }
    });
    await test.step('点击品牌链接返回首页，保留语言', async () => {
        const home = page.getByTestId('navbar-home-link');
        await expect(home, '品牌首页链接需要部署 navbar-home-link 标识').toHaveCount(1);
        await expect(home).toHaveAttribute('href', '/?lang=zh');
        await home.click();
        await expect(page).toHaveURL((url) => url.pathname === '/' && url.search === '?lang=zh');
        await expect(page.getByTestId('home-title')).toHaveCount(1);
        await expect(page.getByTestId('home-title')).toBeVisible();
    });
});

test('HOME-007: 切换桌面导航时保留术语焦点，进入正文后窄屏菜单保持收起', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', '使用桌面键盘和用例中指定的视口宽度');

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
        await expect(desktopGlossary, '切换桌面导航后，焦点应保留在对应的术语链接').toBeFocused();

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
        await expect(menuButton, '正文有焦点时，切回窄屏不应展开移动菜单').toHaveAttribute(
            'aria-expanded',
            'false',
        );
        await expect(mobileMenu).toBeHidden();
    });
});
