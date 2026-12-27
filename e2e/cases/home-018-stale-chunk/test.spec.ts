import { expect, test, type Request } from '@playwright/test';

// 超过分块两次退避重试的合计时间（300 ms + 600 ms）。
const recoveryQuietMs = 1_200;

let fallback: { body: Buffer; contentType: string; status: number };

// 只读取得目标站处理已淘汰分块的实际响应，每个工作进程复用同一份。
test.beforeAll(async ({ request }) => {
    const response = await request.get('/assets/learning.00000000.js', { maxRedirects: 0 });
    const contentType = response.headers()['content-type'] ?? '';
    expect([200, 404, 410]).toContain(response.status());
    if (response.ok()) expect(contentType).toContain('javascript');
    fallback = { status: response.status(), contentType, body: await response.body() };
});

for (const lang of ['zh', 'zh-TW', 'en']) {
    for (const chunk of ['learning', 'tutorial']) {
        for (const persistent of [false, true]) {
            const scenario = persistent ? '持续缺失' : '首次缺失后恢复';
            test(`HOME-018: ${lang} ${chunk} ${scenario}时最多自动刷新一次`, async ({ page, baseURL }, testInfo) => {
                test.skip(testInfo.project.name !== 'desktop', '复用原报告的桌面视口');
                await page.setViewportSize({ width: 1280, height: 600 });
                const home = chunk === 'learning';
                const origin = new URL(baseURL!).origin;
                let documents = 0;
                let failures = 0;
                let recovered = false;
                const chunkPath = new RegExp(`^/assets/${chunk}\\.[a-f0-9]+\\.js$`);
                // 只跟踪本次恢复相关的请求。无关的后台连接不影响页面是否可用。
                const pending = new Set<Request>();
                let lastCompletion = 0;
                const finishRequest = (request: Request) => {
                    if (pending.delete(request)) lastCompletion = performance.now();
                };
                page.on('requestfinished', finishRequest);
                page.on('requestfailed', finishRequest);
                await page.route('**/*', async (route) => {
                    const request = route.request();
                    const url = new URL(request.url());
                    if (url.origin !== origin) return route.continue();
                    const mainDocument = request.isNavigationRequest() && request.frame() === page.mainFrame();
                    const targetChunk = chunkPath.test(url.pathname);
                    if (mainDocument || targetChunk) pending.add(request);
                    if (mainDocument) {
                        // 记录首次文档加一次重试。第三次请求在浏览器本地结束，不让异常页面持续请求。
                        documents += 1;
                        if (documents > 2) return route.fulfill({ status: 204 });
                    }
                    if (targetChunk && !recovered && (persistent || failures === 0)) {
                        failures += 1;
                        return route.fulfill(fallback);
                    }
                    return route.continue();
                });

                await page.goto(`${home ? '/' : '/tutorial'}?lang=${lang}`, { waitUntil: 'commit' });
                await expect.poll(() => failures).toBeGreaterThan(0);
                // 请求结束后仍观察完整的重试窗口。若有第三份文档，立即交给下方次数断言。
                await expect.poll(async () => {
                    if (documents > 2) return true;
                    if (pending.size || performance.now() - lastCompletion < recoveryQuietMs) return false;
                    if (home) return failures >= 1 && await page.getByTestId('home-title').isVisible();
                    const target = persistent ? 'route-load-retry' : 'tutorial-step-one';
                    return page.getByTestId(target).isVisible();
                }).toBe(true);
                expect(documents, '只允许首次文档和一次自动恢复').toBeLessThanOrEqual(2);

                // 首页的后台预取不应破坏首页。真正进入受影响的路由时才需要显示重试入口。
                if (home) {
                    await expect(page.getByTestId('home-title')).toBeVisible();
                    await page.getByTestId('navbar-link-navbar_learning').click();
                }
                if (persistent) {
                    await expect(page.getByTestId('route-load-error')).toBeVisible();
                    expect(documents).toBeLessThanOrEqual(2);
                    recovered = true;
                    await page.getByTestId('route-load-retry').click();
                }
                await expect(page.getByTestId(home ? 'learning-page' : 'tutorial-step-one')).toBeVisible();
                await expect(page.getByTestId('route-load-error')).toHaveCount(0);
                expect(documents).toBeLessThanOrEqual(2);
            });
        }
    }
}
