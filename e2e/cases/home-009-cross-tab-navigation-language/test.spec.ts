import { test, expect, type Page } from '@playwright/test';

const languageCases = [
    { source: 'en', latest: 'zh' },
    { source: 'zh-TW', latest: 'en' },
    { source: 'zh', latest: 'en' },
    { source: 'en', latest: 'zh-TW' },
] as const;

for (const { source, latest } of languageCases) {
    test(`HOME-009: 来源语言 ${source} 在另一标签页切换 ${latest} 后仍能打开同语言学习页`, async (
        { page, context },
        testInfo,
    ) => {
        const mobile = testInfo.project.name === 'mobile';
        const learningLink = page.getByTestId(
            mobile ? 'navbar-mobile-menu-item-navbar_learning' : 'navbar-link-navbar_learning',
        );
        const sourceUrl = `/?lang=${source}`;
        const learningUrl = `/learning?lang=${source}`;

        await test.step('打开来源标签页 A，检查实际导航链接', async () => {
            await page.goto(sourceUrl, { waitUntil: 'domcontentloaded' });
            await expect(page.getByTestId('home-title')).toHaveCount(1);
            if (mobile) {
                const toggle = page.getByTestId('navbar-mobile-menu-button');
                await expect(toggle).toHaveCount(1);
                await toggle.click();
                await expect(page.getByTestId('navbar-mobile-menu')).toBeVisible();
            }
            await expect(learningLink).toHaveCount(1);
            await expect(learningLink).toBeVisible();
            await expect(learningLink).toHaveAttribute('href', learningUrl);
        });

        await test.step('在同一浏览器的标签页 B 切换语言并确认 Cookie 更新', async () => {
            const otherPage = await context.newPage();
            await otherPage.goto(sourceUrl, { waitUntil: 'domcontentloaded' });
            await expect(otherPage.getByTestId('home-title')).toHaveCount(1);
            if (mobile) {
                const toggle = otherPage.getByTestId('navbar-mobile-menu-button');
                await expect(toggle).toHaveCount(1);
                await toggle.click();
                await expect(otherPage.getByTestId('navbar-mobile-menu')).toBeVisible();
            }
            const languageControls = mobile ? otherPage.getByTestId('navbar-mobile-menu') : otherPage;
            const sourceOption = languageControls.getByTestId(`language-option-${source}`);
            const latestOption = languageControls.getByTestId(`language-option-${latest}`);
            await expect(sourceOption).toHaveCount(1);
            await expect(sourceOption).toHaveAttribute('aria-pressed', 'true');
            await expect(latestOption).toHaveCount(1);
            await latestOption.click();
            await expect(otherPage).toHaveURL((url) => url.pathname === '/' && url.search === `?lang=${latest}`);
            await expect
                .poll(async () => {
                    const cookies = await context.cookies(otherPage.url());
                    return cookies.find((cookie) => cookie.name === 'language')?.value;
                })
                .toBe(latest);
        });

        await test.step('返回标签页 A，从实际链接在新标签页打开学习页', async () => {
            await page.bringToFront();
            await expect(page).toHaveURL((url) => url.pathname === '/' && url.search === `?lang=${source}`);
            await expect(learningLink).toHaveAttribute('href', learningUrl);
            let learningPage: Page;
            if (mobile) {
                // 手机浏览器的新标签打开流程使用原链接地址，不假设触屏设备有中键。
                const actualHref = await learningLink.getAttribute('href');
                if (!actualHref) throw new Error('学习页链接缺少 href');
                learningPage = await context.newPage();
                await learningPage.goto(actualHref, { waitUntil: 'domcontentloaded' });
            } else {
                [learningPage] = await Promise.all([
                    context.waitForEvent('page'),
                    learningLink.click({ button: 'middle' }),
                ]);
            }
            await learningPage.bringToFront();
            await expect(learningPage).toHaveURL(
                (url) => url.pathname === '/learning' && url.search === `?lang=${source}`,
            );
            const learningContent = learningPage.getByTestId('learning-page');
            await expect(learningContent).toHaveCount(1);
            await expect(learningContent).toBeVisible();
            const brandLink = learningPage.getByTestId('navbar-home-link');
            await expect(brandLink).toHaveCount(1);
            await expect(brandLink).toHaveAttribute('href', sourceUrl);

            if (mobile) {
                const toggle = learningPage.getByTestId('navbar-mobile-menu-button');
                await expect(toggle).toHaveCount(1);
                await toggle.click();
                await expect(learningPage.getByTestId('navbar-mobile-menu')).toBeVisible();
            }
            const targetControls = mobile ? learningPage.getByTestId('navbar-mobile-menu') : learningPage;
            const targetOption = targetControls.getByTestId(`language-option-${source}`);
            await expect(targetOption).toHaveCount(1);
            await expect(targetOption).toHaveAttribute('aria-pressed', 'true');
        });
    });
}
