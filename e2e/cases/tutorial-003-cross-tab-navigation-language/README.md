# TUTORIAL-003：iOS 教程导航跨标签页保留来源语言

## 目的

同一浏览器另一标签更新共享语言 Cookie 后，从原 iOS 教程页打开首页、术语页或学习页的新标签时，目标页面应保留来源教程的语言。

## 前置条件

- 优先级：P1
- 入口：`/tutorial?lang=en`、`/tutorial?lang=zh-TW`、`/tutorial?lang=zh`
- 视口：桌面 1440×900、手机 390×844
- 账号与数据：公开 HTTPS 页面，每个测试使用独立上下文，真实请求，无模拟数据。

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 标签页 A 打开指定语言的教程，手机打开导航抽屉 | 导航及教程内容可见，来源语言被选中 |
| 2 | 在同一浏览器的标签页 B 打开另一语言的首页 | 共享 language Cookie 更新 |
| 3 | 返回 A，从导航链接新开目标页（桌面真实中键，手机使用真实 href） | 目标页面加载，路径与来源语言一致，入口 href 显式保留来源语言 |

检查 en→zh、zh-TW→en、zh→zh-TW 三个组合。手机使用链接真实地址模拟浏览器新标签导航。

## 定位契约

- `tutorial-step-one`、`language-option-*`
- `mobile-nav-menu-button`、`mobile-drawer-content`、`mobile-nav-link-*`
- `tutorial-nav-link-navbar_home_page`、`tutorial-nav-link-navbar_terminology_list`、`tutorial-nav-link-navbar_learning`
- `home-title`、`glossary-header`、`learning-page`

## 关联问题与复现命令

关联 ac-gp/laiwan_io_web#2135。修复前独立运行反馈案例，不加入默认功能测试。在 `e2e/` 安装依赖后执行：

```sh
E2E_BASE_URL="$TARGET_URL" pnpm exec playwright test --config cases/tutorial-003-cross-tab-navigation-language/feedback.config.ts
```

修复部署后将 `feedback.spec.ts` 改名为 `test.spec.ts`、删除独立配置，并同步更新 TUTORIAL-001 中旧的裸链接断言，然后以默认功能测试配置复测。
