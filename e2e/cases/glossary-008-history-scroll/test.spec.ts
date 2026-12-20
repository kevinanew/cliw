import { expect, test } from '@playwright/test';

test('GLOSSARY-008: 浏览器后退恢复英文术语表底部位置', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', '原始缺陷发生在桌面视口，使用 End 键复现');
    test.skip(process.env.REPRO_GLOSSARY_SCROLL !== '1', '待官网修复 ac-gp/laiwan_io_web#1811 后纳入默认验证');
    await page.goto('/glossary?lang=en', { waitUntil: 'domcontentloaded' });
    const term = page.getByTestId('glossary-term-zgame');
    await expect(term).toHaveCount(1);
    await page.keyboard.press('End');
    await expect(term).toBeInViewport();
    await term.click();
    await expect(page.getByTestId('definition-term-name')).toHaveText('Z-game', { ignoreCase: true });
    await page.goBack();
    await expect(page).toHaveURL(/\/glossary\?lang=en$/);
    await expect(term).toBeInViewport();
});
