# HOME-017 窄屏安卓下载副标题

[官网问题 ac-gp/laiwan_io_web#2342](https://github.com/ac-gp/laiwan_io_web/issues/2342) 的修复前独立复现。用现有移动 Chromium 匿名访问已部署的 HTTPS 首页，使用真实页面和静态资源。

## 步骤和预期

1. 分别以 320、344、360 CSS 像素宽和 640 CSS 像素高打开首页。英文场景从简体中文首页展开导航并点击 EN，简繁对照直接打开对应版本。
2. 核对安卓下载图标和对应语言的完整副标题，等待图片和字体加载完毕。
3. 在相同高度比较副标题文字行和图标的水平间距。预期间距非负，标题和图标互不遮挡。

使用 `download-button-icon-image` 和 `download-button-icon-subtitle` 定位。通过浏览器 Range 获取每行文字的渲染位置，排除文字容器的空白。失败截图只留在本地测试报告中。

## 单独复现

在 `e2e/` 配置 `E2E_BASE_URL` 指向 Staging 后运行。

```sh
pnpm exec playwright test --config cases/home-017-android-subtitle/android.repro.config.ts --workers 3
```

当前独立配置只运行上述九项。现有的默认配置继续发现 `test.spec.ts` 和 `test.spec.js`。修复通过实站复测后再接入默认回归。
