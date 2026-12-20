import { expect, test } from '@playwright/test';

test('GLOSSARY-009: 英文术语列表滚动到底后高亮可见字母组', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', '原始缺陷发生在桌面视口，使用 End 键复现');
    test.skip(process.env.REPRO_GLOSSARY_BOTTOM !== '1', '待官网修复 ac-gp/laiwan_io_web#1820 后纳入默认验证');
    await page.goto('/glossary?lang=en', { waitUntil: 'domcontentloaded' });
    const lastTerm = page.getByTestId('glossary-term-zgame');
    await expect(lastTerm).toHaveCount(1);
    await page.keyboard.press('End');
    await expect(lastTerm).toBeInViewport();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY)).toBeLessThanOrEqual(1);
    const activeLetter = page.locator('[data-testid^="glossary-letter-"][aria-current="true"]');
    await expect(activeLetter).toHaveAttribute('data-testid', /^glossary-letter-[VWZ]$/);
});
