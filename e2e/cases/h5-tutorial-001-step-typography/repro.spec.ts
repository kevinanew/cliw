import { expect, test } from '@playwright/test';

test('H5-TUTORIAL-001：英文安装教程两组步骤的字号和行高一致', async ({ page }) => {
    await page.setViewportSize({ width: 801, height: 700 });
    await page.goto('/h5-tutorial/laiwan-life?lang=en');

    const safariSteps = page.locator('#h5-safari + ol > li > h4');
    const androidSteps = page.locator('#h5-android + ol > li');
    await expect(safariSteps).toHaveCount(5);
    await expect(androidSteps).toHaveCount(3);
    await safariSteps.nth(3).scrollIntoViewIfNeeded();

    for (const [safariIndex, androidIndex] of [[3, 0], [4, 1]] as const) {
        const safariStep = safariSteps.nth(safariIndex);
        const androidTypography = await androidSteps.nth(androidIndex).evaluate((step) => {
            const { fontSize, lineHeight } = getComputedStyle(step);
            return { fontSize, lineHeight };
        });
        await expect(safariStep, `Safari 第 ${safariIndex + 1} 步的字号`).toHaveCSS(
            'font-size',
            androidTypography.fontSize,
        );
        await expect(safariStep, `Safari 第 ${safariIndex + 1} 步的行高`).toHaveCSS(
            'line-height',
            androidTypography.lineHeight,
        );
    }
});
