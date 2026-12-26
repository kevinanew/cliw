# HOME-016：手机首页下载按钮副标题字号

## 目的

验证 iOS 和安卓下载按钮的副标题字号与同页网页版按钮一致，并覆盖简体、繁体与英文。

## 前置条件

- 优先级 P2
- 入口 `/?lang=<语言代码>`
- 手机视口 390 × 844 及样式断点 800 × 844 CSS 像素，使用现有 Chromium mobile project
- 英文 `en`、简体中文 `zh`、繁体中文 `zh-TW`
- 匿名访问已部署的 HTTPS 页面，使用真实页面与静态资源

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 以指定语言打开首页 | iOS 下载、安卓下载和 Laiwan Life 网页版按钮的副标题出现 |
| 2 | 在 390 px 读取渲染后的 CSS 字号 | 网页版副标题为 10 CSS 像素，iOS 和安卓副标题与其一致 |
| 3 | 把视口调整到 800 px 后重新测量 | 三个副标题保持同一字号 |

在唯一的 iOS 下载按钮内，按当前语言的副标题文本读取计算样式。网页版对照使用 Laiwan Life 按钮，避免两个网页入口的相同副标题造成重复匹配。

## 定位契约

| 业务目标 | data-testid | 状态 |
| --- | --- | --- |
| 首页标题 | `home-title` | 已确认 |
| iOS 下载按钮 | `ios-download-trigger` | 已确认 |
| 安卓下载副标题 | `download-button-icon-subtitle` | 已确认 |
| Laiwan Life 网页版按钮与其副标题 | `h5-play-link-laiwan-life` 内的 `h5-button-subtitle` | 已确认 |

## 运行

```sh
cd e2e
pnpm run e2e:functional home-016-store-subtitle-font/test.spec.ts --project=mobile --workers=1
```

安装要求、`E2E_BASE_URL` 和默认 CI 入口见 [浏览器测试案例](../README.md)。

## 关联问题

- [官网 Issue #2208](https://github.com/ac-gp/laiwan_io_web/issues/2208)
- [CLIW 反馈 PR #331](https://github.com/kevinanew/cliw/pull/331)
