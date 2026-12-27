import { expect, test } from '@playwright/test';

const languages = [
    { language: 'en', subtitle: '(Supports Android)' },
    { language: 'zh', subtitle: '(支持安卓)' },
    { language: 'zh-TW', subtitle: '(支援安卓)' },
];

for (const { language, subtitle } of languages) {
    for (const width of [320, 344, 360]) {
        test(`HOME-017 ${language} ${width} px 安卓下载图标不遮挡副标题`, async ({ page }, testInfo) => {
            test.skip(testInfo.project.name !== 'mobile', '此案例覆盖触屏移动首页');
            await page.setViewportSize({ width, height: 640 });
            await page.goto(`/?lang=${language === 'en' ? 'zh' : language}`, { waitUntil: 'domcontentloaded' });

            const text = page.getByTestId('download-button-icon-subtitle');
            if (language === 'en') {
                await expect(text).toHaveText('(支持安卓)');
                await page.getByRole('banner').getByRole('button', { name: '展开导航' }).tap();
                await page.getByRole('button', { name: 'EN', exact: true }).tap();
            }
            await expect(text).toHaveText(subtitle);
            await expect(text).toBeVisible();
            const icon = page.getByTestId('download-button-icon-image');
            await expect(icon).toBeVisible();
            await icon.evaluate(async (el: HTMLImageElement) => {
                await el.decode();
                await document.fonts.ready;
            });

            // 文本容器可以留有空白，只比较实际文字行和图标在同一高度覆盖的区域。
            const gap = await text.evaluate((element) => {
                const image = document.querySelector('[data-testid="download-button-icon-image"]');
                if (!image) throw new Error('未找到安卓下载图标');
                const iconBounds = image.getBoundingClientRect();
                const range = document.createRange();
                range.selectNodeContents(element);
                const lines = Array.from(range.getClientRects()).filter((rect) => rect.width > 0 && rect.height > 0);
                if (!lines.length) throw new Error('下载副标题没有可见文字行');
                const gaps = lines
                    .filter((rect) => rect.bottom > iconBounds.top && rect.top < iconBounds.bottom)
                    .map((rect) => Math.max(rect.left - iconBounds.right, iconBounds.left - rect.right));
                return gaps.length ? Math.min(...gaps) : 0;
            });
            const build = await page.locator('meta[name="build-version"]').getAttribute('content');
            console.log('HOME-017 实际构建', build, { language, width, gap });
            expect(gap, `${width} px 时图标与「${subtitle}」的间距应非负`).toBeGreaterThanOrEqual(0);
        });
    }
}
