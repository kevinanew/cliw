# HOME-018 懒加载分块缺失时保持页面可恢复

## 步骤和预期

覆盖简体中文、繁体中文、英文三种语言，使用 1280×600 桌面视口。仅在测试页内替换指定分块的响应，不改变部署内容或其他会话。

1. 只读获取测试站对过期脚本的实际响应，首页学习模块预取和教程页直接加载分别使用该响应。
2. 首次缺失后恢复时，检查学习页或教程页可以正常显示。
3. 持续缺失时，允许首次文档和一次自动刷新。第三次导航由测试页本地截断并记录失败，避免继续请求服务器。
4. 首页仍应可用。进入无法加载的路由后应显示手动重试入口，恢复分块后点击重试应成功显示对应页面。

## 运行

设置 `E2E_BASE_URL` 为授权的 HTTPS Staging 根地址，在 `e2e/` 下使用 Chromium 运行。

```sh
pnpm run e2e:functional home-018-stale-chunk/test.spec.ts
```

## 关联问题

[官网 Issue #2366](https://github.com/ac-gp/laiwan_io_web/issues/2366) · [独立反馈 #363](https://github.com/kevinanew/cliw/pull/363) · [官网修复 #2395](https://github.com/ac-gp/laiwan_io_web/pull/2395)
