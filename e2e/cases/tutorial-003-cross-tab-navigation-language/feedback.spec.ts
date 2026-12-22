import { test, expect, type Page } from '@playwright/test';

const languageCases = [
    { source: 'en', latest: 'zh' },
    { source: 'zh-TW', latest: 'en' },
    { source: 'zh', latest: 'zh-TW' },
] as const;

const navigationCases = [
    { mobileId: 'home', desktopId: 'navbar_home_page', path: '/', contentId: 'home-title' },
    { mobileId: 'glossary', desktopId: 'navbar_terminology_list', path: '/glossary', contentId: 'glossary-header' },
    { mobileId: 'learning', desktopId: 'navbar_learning', path: '/learning', contentId: 'learning-page' },
] as const;

for (const { source, latest } of languageCases) {
    for (const { mobileId, desktopId, path, contentId } of navigationCases) {
        test(`TUTORIAL-003: ${source} 教程在另一标签切换 ${latest} 后打开 ${path} 保持来源语言`, async ({ page, context }, testInfo) => {
            const mobile = testInfo.project.name === 'mobile';
            const navigationLink = page.getByTestId(mobile ? `mobile-nav-link-${mobileId}` : `tutorial-nav-link-${desktopId}`);

            await test.step('打开指定语言教程，确认导航入口', async () => {
                await page.goto(`/tutorial?lang=${source}`, { waitUntil: 'domcontentloaded' });
                await expect(page.getByTestId('tutorial-step-one')).toBeVisible();
                if (mobile) {
                    await page.getByTestId('mobile-nav-menu-button').click();
                    await expect(page.getByTestId('mobile-drawer-content')).toBeVisible();
                }
                await expect(navigationLink).toBeVisible();
                await expect(page.getByTestId(`language-option-${source}`)).toHaveAttribute('aria-pressed', 'true');
                console.log('实际构建：', await page.locator('meta[name="build-version"]').getAttribute('content'));
            });

            await test.step('另一标签页更新共享语言 Cookie', async () => {
                const other = await context.newPage();
                await other.goto(`/?lang=${latest}`, { waitUntil: 'domcontentloaded' });
                await expect(other.getByTestId('home-title')).toBeVisible();
                await expect(other).toHaveURL((url) => url.pathname === '/' && url.searchParams.get('lang') === latest);
                await expect.poll(async () => {
                    const cookies = await context.cookies(other.url());
                    return cookies.find((cookie) => cookie.name === 'language')?.value;
                }).toBe(latest);
            });

            await test.step('返回原教程，从真实导航链接打开新的标签页', async () => {
                await page.bringToFront();
                await expect(page).toHaveURL((url) => url.pathname === '/tutorial' && url.searchParams.get('lang') === source);
                await expect(navigationLink).toBeVisible();
                let destination: Page;
                if (mobile) {
                    // 手机浏览器使用真实 href 新开标签，无需模拟中键。
                    const href = await navigationLink.getAttribute('href');
                    if (!href) throw new Error('教程导航缺少 href');
                    destination = await context.newPage();
                    await destination.goto(href, { waitUntil: 'domcontentloaded' });
                } else {
                    [destination] = await Promise.all([
                        context.waitForEvent('page'),
                        navigationLink.click({ button: 'middle' }),
                    ]);
                }
                await destination.bringToFront();
                await expect(destination.getByTestId(contentId)).toBeVisible();
                console.log('导航链接与实际页面：', await navigationLink.getAttribute('href'), destination.url());
                await expect(destination).toHaveURL(new URL(`${path}?lang=${source}`, page.url()).href);
                await expect(navigationLink).toHaveAttribute('href', `${path}?lang=${source}`);
            });
        });
    }
}
