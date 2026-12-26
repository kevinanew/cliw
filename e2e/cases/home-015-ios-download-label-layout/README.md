# HOME-015：首页窄屏 App Store 下载标题排版

## 目的

验证窄屏上的 App Store 下载标题保持「下载」「下載」或「download」整词，标题文字与苹果图标均清晰可辨。

## 前置条件

- 优先级 P2
- 入口 `/?lang=<语言代码>`
- 手机视口 320 × 700 和 360 × 700 CSS 像素，使用现有 Chromium mobile project
- 简体中文 `zh`、繁体中文 `zh-TW`、英文 `en`
- 匿名访问已部署的 HTTPS 页面，使用真实页面与静态资源

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 以指定语言打开首页 | 首页与 App Store 下载按钮各出现一次，按钮内显示当前语言的标题 |
| 2 | 调整为 320 px，等待字体和按钮图标准备好 | 目标词中的字形在同一行，标题与图标不重叠 |
| 3 | 调整为 360 px，重复测量 | 目标词和图标满足同一判据 |

测试在唯一的 iOS 按钮内读取实际标题字形与装饰图片的位置。字形纵向位置相差小于 1 CSS 像素视为同一行。当字形与图标高度相交时，水平间距须大于或等于 0。英文标题可以在单词之间换行。

## 定位契约

| 业务目标 | data-testid | 状态 |
| --- | --- | --- |
| 首页标题 | `home-title` | 已确认 |
| iOS 下载按钮 | `ios-download-trigger` | 已确认 |

## 运行

```sh
cd e2e
pnpm run e2e:functional home-015-ios-download-label-layout/test.spec.ts --project=mobile --workers=1
```

安装要求、`E2E_BASE_URL` 和默认 CI 入口见 [浏览器测试案例](../README.md)。

## 关联问题

- [官网 Issue #2207](https://github.com/ac-gp/laiwan_io_web/issues/2207)
- [CLIW 反馈 PR #330](https://github.com/kevinanew/cliw/pull/330)
