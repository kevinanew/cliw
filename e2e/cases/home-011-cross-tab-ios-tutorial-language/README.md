# HOME-011：iOS 下载弹窗教程跨标签页保留来源语言

关联 ac-gp/laiwan_io_web#2133。桌面 Chrome 960×720，公开页面，无账号、无模拟请求，每组独立浏览器上下文。

1. 标签页 A 打开指定语言的首页，点击 iOS 下载入口并保留弹窗。
2. 同一浏览器的标签页 B 切换另一种语言，等待共享 `language` Cookie 更新。
3. 回到 A，鼠标中键打开弹窗中的教程链接，验证实际教程加载、地址语言与来源一致。

检查 en→zh、zh→zh-TW、zh-TW→en 三组。独立复现如下，默认功能 CI 当前不发现该预期失败用例。

```sh
cd e2e
pnpm install --frozen-lockfile
E2E_BASE_URL=https://web.shafayouxi.org/ pnpm exec playwright test --config cases/home-011-cross-tab-ios-tutorial-language/repro.config.ts --workers=1
```

在实际 Staging 681566d 上三组均因教程打开错误语言（URL 断言）失败，耗时 24.46 秒，最大 RSS 208502784 字节。真实浏览器多标签页测试归属 CLIW。修复验证后纳入默认功能测试，同时调整 HOME-005 对教程链接的旧 href 断言。
