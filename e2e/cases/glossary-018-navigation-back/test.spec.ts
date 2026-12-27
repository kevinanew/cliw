import { expect, test, type Page } from '@playwright/test';

// 只测视口内分组里的词条，避免强制浏览器提前排版远处的虚拟分组。
async function middleTerm(page: Page) {
    return page.evaluate(() => {
        const groups = Array.from(document.querySelectorAll('[data-glossary-group]')).filter((group) => {
            const box = group.getBoundingClientRect();
            return box.top < innerHeight && box.bottom > 0;
        });
        const links = groups.flatMap((group) => Array.from(group.querySelectorAll('a[data-testid^="glossary-term-"]')));
        return links.map((link) => {
            const { top, height } = link.getBoundingClientRect();
            return { id: link.getAttribute('data-testid'), distance: Math.abs(top + height / 2 - innerHeight / 2) };
        }).sort((a, b) => a.distance - b.distance)[0]?.id;
    });
}

for (const lang of ['zh', 'zh-TW', 'en']) {
    for (const destination of ['学习页', '词条详情']) {
        test(`GLOSSARY-018: ${lang} 从${destination}后退时恢复原可见词条和字母索引`, async ({ page }, testInfo) => {
            const mobile = testInfo.project.name === 'mobile';
            await page.setViewportSize(mobile ? { width: 412, height: 915 } : { width: 1280, height: 600 });
            const url = `/glossary?lang=${lang}`;
            await page.goto(url, { waitUntil: 'domcontentloaded' });
            await expect(page.getByTestId('glossary-group-Z')).toBeAttached();
            await page.waitForLoadState('networkidle');
            await page.evaluate(() => window.scrollTo({ top: 3000, behavior: 'instant' }));
            await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(2000);
            // 等待字体、懒布局和索引的滚动回调结束后再选取锚点。
            await page.evaluate(async () => {
                await document.fonts.ready;
                await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
            });
            const id = await middleTerm(page);
            expect(id).toBeTruthy();
            const term = page.getByTestId(id!);
            await expect(term).toBeInViewport();

            if (destination === '词条详情') {
                await term.click();
                await expect(page.getByTestId('definition-term-name')).toBeVisible();
            } else {
                if (mobile) await page.getByTestId('navbar-mobile-menu-button').click();
                await page.getByTestId(mobile ? 'navbar-mobile-menu-item-navbar_learning' : 'navbar-link-navbar_learning').click();
                await expect(page.getByTestId('learning-page')).toBeVisible();
            }
            await page.goBack();
            await expect(page).toHaveURL(url);
            await expect(page.getByTestId('glossary-group-Z')).toBeAttached();
            await page.waitForLoadState('networkidle');
            // 比较阅读位置和当下处于索引条下方的分组，不把离开前可能已滞后的高亮当作正确答案。
            await expect.poll(async () => term.evaluate((link) => {
                const box = link.getBoundingClientRect();
                const top = document.querySelector('[data-testid="glossary-sticky-index"]')!.getBoundingClientRect().bottom;
                const active = document.querySelector('[data-testid^="glossary-letter-"][aria-current="true"]');
                const group = document.querySelector(`[data-glossary-group="${active?.textContent}"]`);
                const bounds = group?.getBoundingClientRect();
                return {
                    termVisible: box.top >= top && box.bottom <= innerHeight && box.height > 0,
                    activeGroupVisible: !!bounds && bounds.top < innerHeight && bounds.bottom > top,
                };
            }), { timeout: 3000, message: `检查离开前的 ${id} 和返回后的高亮分组` })
                .toEqual({ termVisible: true, activeGroupVisible: true });
        });
    }
}
