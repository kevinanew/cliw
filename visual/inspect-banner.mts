import { strict as assert } from 'node:assert';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';

// 沿用原有 Linux 作业实际生成的失败截图，绝不把页面、报告、网络或跟踪数据作为附件。
const locale = process.env.VISUAL_LOCALES;
assert.ok(locale && ['zh', 'zh-TW', 'en'].includes(locale));
const key = locale + '-desktop-h5-laiwanpai-com';
const result = 'test-results/visual-visual-regression-' + key + '/' + key;
const paths = ['snapshots/' + key + '.png', result + '-actual.png', result + '-diff.png'];
const browser = await chromium.launch();
try {
    const context = await browser.newContext({ offline: true });
    try {
        const page = await context.newPage();
        await page.goto(pathToFileURL(paths[0]).href);
        const report = await page.evaluate(async (images) => {
            async function open(data: string) {
                const img = new Image();
                img.src = 'data:image/png;base64,' + data;
                await img.decode();
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d')!;
                ctx.drawImage(img, 0, 0);
                return ctx;
            }
            const [previous, current, diff] = await Promise.all(images.map(open));
            const { width, height } = current.canvas;
            if (width !== 1440 || [previous, diff].some(item => item.canvas.width !== width || item.canvas.height !== height))
                throw new Error('整页尺寸发生变化');
            const oldPixels = previous.getImageData(0, 0, width, height);
            const pixels = current.getImageData(0, 0, width, height);
            // 只允许横幅矩形内的差异。校验整页每个通道，拒绝其他区域的变化。
            let outside = 0;
            for (let offset = 0; offset < pixels.data.length; offset++) {
                const index = Math.floor(offset / 4);
                const x = index % width;
                const y = Math.floor(index / width);
                if (x >= 120 && x < 1320 && y >= 72 && y < 352) continue;
                if (oldPixels.data[offset] !== pixels.data[offset]) outside++;
            }
            if (outside) throw new Error('横幅外存在差异，通道数 ' + outside);
            function crop(ctx: CanvasRenderingContext2D) {
                const region = document.createElement('canvas');
                region.width = 1200;
                region.height = 280;
                region.getContext('2d')!.putImageData(ctx.getImageData(120, 72, 1200, 280), 0, 0);
                return region.toDataURL().split(',')[1];
            }
            const digest = await crypto.subtle.digest('SHA-256', pixels.data);
            const rgba256 = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
            return { width, height, outside, rgba256, image: crop(current), difference: crop(diff) };
        }, paths.map(filename => readFileSync(filename).toString('base64')));
        // 截图完整文件的校验值便于严格核对；附件只保留已公开横幅范围。
        const { createHash } = await import('node:crypto');
        const { image, difference, ...geometry } = report;
        const summary = { locale, ...geometry, sha256: createHash('sha256').update(readFileSync(paths[1])).digest('hex') };
        console.log(summary);
        mkdirSync('verified');
        writeFileSync('verified/banner.png', Buffer.from(image, 'base64'));
        writeFileSync('verified/difference.png', Buffer.from(difference, 'base64'));
        writeFileSync('verified/summary.json', JSON.stringify(summary));
    } finally {
        await context.close();
    }
} finally {
    await browser.close();
}
