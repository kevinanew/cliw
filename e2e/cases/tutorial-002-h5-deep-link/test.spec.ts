import { expect, test, type Page } from '@playwright/test';

const tutorialLink = '/h5-tutorial/laiwan-life?lang=en#h5-android';

async function expectAndroidHeadingBelowNavigation(page: Page) {
    await expect(page).toHaveURL((url) => url.pathname + url.search + url.hash === tutorialLink);
    const navbar = page.getByTestId('navbar');
    await expect(navbar).toHaveCount(1);
    await expect(navbar).toBeVisible();

    await expect.poll(() => navbar.evaluate((navigation) => {
        // 测量 URL 片段所指向的公开锚点与固定导航的相对位置。
        const heading = document.getElementById(location.hash.slice(1));
        if (!heading) return { visibleBelowNavigation: false, reason: '页面缺少 URL 片段指向的标题' };

        const headingRect = heading.getBoundingClientRect();
        const navigationBottom = navigation.getBoundingClientRect().bottom;
        return {
            visibleBelowNavigation: headingRect.height > 0
                && headingRect.top >= navigationBottom
                && headingRect.bottom <= window.innerHeight,
            headingTop: headingRect.top,
            navigationBottom,
            viewportHeight: window.innerHeight,
        };
    }), { message: 'Android 标题应完整可见并位于固定导航下方' }).toMatchObject({
        visibleBelowNavigation: true,
    });
}

test('TUTORIAL-002: 直接打开深链接定位到 Android 标题', async ({ page }) => {
    await test.step('打开带 Android 片段的英文安装教程', async () => {
        await page.goto(tutorialLink, { waitUntil: 'domcontentloaded' });
    });
    await test.step('检查 Android 标题在导航下方可见', async () => {
        await expectAndroidHeadingBelowNavigation(page);
    });
});

test('TUTORIAL-002: 刷新深链接仍定位到 Android 标题', async ({ page }) => {
    await test.step('打开带 Android 片段的英文安装教程并刷新', async () => {
        await page.goto(tutorialLink, { waitUntil: 'domcontentloaded' });
        await expect(page.getByTestId('navbar')).toBeVisible();
        await page.reload({ waitUntil: 'domcontentloaded' });
    });
    await test.step('检查 Android 标题在导航下方可见', async () => {
        await expectAndroidHeadingBelowNavigation(page);
    });
});
