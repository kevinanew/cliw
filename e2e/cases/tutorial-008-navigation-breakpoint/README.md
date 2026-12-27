# TUTORIAL-008 iOS 教程导航跨断点保留键盘焦点

## 目的

用户通过 Tab 选中学习链接时改变窗口宽度，仍能通过 Enter 继续导航。

## 前置条件

- 使用 Chromium 桌面项目，打开 `/tutorial`，无需登录。
- 简体中文（`zh`）、繁体中文（`zh-TW`）、英文（`en`）分别验证四组视口，固定高度 520 px。每项记录页面 `build-version`。
- 先等待教程第一步加载。在 599 px 下点击菜单按钮打开抽屉，然后只用 Tab 将焦点移到学习链接。在 600 px 下直接用 Tab 聚焦学习链接。

## 步骤与预期

| 宽度变化 | 按 Enter 前的焦点 | 键盘操作 |
| --- | --- | --- |
| 599 → 600 px | 桌面学习链接 | Enter 进入学习页 |
| 600 → 599 px | 菜单按钮 | Enter 打开抽屉，Tab 移到学习链接，Enter 进入学习页 |
| 599 px 固定 | 抽屉学习链接 | Enter 进入学习页 |
| 600 px 固定 | 桌面学习链接 | Enter 进入学习页 |

变更宽度后不点击、不主动设置焦点。所有用例都要求地址为 `/learning`、`lang` 保持原语言、页面内容可见。

## 定位契约

- `tutorial-step-one` 标识教程内容就绪。
- `mobile-nav-menu-button`、`mobile-nav-link-learning` 和 `tutorial-nav-link-navbar_learning` 分别标识菜单按钮、抽屉学习链接和桌面学习链接。
- `learning-page` 标识学习页成功显示。

## 关联问题

- [官网 #2325](https://github.com/ac-gp/laiwan_io_web/issues/2325)
- [反馈 #351](https://github.com/kevinanew/cliw/pull/351)
- [官网修复 #2331](https://github.com/ac-gp/laiwan_io_web/pull/2331)

## 运行

在 `e2e/` 目录将 `E2E_BASE_URL` 设为授权的 Staging HTTPS 根地址。

```sh
pnpm run e2e:functional tutorial-008-navigation-breakpoint/test.spec.ts --project desktop
```
