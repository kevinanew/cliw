import { test, expect, type Page } from '@playwright/test';

const languageCases = [
    { source: 'en', latest: 'zh', term: 'agame', name: 'A-Game' },
    { source: 'zh', latest: 'zh-TW', term: 'zuijiazhuangtai', name: '最佳状态' },
    { source: 'zh-TW', latest: 'en', term: 'zuijiazhuangtai', name: '最佳狀態' },
] as const;

for (const { source, latest, term, name } of languageCases) {
    test(`GLOSSARY-010: ${source} 术语详情在另一标签切换 ${latest} 后返回列表保留来源语言`, async ({ page, context }, testInfo) => {
        const back = page.getByTestId('definition-go-back');
        const mobile = testInfo.project.name === 'mobile';
        await test.step('打开指定语言的术语详情', async () => {
            await page.goto(`/glossary/${source}/${term}`, { waitUntil: 'domcontentloaded' });
            await expect(page.getByTestId('definition-term-name')).toHaveText(name);
            await expect(page).toHaveURL((url) => url.searchParams.get('lang') === source);
            if (!mobile) {
                await expect(page.getByTestId(`language-option-${source}`)).toHaveAttribute('aria-pressed', 'true');
            }
            await expect(back).toBeVisible();
            console.log('实际构建：', await page.locator('meta[name="build-version"]').getAttribute('content'));
        });

        await test.step('另一标签实际点击语言选项，更新共享语言 Cookie', async () => {
            const other = await context.newPage();
            await other.goto(`/?lang=${source}`, { waitUntil: 'domcontentloaded' });
            await expect(other.getByTestId('home-title')).toBeVisible();
            if (mobile) {
                await other.getByTestId('navbar-mobile-menu-button').click();
                await expect(other.getByTestId('navbar-mobile-menu')).toBeVisible();
            }
            const languageControls = mobile ? other.getByTestId('navbar-mobile-menu') : other;
            await languageControls.getByTestId(`language-option-${latest}`).click();
            await expect(other).toHaveURL((url) => url.searchParams.get('lang') === latest);
            await expect.poll(async () => {
                const cookies = await context.cookies(other.url());
                return cookies.find((cookie) => cookie.name === 'language')?.value;
            }).toBe(latest);
        });

        await test.step('回到原详情页，从返回链接新开标签并核对语言', async () => {
            await page.bringToFront();
            await expect(page.getByTestId('definition-term-name')).toHaveText(name);
            await expect(page).toHaveURL((url) => url.searchParams.get('lang') === source);
            if (!mobile) {
                await expect(page.getByTestId(`language-option-${source}`)).toHaveAttribute('aria-pressed', 'true');
            }
            let destination: Page;
            if (mobile) {
                // 手机模拟浏览器从真实链接新开标签，不发送桌面中键事件。
                const href = await back.getAttribute('href');
                if (!href) throw new Error('术语详情返回列表缺少 href');
                destination = await context.newPage();
                await destination.goto(href, { waitUntil: 'domcontentloaded' });
            } else {
                [destination] = await Promise.all([
                    context.waitForEvent('page'),
                    back.click({ button: 'middle' }),
                ]);
            }
            await destination.bringToFront();
            await expect(destination.getByTestId('glossary-header')).toBeVisible();
            console.log('返回链接与实际页面：', await back.getAttribute('href'), destination.url());
            await expect(destination).toHaveURL(new URL(`/glossary?lang=${source}`, page.url()).href);
            if (mobile) {
                await destination.getByTestId('navbar-mobile-menu-button').click();
                await expect(destination.getByTestId('navbar-mobile-menu')).toBeVisible();
            }
            const destinationControls = mobile ? destination.getByTestId('navbar-mobile-menu') : destination;
            await expect(destinationControls.getByTestId(`language-option-${source}`)).toHaveAttribute('aria-pressed', 'true');
            await expect(back).toHaveAttribute('href', `/glossary?lang=${source}`);
        });
    });
}
