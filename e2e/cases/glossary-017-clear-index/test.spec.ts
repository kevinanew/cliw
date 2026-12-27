import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ mode: 'parallel' });

const nextLetters = { en: 'Show later letters', zh: '显示后面的字母', 'zh-TW': '顯示後面的字母' };

async function jumpToZ(page: Page, nextLabel: string, mobile: boolean) {
    const end = page.getByTestId('glossary-letter-Z');
    if (mobile) {
        const next = page.getByRole('button', { name: nextLabel });
        for (let n = 0; n < 10; n++) {
            // 翻到末页后，索引位置可能已更新而右箭头的禁用状态仍在等待滚动事件。
            const atEnd = await end.evaluate((el) => el.getBoundingClientRect().right <= el.parentElement!.getBoundingClientRect().right);
            if (atEnd) break;
            const left = await end.evaluate((el) => el.getBoundingClientRect().left);
            await next.click();
            await expect.poll(() => end.evaluate((el) => el.getBoundingClientRect().left)).toBeLessThan(left);
        }
        await expect(end).toBeInViewport({ ratio: 1 });
    }
    await end.click();
    await expect(page.getByTestId('glossary-group-Z')).toBeInViewport();
    await expect(end).toHaveAttribute('aria-current', 'true');
}

for (const [language, nextLabel] of Object.entries(nextLetters)) {
    for (const [width, height] of [[320, 420], [740, 330], [390, 844], [1024, 540]]) {
        const mobile = width <= 769;
        const platform = mobile ? '移动端' : '桌面';
        test(`GLOSSARY-017 ${platform} ${language} ${width}×${height} 跳 Z 后清空搜索应更新索引`, async ({ page }, testInfo) => {
            test.skip(testInfo.project.name !== (mobile ? 'mobile' : 'desktop'), '按视口分配触屏项目和桌面对照');
            await page.setViewportSize({ width, height });
            await page.goto(`/glossary?lang=${language}`);
            const items = page.getByTestId(/^glossary-item-/);
            const input = page.getByTestId(mobile ? 'glossary-mobile-search-input' : 'glossary-search-input');
            const letterB = page.getByTestId('glossary-letter-B');
            await expect(page.getByTestId('glossary-letter-Z')).toBeEnabled();
            const total = await items.count();
            expect(total).toBeGreaterThan(1);
            await jumpToZ(page, nextLabel, mobile);

            // 整词输入触发一次列表重排，逐键输入会先出现多次不同的筛选结果。
            await input.click();
            await input.fill('bad beat');
            await expect(items).toHaveCount(1);
            await expect(letterB).toHaveAttribute('aria-current', 'true');
            await expect(input).toBeFocused();
            await page.keyboard.press('ControlOrMeta+a');
            await page.keyboard.press('Backspace');
            await expect(input).toHaveValue('');
            await expect(items).toHaveCount(total);
            await expect(page).toHaveURL((url) => !url.searchParams.has('q'));
            if (mobile) await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);

            console.log('GLOSSARY-017 真实页面清空后的索引', await letterB.evaluate((letter) => ({
                build: document.querySelector('meta[name="build-version"]')?.getAttribute('content'),
                y: scrollY,
                bTop: document.querySelector('[data-testid="glossary-group-B"]')?.getBoundingClientRect().top,
                current: letter.getAttribute('aria-current'),
                background: getComputedStyle(letter).backgroundColor,
            })));
            await expect(letterB, '清空搜索后 B 组不能继续高亮').not.toHaveAttribute('aria-current', 'true');
            if (!mobile) await expect(page.getByTestId('glossary-letter-A')).toHaveAttribute('aria-current', 'true');
        });
    }
}
