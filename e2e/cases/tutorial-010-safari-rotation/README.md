# TUTORIAL-010 触屏浏览器转屏保持 Safari 小节

## 目的

验证在 H5 教程点按 Safari 入口并转横屏后，小节标题仍完整显示在固定导航下方。

## 条件

- 匿名访问 Web Staging，使用 Playwright 默认移动项目的触屏 Chromium。
- 在 `laiwan-life` 和 `laiwanpai-com` 两个教程入口分别验证简体中文、繁体中文及英文。
- 竖屏 390 × 844，横屏 844 × 390。

## 步骤与预期

1. 在竖屏点按唯一的 `#h5-safari` 入口。网址包含该片段，标题完整显示在固定导航下方，并与滚动锚点偏移最多相差 1 CSS 像素。
2. 将同一视口切换为横屏，等待布局更新。网址保留相同片段，标题仍满足同样的可见性和对齐条件。

## 定位契约

| 界面元素 | `data-testid` | 验证 |
| --- | --- | --- |
| Safari 入口 | `h5-tutorial-safari-link` | 唯一，链接目标为 `#h5-safari` |
| Safari 标题 | `h5-tutorial-safari-title` | 唯一，片段目标 ID 为 `h5-safari` |
| 固定导航 | `navbar` | 唯一，底边用于核对标题是否被遮挡 |

## 运行

从 `e2e/` 使用默认功能测试配置。`STAGING_BASE_URL` 为授权访问的 HTTPS 站点根地址。

```sh
E2E_BASE_URL="$STAGING_BASE_URL" pnpm run e2e:functional tutorial-010-safari-rotation --project mobile
```

默认 CI 在移动项目执行两入口、三语言共六项，桌面项目跳过这六项。

## 关联问题

原构建 `b8a7c55` 的两条英文教程转屏后，标题区域为 y = 8.8125–29.8125 CSS px，被底边位于 y = 72 px 的页头完全覆盖。简中和繁中的标题仍可见，但顶部移至 y = 102.65625 px，偏离 88 px 的锚点偏移。独立反馈的六项用例均在转屏后失败。

[官网 Issue #2472](https://github.com/ac-gp/laiwan_io_web/issues/2472) · [独立反馈 PR #373](https://github.com/kevinanew/cliw/pull/373) · [官网修复 PR #2473](https://github.com/ac-gp/laiwan_io_web/pull/2473)
