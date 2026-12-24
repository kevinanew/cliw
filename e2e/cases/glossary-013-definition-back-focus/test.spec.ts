const { expect, test } = require('@playwright/test');

// 缺陷修复部署前本用例预期失败，默认 CI 跳过；设置 REPRO_BUGS=1 单独运行。
test.skip(process.env.REPRO_BUGS !== '1', '缺陷复现用例：设置 REPRO_BUGS=1 后单独运行');
test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', '视口在用例内固定，只需运行一个 project');
});

const details = [
    { language: 'zh', from: '/glossary/zh/dichichengbaibi', to: /\/glossary\/zh\/zhifu/, name: '支付' },
    { language: 'zh-TW', from: '/glossary/zh-TW/dichichengbaibi', to: /\/glossary\/zh-TW\/zhifu/, name: '支付' },
    { language: 'en', from: '/glossary/en/potodds', to: /\/glossary\/en\/range/, name: 'range' },
];

for (const { language, from, to, name } of details) {
    test(`GLOSSARY-013 ${language} 详情互跳后退恢复正文链接焦点`, async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(`${from}?lang=${language}`);
        // 正文内联链接由词条内容生成，没有单独的 data-testid，在正文容器内按链接名称定位。
        const link = page.getByTestId('definition-body').getByRole('link', { name, exact: true }).last();

        await test.step('键盘打开正文关联词条', async () => {
            await link.focus();
            await expect(link).toBeFocused();
            await page.keyboard.press('Enter');
            await expect(page).toHaveURL(to);
            // 等目标词条渲染完成再后退，避免在路由切换中途操作。
            await expect(page.getByTestId('definition-term-name')).toContainText(new RegExp(name, 'i'));
            await page.waitForLoadState('networkidle');
        });

        await test.step('浏览器后退后焦点回到原链接', async () => {
            await page.goBack();
            await expect(page).toHaveURL(new RegExp(`${from}(\\?|$)`));
            await expect(link).toBeInViewport();
            await expect(link).toBeFocused();
        });
    });
}
