# TUTORIAL-009：从外部支持文档返回 iOS 教程

验证用户从 iOS 下载教程第 3 节打开同标签外部文档，浏览器后退并重新加载教程时，仍能在原阅读位置附近继续。

## 范围

- 匿名访问真实 Staging 的 `/tutorial`，覆盖简中、繁中、英文。
- 简中视口为 900×600。繁中 390×700，英文 390×640，使用 Chromium 窄视口。
- 本地浏览器夹具只响应该语言对应的 Apple 支持文档 URL。官网文档、教程内容、浏览器历史与重载均按正常流程执行。夹具模式使用 Playwright 当前 Chromium 的默认缓存设置，稳定覆盖需要重新加载文档的后退路径。
- 真实 Apple 页面模式直接访问 Apple 官方支持文档，允许 Chromium 正常使用后退/前进缓存，仍只接受重新加载官网文档的有效会话。外部限流、页面打不开或浏览器直接恢复了缓存时，单独保留不同的失败原因。
- 原版本 Apple 支持链接没有测试标识。独立反馈通过准确的官方支持文档地址和现有地区变更截图标识辨认第 3 节的入口。

## 运行

本用例已纳入默认 Playwright 功能检查。三种语言的视口由用例固定，只在桌面项目执行一次。

在 `e2e/` 下安装锁定依赖后，指定授权的 Staging HTTPS 根地址。可用 `TUTORIAL_009_BUILD` 固定实际部署的提交短哈希。

```sh
E2E_BASE_URL="$STAGING_BASE_URL" pnpm run e2e:functional tutorial-009-external-back --project desktop
```

以真实 Apple 支持页面复验简中主步骤。

```sh
E2E_BASE_URL="$STAGING_BASE_URL" TUTORIAL_009_REAL_APPLE=1 \
  pnpm run e2e:functional tutorial-009-external-back --project desktop --grep 'TUTORIAL-009 zh 从' --workers 1
```

## 原版观测

在 Staging `8bedf35`，真实 Apple 主路径从 2267 px 跳到 0 px。夹具路径简中 2267→0 px、繁中 1933→0 px、英文 2276→0 px。每次回退均重新收到同一官网文档的 HTTP 200，浏览器报告 `back_forward`。三语均失败于阅读位置断言。新的教程导航从页首开始的对照通过。

夹具矩阵实测耗时约 24.8 秒、2 个工作进程。真实 Apple 简中实测耗时约 9.5 秒、1 个工作进程。原始录屏和报告保存在归属仓库的 Issue 及其私有取证记录。

## 修复后复测

- Staging `3b21fdc` 上，原独立反馈 4 项全部通过。简中 2267→2267 px、繁中 1933→1933 px、英文 2276→2276 px，新导航仍从页首打开。
- 迁入默认配置后，桌面项目 4 项全部通过。移动项目跳过由用例固定视口的 4 个重复项。定向检测耗时 23.49 秒，最大常驻内存 147718144 字节（`/usr/bin/time -l`）。

[官网 Issue #2400](https://github.com/ac-gp/laiwan_io_web/issues/2400) · [独立反馈 PR #368](https://github.com/kevinanew/cliw/pull/368) · [官网修复 PR #2406](https://github.com/ac-gp/laiwan_io_web/pull/2406)
