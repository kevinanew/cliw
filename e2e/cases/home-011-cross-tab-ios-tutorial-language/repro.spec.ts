import { test, expect } from '@playwright/test';

const languageCases = [
    { source: 'en', latest: 'zh' },
    { source: 'zh', latest: 'zh-TW' },
    { source: 'zh-TW', latest: 'en' },
] as const;

for (const { source, latest } of languageCases) {
    test(`HOME-011: ${source} 下载弹窗在另一标签切换 ${latest} 后新开教程保持来源语言`, async ({ page, context }) => {
        const sourceUrl = `/?lang=${source}`;
        const tutorialLink = page.getByTestId('ios-download-modal-tutorial-link');

        await test.step('打开来源语言首页及 iOS 下载弹窗', async () => {
            await page.goto(sourceUrl, { waitUntil: 'domcontentloaded' });
            await expect(page.getByTestId(`language-option-${source}`)).toHaveAttribute('aria-pressed', 'true');
            await page.getByTestId('ios-download-trigger').click();
            await expect(tutorialLink).toBeVisible();
            console.log('实际构建：', await page.locator('meta[name="build-version"]').getAttribute('content'));
        });

        await test.step('第二标签页切换语言并确认共享 Cookie', async () => {
            const other = await context.newPage();
            await other.goto(sourceUrl, { waitUntil: 'domcontentloaded' });
            await other.getByTestId(`language-option-${latest}`).click();
            await expect(other).toHaveURL((url) => url.pathname === '/' && url.searchParams.get('lang') === latest);
            await expect.poll(async () => {
                const cookies = await context.cookies(other.url());
                return cookies.find((cookie) => cookie.name === 'language')?.value;
            }).toBe(latest);
        });

        await test.step('中键打开原弹窗教程并检查实际页面语言', async () => {
            await page.bringToFront();
            await expect(page).toHaveURL((url) => url.pathname === '/' && url.searchParams.get('lang') === source);
            await expect(tutorialLink).toBeVisible();
            const [tutorialPage] = await Promise.all([
                context.waitForEvent('page'),
                tutorialLink.click({ button: 'middle' }),
            ]);
            await tutorialPage.bringToFront();
            await expect(tutorialPage.getByTestId('tutorial-step-one')).toBeVisible();
            console.log('实际教程路径和页面语言：', new URL(tutorialPage.url()).pathname, new URL(tutorialPage.url()).search, await tutorialPage.locator('html').getAttribute('lang'));
            await expect(tutorialPage).toHaveURL((url) => url.pathname === '/tutorial' && url.searchParams.get('lang') === source);
            await expect(tutorialPage.getByTestId(`language-option-${source}`)).toHaveAttribute('aria-pressed', 'true');
            await expect(tutorialLink).toHaveAttribute('href', `/tutorial?lang=${source}`);
        });
    });
}
