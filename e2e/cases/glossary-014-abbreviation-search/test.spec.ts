import { test, expect } from '@playwright/test';

// 缺陷修复部署并验证通过前，默认 CI 跳过本用例。
test.skip(!process.env.REPRO_BUGS, 'ac-gp/laiwan_io_web#2175 修复前仅用于复现');

const slugs = {
    en: { UTG: 'underthegun', MTT: 'multitabletournament', SPR: 'stacktopotratio', SB: 'smallblind' },
    chinese: { UTG: 'qiangkouwei', MTT: 'duozhuodingshibisai', SPR: 'choumayudichibi', SB: 'xiaomangzhu' },
};

for (const language of ['zh', 'zh-TW', 'en']) {
    test(`GLOSSARY-014 ${language} 按公开缩写搜索命中对应词条`, async ({ page }, testInfo) => {
        const input = page.getByTestId(
            testInfo.project.name === 'mobile' ? 'glossary-mobile-search-input' : 'glossary-search-input',
        );

        await test.step('打开术语表', async () => {
            await page.goto(`/glossary?lang=${language}`, { waitUntil: 'domcontentloaded' });
            await expect(page.getByTestId('glossary-count')).toHaveCount(1);
            await expect(page.getByTestId(/^glossary-term-name-/).first()).toBeAttached();
        });

        for (const [query, slug] of Object.entries(language === 'en' ? slugs.en : slugs.chinese)) {
            await test.step(`搜索 ${query}`, async () => {
                await input.fill(query);
                await expect(page.getByTestId('glossary-page')).toHaveAttribute('data-searching', 'true');
                await expect.soft(page.getByTestId(`glossary-term-${slug}`)).toHaveCount(1);
                // 缩写按整词匹配，不应带出大量无关词条。
                expect.soft(await page.getByTestId(/^glossary-term-name-/).count()).toBeLessThan(10);
            });
        }
    });
}
