import { test, expect } from '@playwright/test';

test('GLOSSARY-008: 窄屏术语表只显示一处统计并保留搜索计数', {
    tag: '@staging-pending',
}, async ({ page }) => {
    const introStats = page.getByTestId('glossary-stats');
    const indexCount = page.getByTestId('glossary-count');
    const search = page.getByTestId('glossary-mobile-search-input');

    await test.step('在 320 × 700 视口打开英文德州扑克术语表', async () => {
        await page.setViewportSize({ width: 320, height: 700 });
        await page.goto('/glossary?lang=en', { waitUntil: 'domcontentloaded' });
        await expect(search).toHaveCount(1);
        await expect(search).toHaveValue('');
        await expect(indexCount).toHaveCount(1);
        await expect(indexCount).toHaveText(/^[1-9]\d* terms · [1-9]\d* groups$/);
    });

    await test.step('字母索引上方显示总数，简介中的统计隐藏', async () => {
        await expect(indexCount).toBeVisible();
        await expect(introStats).toHaveCount(1);
        await expect(introStats, '简介中的重复统计应隐藏').toBeHidden();
    });

    await test.step('搜索 pot 后，索引上方显示匹配数', async () => {
        await search.fill('pot');
        await expect(indexCount).toBeVisible();
        await expect(indexCount).toHaveText(/^[1-9]\d* of [1-9]\d* matched$/);
    });
});
