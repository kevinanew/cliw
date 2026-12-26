# GLOSSARY-015 术语搜索跨断点保留焦点

## 目的

验证用户在编辑搜索词时跨越官网的响应式布局断点，仍能用键盘继续输入。

## 前置条件

- 入口为 `/glossary`，无需账号。
- 桌面和手机仿真项目都使用 Chromium 及键盘事件，分别测试 770 → 769 px 和 769 → 770 px 的切换，视口高度固定为 750 px。
- 覆盖简体中文（`zh`）、繁体中文（`zh-TW`）和英文（`en`）。
- 每项记录页面的 `build-version`。等待词条加载后开始输入，每次只发送一个按键，核对搜索框和地址栏 `q` 参数同步后再继续。

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 打开术语表，点击可见搜索框并用键盘输入 `flu` | 原搜索框保持焦点，显示 `flu`。 |
| 2 | 切换到另一侧视口宽度 | 原搜索框隐藏，另一搜索框可见，保留 `flu` 和输入焦点。 |
| 3 | 不重新点击，直接键入 `sh` | 当前搜索框显示 `flush`。 |

## 定位契约

| 业务目标 | data-testid | 状态 |
| --- | --- | --- |
| 宽屏搜索框 | `glossary-search-input` | 已确认，当前页面唯一 |
| 窄屏搜索框 | `glossary-mobile-search-input` | 已确认，当前页面唯一 |
| 已加载的词条名称 | `glossary-term-name-*` | 使用第一条判断列表已加载 |

## 关联问题

- [ac-gp/laiwan_io_web#2300](https://github.com/ac-gp/laiwan_io_web/issues/2300)
- [kevinanew/cliw#342](https://github.com/kevinanew/cliw/pull/342)

## 运行

在 `e2e/` 目录将环境变量 `E2E_BASE_URL` 设为目标 Staging HTTPS 根地址。

```sh
pnpm run e2e:functional glossary-015-responsive-search-focus/test.spec.ts
```
