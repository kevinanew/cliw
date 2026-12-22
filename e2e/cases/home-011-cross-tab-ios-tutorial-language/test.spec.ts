import { test, expect, type Page } from '@playwright/test';

const languageCases = [
    { source: 'en', latest: 'zh' },
    { source: 'zh', latest: 'zh-TW' },
    { source: 'zh-TW', latest: 'en' },
] as const;

for (const { source, latest } of languageCases) {
    test(`HOME-011: ${source} 下载弹窗在另一标签切换 ${latest} 后新开教程保持来源语言`, async ({ page, context }, testInfo) => {
        const mobile = testInfo.project.name === 'mobile';
        const sourceUrl = `/?lang=${source}`;
        const tutorialLink = page.getByTestId('ios-download-modal-tutorial-link');

        await test.step('打开来源语言首页及 iOS 下载弹窗', async () => {
            await page.goto(sourceUrl, { waitUntil: 'domcontentloaded' });
            await expect(page).toHaveURL((url) => url.pathname === '/' && url.searchParams.get('lang') === source);
            if (!mobile) {
                const sourceOption = page.getByTestId(`language-option-${source}`);
                await expect(sourceOption).toHaveCount(1);
                await expect(sourceOption).toHaveAttribute('aria-pressed', 'true');
            }
            const trigger = page.getByTestId('ios-download-trigger');
            await expect(trigger).toHaveCount(1);
            await trigger.click();
            await expect(tutorialLink).toHaveCount(1);
            await expect(tutorialLink).toBeVisible();
            console.log('实际构建：', await page.locator('meta[name="build-version"]').getAttribute('content'));
        });

        await test.step('第二标签页切换语言并确认共享 Cookie', async () => {
            const other = await context.newPage();
            await other.goto(sourceUrl, { waitUntil: 'domcontentloaded' });
            if (mobile) {
                const toggle = other.getByTestId('navbar-mobile-menu-button');
                await expect(toggle).toHaveCount(1);
                await toggle.click();
                await expect(other.getByTestId('navbar-mobile-menu')).toBeVisible();
            }
            const controls = mobile ? other.getByTestId('navbar-mobile-menu') : other;
            const languageOption = controls.getByTestId(`language-option-${latest}`);
            await expect(languageOption).toHaveCount(1);
            await languageOption.click();
            await expect(other).toHaveURL((url) => url.pathname === '/' && url.searchParams.get('lang') === latest);
            await expect.poll(async () => {
                const cookies = await context.cookies(other.url());
                return cookies.find((cookie) => cookie.name === 'language')?.value;
            }).toBe(latest);
        });

        await test.step('从原弹窗教程入口打开新标签并检查实际页面语言', async () => {
            await page.bringToFront();
            await expect(page).toHaveURL((url) => url.pathname === '/' && url.searchParams.get('lang') === source);
            await expect(tutorialLink).toBeVisible();
            let tutorialPage: Page;
            if (mobile) {
                // 手机浏览器从实际链接地址打开新标签，无需模拟中键。
                const href = await tutorialLink.getAttribute('href');
                if (!href) throw new Error('教程入口缺少 href');
                tutorialPage = await context.newPage();
                await tutorialPage.goto(href, { waitUntil: 'domcontentloaded' });
            } else {
                [tutorialPage] = await Promise.all([
                    context.waitForEvent('page'),
                    tutorialLink.click({ button: 'middle' }),
                ]);
            }
            await tutorialPage.bringToFront();
            const firstStep = tutorialPage.getByTestId('tutorial-step-one');
            await expect(firstStep).toHaveCount(1);
            await expect(firstStep).toBeVisible();
            console.log('实际教程路径和语言：', new URL(tutorialPage.url()).pathname, new URL(tutorialPage.url()).search);
            await expect(tutorialPage).toHaveURL((url) => url.pathname === '/tutorial' && url.searchParams.get('lang') === source);
            await expect(tutorialLink).toHaveAttribute('href', `/tutorial?lang=${source}`);
            if (mobile) {
                const toggle = tutorialPage.getByTestId('mobile-nav-menu-button');
                await expect(toggle).toHaveCount(1);
                await toggle.click();
                await expect(tutorialPage.getByTestId('mobile-drawer-content')).toBeVisible();
            }
            const controls = mobile ? tutorialPage.getByTestId('mobile-drawer-content') : tutorialPage;
            const targetOption = controls.getByTestId(`language-option-${source}`);
            await expect(targetOption).toHaveCount(1);
            await expect(targetOption).toHaveAttribute('aria-pressed', 'true');
        });
    });
}
