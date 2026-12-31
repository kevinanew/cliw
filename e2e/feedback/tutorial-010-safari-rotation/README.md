# H5 教程 Safari 小节横屏定位复现

在两条 H5 教程点击 `#h5-safari` 入口，从 390 × 844 竖屏切换到 844 × 390 横屏。用 Playwright 管理的 Chromium 模拟 iPhone 13 触屏。简体中文、繁体中文和英文验证同一个锚点及标题坐标。

```sh
cd e2e
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
E2E_BASE_URL="$STAGING_BASE_URL" pnpm exec playwright test \
  --config feedback/tutorial-010-safari-rotation/playwright.config.ts --workers 1
```

`STAGING_BASE_URL` 是授权访问的 HTTPS 站点根地址。本用例通过独立配置运行，默认功能 CI 仍按既有 `cases` 配置收集用例。

原构建 `b8a7c55` 的两条英文教程转屏后，标题区域为 y = 8.8125–29.8125 CSS px，完全被底边位于 y = 72 px 的页头覆盖。简中和繁中的标题仍可见，但顶部移动到 y = 102.65625 px，偏离 88 px 锚点偏移。六项均在转屏后的同一断言失败。归属 [官网 Issue #2472](https://github.com/ac-gp/laiwan_io_web/issues/2472)。
