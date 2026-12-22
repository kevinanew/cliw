# HOME-011：iOS 下载弹窗教程跨标签页保留来源语言

## 目的

同一浏览器的另一标签更新共享语言 Cookie 后，从原首页 iOS 下载弹窗打开新标签，教程保持来源页面语言。

## 前置条件

- 优先级：P1
- 入口：`/?lang=en`、`/?lang=zh`、`/?lang=zh-TW`
- 视口：桌面 1440×900、手机 390×844
- 语言：英语、简体中文、繁体中文
- 账号与数据：公开页面，每个测试使用独立浏览器上下文，不模拟网络请求

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 标签页 A 打开指定语言首页及 iOS 下载弹窗 | 下载教程入口可见 |
| 2 | 同一浏览器标签页 B 打开首页并切换另一语言 | 地址栏及共享 language Cookie 更新 |
| 3 | 返回 A，从原弹窗教程入口打开新标签（桌面真实中键，手机实际 href） | 教程实际加载，路径、语言参数、入口 href 与语言按钮状态保持来源语言 |

检查 en→zh、zh→zh-TW、zh-TW→en 三组。

## 定位契约

- `ios-download-trigger`、`ios-download-modal-tutorial-link`
- 首页：`navbar-mobile-menu-button`、`navbar-mobile-menu`
- 教程：`mobile-nav-menu-button`、`mobile-drawer-content`
- `language-option-en`、`language-option-zh`、`language-option-zh-TW`
- `tutorial-step-one`

## 关联问题与执行命令

关联 ac-gp/laiwan_io_web#2133，独立反馈 PR #303 已保留原有失败测试。普通左键打开的导航及返回流程由 HOME-005 检查。手机使用实际 href 新开浏览器标签页，无需模拟特定手机浏览器的长按菜单手势。

已纳入默认功能测试。在 `e2e/` 安装依赖后独立运行：

```sh
E2E_BASE_URL="$TARGET_URL" pnpm run e2e:functional home-011-cross-tab-ios-tutorial-language/test.spec.ts
```
