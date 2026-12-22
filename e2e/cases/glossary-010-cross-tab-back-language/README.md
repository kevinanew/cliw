# GLOSSARY-010：术语详情返回列表跨标签保留来源语言

关联问题：ac-gp/laiwan_io_web#2137

同一浏览器另一标签切换语言后，原术语详情的返回列表链接新开标签时应保留来源详情语言。测试 en→zh、zh→zh-TW、zh-TW→en 三个组合，使用公开 HTTPS 页面及真实词库，无账号或模拟 API。每例独立浏览器上下文。

1. 打开指定语言的术语详情，确认词条名及语言选择。
2. 在另一标签打开同语言首页，实际点击另一语言，等待共享 Cookie 更新。
3. 返回原详情页，确认语言未改变；桌面中键点击返回列表，手机使用真实 href 新开标签。
4. 确认术语列表可见、新标签 URL 与选中语言都保留来源语言，返回链接显式包含来源语言参数。

修复前用独立配置运行，不纳入默认功能测试：

```sh
cd e2e
pnpm install --frozen-lockfile
E2E_BASE_URL=https://web.shafayouxi.org/ pnpm exec playwright test --config cases/glossary-010-cross-tab-back-language/feedback.config.ts --workers=1
```

修复部署后，验证通过再将 feedback.spec.ts 改名为 test.spec.ts、移除独立配置，并以默认功能测试配置重跑。
