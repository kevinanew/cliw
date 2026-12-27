# GLOSSARY-016 短桌面窗口从术语表顶部搜索

## 目的

用户刚打开术语表，从搜索框可见的部分开始输入后，应直接看见完整的首项链接，并能继续输入。

## 前置条件

- 入口为 `/glossary`，无需账号。每项记录实际页面的 `build-version`。
- 使用桌面项目。简体中文（`zh`）和繁体中文（`zh-TW`）的视口为 1000 × 520，英文（`en`）为 770 × 600。
- 等待首个 `glossary-item-*` 加载，确认页面处于顶部，`glossary-search-input` 至少部分可见。

## 步骤与预期

| 操作 | 预期结果 |
| --- | --- |
| 用鼠标点击搜索框当前可见部分的中心，避免定位器自动滚动 | 搜索框获得焦点 |
| 用键盘输入 `straightflush` | 输入框和地址栏参数 `q` 都是 `straightflush`，唯一结果分别为「同花顺」「同花順」或「Straight Flush」 |
| 保持原窗口大小，不手动滚动 | 搜索框仍有焦点，结果链接顶部不高于 `glossary-sticky-index` 底边，链接底部不低于视口下边缘 |

## 关联问题

- [官网 #2318](https://github.com/ac-gp/laiwan_io_web/issues/2318)
- [反馈 #349](https://github.com/kevinanew/cliw/pull/349)
- [官网修复 #2326](https://github.com/ac-gp/laiwan_io_web/pull/2326)

## 运行

在 `e2e/` 目录将环境变量 `E2E_BASE_URL` 设为目标 Staging HTTPS 根地址。

```sh
pnpm run e2e:functional glossary-016-search-from-top/test.spec.ts --project desktop
```
