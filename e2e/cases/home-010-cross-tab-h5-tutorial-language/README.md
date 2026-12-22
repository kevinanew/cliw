# HOME-010：首页安装教程跨标签页保留来源语言

## 目的

同一浏览器的另一标签更新共享语言 Cookie 后，从原首页的两个安装教程入口中键打开新标签，教程保持来源页面语言。

## 前置条件

- 优先级：P1
- 入口：`/?lang=en`、`/?lang=zh-TW`、`/?lang=zh`
- 视口：桌面 1440×900
- 语言：英语、繁体中文、简体中文
- 账号与数据：公开页面，每个测试使用独立上下文，不模拟网络请求

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 标签页 A 打开指定语言首页 | 安装教程入口可见，来源语言被选中 |
| 2 | 同一浏览器标签页 B 打开首页并切换另一语言 | 地址栏与共享 language Cookie 更新 |
| 3 | 返回 A，从原教程链接真实中键打开新标签 | 教程加载，路径、URL 语言及语言按钮状态与 A 一致 |

分别检查 en→zh、zh-TW→en、zh→zh-TW 三个组合的 laiwan-life 和 laiwanpai-com 入口。

## 定位契约

- `home-title`
- `language-option-en`、`language-option-zh`、`language-option-zh-TW`
- `h5-tutorial-link-laiwan-life`、`h5-tutorial-link-laiwanpai-com`
- `h5-tutorial-url-link-0`

## 关联问题与复现命令

关联 ac-gp/laiwan_io_web#2131。已有 HOME-002、HOME-006 验证普通左键导航，修复部署之后需同步更新这两个案例的 href 预期。HOME-009 覆盖学习页跨标签导航，不涉及首页教程入口。

当前缺陷复现独立于默认 CI，在 `e2e/` 目录安装依赖后执行：

```sh
E2E_BASE_URL="$TARGET_URL" pnpm exec playwright test --config cases/home-010-cross-tab-h5-tutorial-language/repro.config.js --workers=1
```

修复部署并验证通过后，将案例迁入默认功能测试。
