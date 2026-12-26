import { expect, test } from '@playwright/test';

const languages = [
    { code: 'zh', name: '简体中文' },
    { code: 'zh-TW', name: '繁体中文' },
    { code: 'en', name: '英文' },
];

const desktop = { width: 770, input: 'glossary-search-input' };
const mobile = { width: 769, input: 'glossary-mobile-search-input' };
const transitions = [
    { name: '宽屏切换到窄屏', from: desktop, to: mobile },
    { name: '窄屏切换到宽屏', from: mobile, to: desktop },
];

for (const language of languages) {
    for (const transition of transitions) {
        test(`GLOSSARY-015 ${language.name}术语表${transition.name}后继续输入搜索词`, async ({ page }) => {
            const originalInput = page.getByTestId(transition.from.input);
            const visibleInput = page.getByTestId(transition.to.input);

            await test.step('打开术语表并用键盘输入 flu', async () => {
                await page.setViewportSize({ width: transition.from.width, height: 750 });
                await page.goto(`/glossary?lang=${language.code}`, { waitUntil: 'domcontentloaded' });
                console.log('GLOSSARY-015 实际构建：', await page.locator('meta[name="build-version"]').getAttribute('content'));
                await expect(originalInput).toHaveCount(1);
                await expect(visibleInput).toHaveCount(1);
                await originalInput.click();
                await page.keyboard.type('flu');
                await expect(originalInput).toHaveValue('flu');
                await expect(originalInput).toBeFocused();
            });

            await test.step('跨越视口断点后保持查询和搜索框焦点', async () => {
                await page.setViewportSize({ width: transition.to.width, height: 750 });
                await expect(originalInput).toBeHidden();
                await expect(visibleInput).toBeVisible();
                await expect(visibleInput).toHaveValue('flu');
                await expect.soft(visibleInput, '切换布局后可见搜索框应保持焦点').toBeFocused({ timeout: 2000 });
            });

            await test.step('直接键入 sh 补全搜索词', async () => {
                await page.keyboard.type('sh');
                await expect(visibleInput, '不重新点击就应能把搜索词补全为 flush').toHaveValue('flush', { timeout: 2000 });
            });
        });
    }
}
