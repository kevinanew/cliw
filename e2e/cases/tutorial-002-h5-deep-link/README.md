# TUTORIAL-002：打开或刷新英文 H5 安装教程的 Android 深链接

## 目的

检查用户打开分享的深链接或刷新该链接时，浏览器是否定位到 Android 安装步骤。

## 前置条件

- 优先级：P1
- 入口：`/h5-tutorial/laiwan-life?lang=en#h5-android`
- 视口：手机、桌面
- 语言：英文
- 账号与数据：公开页面，无需登录或准备数据

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 在干净浏览器会话直接打开入口 | URL 保留 Android 片段，Android 标题完整出现在固定导航下方 |
| 2 | 在另一会话打开相同链接，待页面显示后刷新 | URL 保留 Android 片段，Android 标题完整出现在固定导航下方 |

## 定位契约

| 业务目标 | 标识 | 状态 |
| --- | --- | --- |
| 固定导航 | `data-testid=navbar` | 已确认 |
| Android 标题 | 公开 URL 片段 `#h5-android` | 已确认 |

## 关联问题

[ac-gp/laiwan_io_web#1718](https://github.com/ac-gp/laiwan_io_web/issues/1718) 记录直接打开或刷新后停在导语的问题，已由 [ac-gp/laiwan_io_web#1719](https://github.com/ac-gp/laiwan_io_web/pull/1719) 修复。本用例由 Web Staging E2E 默认执行，也可以从 `e2e/` 单独运行。

```sh
E2E_BASE_URL=https://web.shafayouxi.org/ \
  pnpm run e2e:functional tutorial-002-h5-deep-link
```
