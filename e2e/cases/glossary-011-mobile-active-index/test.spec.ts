import { expect, test } from '@playwright/test';

for (const language of ['zh', 'zh-TW', 'en']) {
    test(`GLOSSARY-011: ${language} 窄屏纵向滚动到底后高亮字母完整可见`, async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'mobile', '回归窄屏横向索引');
        const lastGroup = page.getByTestId('glossary-group-Z');
        const lastLetter = page.getByTestId('glossary-letter-Z');

        await test.step('打开术语表并确认 Z 组和索引存在', async () => {
            await page.goto(`/glossary?lang=${language}`, { waitUntil: 'domcontentloaded' });
            await expect(lastGroup).toHaveCount(1);
            await expect(lastLetter).toHaveCount(1);
            await expect(lastLetter).toBeEnabled();
        });

        await test.step('纵向滚动到真实页底', async () => {
            // 与 GLOSSARY-009 一样，词条虚拟布局更新后页底高度可能发生变化。
            await expect.poll(async () => {
                await page.keyboard.press('End');
                return lastGroup.evaluate((group) => {
                    const bounds = group.getBoundingClientRect();
                    return {
                        atBottom: document.documentElement.scrollHeight - innerHeight - scrollY <= 1,
                        lastGroupVisible: bounds.top < innerHeight && bounds.bottom > 0,
                    };
                });
            }).toEqual({ atBottom: true, lastGroupVisible: true });
            await expect(lastLetter).toHaveAttribute('aria-current', 'true');
        });

        await test.step('无需横向翻页即可看到当前高亮字母 Z', async () => {
            await expect(lastLetter, '当前高亮字母应完整位于可见索引区域').toBeInViewport({ ratio: 1 });
        });
    });
}
