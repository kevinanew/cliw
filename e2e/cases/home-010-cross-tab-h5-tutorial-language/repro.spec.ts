import { test, expect } from '@playwright/test';

const languageCases = [
    { source: 'en', latest: 'zh' },
    { source: 'zh-TW', latest: 'en' },
    { source: 'zh', latest: 'zh-TW' },
] as const;

const tutorialVersions = ['laiwan-life', 'laiwanpai-com'] as const;

for (const { source, latest } of languageCases) {
    for (const version of tutorialVersions) {
        test(`HOME-010: ${source} 首页在另一标签切换 ${latest} 后中键进入 ${version} 教程仍保留来源语言`, async ({
            page,
            context,
        }) => {
            const sourceUrl = `/?lang=${source}`;
            const tutorialLink = page.getByTestId(`h5-tutorial-link-${version}`);

            await test.step('打开来源标签页 A，确认首页与安装教程入口', async () => {
                await page.goto(sourceUrl, { waitUntil: 'domcontentloaded' });
                await expect(page.getByTestId('home-title')).toHaveCount(1);
                await expect(tutorialLink).toHaveCount(1);
                await expect(tutorialLink).toBeVisible();
                await expect(page.getByTestId(`language-option-${source}`)).toHaveAttribute('aria-pressed', 'true');
                console.log('实际构建：', await page.locator('meta[name="build-version"]').getAttribute('content'));
            });

            await test.step('同一浏览器的标签页 B 切换语言，确认 Cookie 已更新', async () => {
                const other = await context.newPage();
                await other.goto(sourceUrl, { waitUntil: 'domcontentloaded' });
                await expect(other.getByTestId('home-title')).toHaveCount(1);
                const languageOption = other.getByTestId(`language-option-${latest}`);
                await expect(languageOption).toHaveCount(1);
                await languageOption.click();
                await expect(other).toHaveURL((url) => url.pathname === '/' && url.search === `?lang=${latest}`);
                await expect.poll(async () => {
                    const cookies = await context.cookies(other.url());
                    return cookies.find((cookie) => cookie.name === 'language')?.value;
                }).toBe(latest);
            });

            await test.step('返回标签页 A，中键从原入口打开教程并验证语言', async () => {
                await page.bringToFront();
                await expect(page).toHaveURL((url) => url.pathname === '/' && url.search === `?lang=${source}`);
                await expect(page.getByTestId(`language-option-${source}`)).toHaveAttribute('aria-pressed', 'true');
                const [tutorialPage] = await Promise.all([
                    context.waitForEvent('page'),
                    tutorialLink.click({ button: 'middle' }),
                ]);
                await tutorialPage.bringToFront();
                const tutorialContent = tutorialPage.getByTestId('h5-tutorial-url-link-0');
                await expect(tutorialContent).toHaveCount(1);
                await expect(tutorialContent).toBeVisible();
                console.log('实际教程路径与语言：', new URL(tutorialPage.url()).pathname, new URL(tutorialPage.url()).search);
                await expect(tutorialPage).toHaveURL(
                    (url) => url.pathname === `/h5-tutorial/${version}` && url.searchParams.get('lang') === source,
                    { timeout: 3000 },
                );
                await expect(tutorialPage.getByTestId(`language-option-${source}`)).toHaveAttribute('aria-pressed', 'true');
            });
        });
    }
}
