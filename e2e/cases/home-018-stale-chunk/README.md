# 懒加载分块持续缺失时反复自动刷新

在 1280×600 Chromium 中按简体、繁体和英语分别测试首页学习模块预取和教程页。比较只缺失一次和持续缺失两组情况。

三语 × 两条入口共 6 个持续缺失场景均尝试加载第 3 份文档，期望最多 2 次；仅首次缺失再恢复的 6 项对照均通过。本次是浏览器受控复现，线上分块可正常加载。

## 运行

预先配置 `E2E_BASE_URL` 为已部署的 HTTPS 测试站根地址，使用 Playwright Chromium。反馈阶段采用独立配置，默认测试不收集此文件。

```sh
cd e2e
pnpm install --frozen-lockfile
pnpm exec playwright test --config cases/home-018-stale-chunk/chunk.repro.config.ts --workers 1
```

关联 ac-gp/laiwan_io_web#2366。
