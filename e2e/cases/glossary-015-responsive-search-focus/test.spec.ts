import { expect, test, type Locator, type Page } from '@playwright/test';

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

// 只向当前焦点发送按键，避免用定位器输入时自动聚焦，掩盖切换布局后的失焦。
async function typeSearch(page: Page, input: Locator, prefix: string, keys: string) {
    let query = prefix;
    for (const key of keys) {
        await page.keyboard.type(key, { delay: 100 });
        query += key;
        await expect(input, `输入后搜索词应为 ${query}`).toHaveValue(query);
        await expect(page).toHaveURL((url) => url.searchParams.get('q') === query);
    }
}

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
                await expect(page.getByTestId(/^glossary-term-name-/).first()).toBeAttached();
                await originalInput.click();
                await typeSearch(page, originalInput, '', 'flu');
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
                await typeSearch(page, visibleInput, 'flu', 'sh');
            });
        });
    }
}
