import { expect, test } from '@playwright/test';

test('GLOSSARY-009: 英文术语列表滚动到底后高亮可见字母组', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', '原始缺陷发生在桌面视口，使用 End 键复现');
    await page.goto('/glossary?lang=en', { waitUntil: 'domcontentloaded' });
    const lastTerm = page.getByTestId('glossary-term-zgame');
    await expect(lastTerm).toHaveCount(1);
    // 视口外分组使用估算高度，滚动时会重新排版；需以当前真实页底为目标。
    await expect.poll(async () => {
        await page.keyboard.press('End');
        return lastTerm.evaluate((term) => {
            const bounds = term.getBoundingClientRect();
            return {
                atBottom: document.documentElement.scrollHeight - innerHeight - scrollY <= 1,
                lastTermVisible: bounds.top < innerHeight && bounds.bottom > 0,
            };
        });
    }).toEqual({ atBottom: true, lastTermVisible: true });
    await expect(lastTerm).toBeInViewport();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY)).toBeLessThanOrEqual(1);
    const activeLetter = page.locator('[data-testid^="glossary-letter-"][aria-current="true"]');
    await expect(activeLetter).toHaveAttribute('data-testid', /^glossary-letter-[VWZ]$/);
});
