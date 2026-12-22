# GLOSSARY-010：术语详情返回列表跨标签保留来源语言

## 目的

同一浏览器另一标签切换语言后，原术语详情的返回列表链接新开标签时应保留来源详情语言。

## 前置条件

- 优先级：P1
- 入口：`/glossary/en/agame`、`/glossary/zh/zuijiazhuangtai`、`/glossary/zh-TW/zuijiazhuangtai`
- 视口：桌面、手机
- 语言：en→zh、zh→zh-TW、zh-TW→en
- 账号与数据：公开 HTTPS 页面及真实词库，无账号或模拟 API，每例独立浏览器上下文。

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 打开指定语言的术语详情 | 词条名及语言正确，返回链接可见 |
| 2 | 另一标签打开同语言首页，实际点击另一语言 | 页面语言及共享 Cookie 更新 |
| 3 | 返回原详情页，桌面中键点击返回列表，手机使用真实 href 新开标签 | 原详情语言不变，新标签术语表语言与来源一致，返回链接显式包含来源语言 |

## 定位契约

- `definition-term-name`、`definition-go-back`
- `home-title`、`glossary-header`
- `language-option-*`、`navbar-mobile-menu-button`、`navbar-mobile-menu`

## 关联问题与复现命令

关联 ac-gp/laiwan_io_web#2137。修复后已纳入默认功能测试。在 `e2e/` 安装依赖后可单独执行：

```sh
E2E_BASE_URL="$TARGET_URL" pnpm run e2e:functional glossary-010-cross-tab-back-language/test.spec.ts
```
