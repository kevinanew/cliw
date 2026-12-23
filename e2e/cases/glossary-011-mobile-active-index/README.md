# GLOSSARY-011：窄屏当前高亮字母可见

## 目的

在窄屏术语表中纵向滚动到底部时，吸顶索引应自动显示当前高亮的 Z，无需用户再次横向翻页。

## 前置条件

- 390×844 手机视口，Chromium。
- 简体中文（zh）、繁体中文（zh-TW）、英文（en）。
- 公开术语列表，无账号，使用目标站点真实数据。

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 打开术语表 | Z 组和对应字母索引已加载 |
| 2 | 纵向滚动到真实页底 | Z 组进入视口，Z 成为当前高亮字母 |
| 3 | 不操作横向索引 | Z 字母完整可见 |

## 关联问题与验证命令

关联 ac-gp/laiwan_io_web#2139，已纳入默认功能测试。在 `e2e/` 安装依赖后可单独执行：

```sh
E2E_BASE_URL=https://web.shafayouxi.org/ pnpm run e2e:functional glossary-011-mobile-active-index/test.spec.ts --project=mobile
```
