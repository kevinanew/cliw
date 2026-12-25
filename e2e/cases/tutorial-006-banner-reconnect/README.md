# TUTORIAL-006：H5 教程顶部横幅断网恢复

## 目的

验证断网时切换语言导致顶部横幅加载失败后，网络恢复时横幅自动重新加载。

## 前置条件

- 优先级：P2
- 入口：`/h5-tutorial/laiwan-life`
- 视口：桌面
- 语言：简体中文→英文、英文→繁体中文、繁体中文→简体中文
- 账号与数据：公开页面，匿名访问；仅用浏览器离线开关模拟断网

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 打开页面，断网后点击另一语言 | 新语言横幅加载失败 |
| 2 | 恢复网络，停留在当前页 | 横幅无需刷新即自动显示 |

## 定位契约

`language-option-<语言>` 已确认。横幅缺少 `data-testid`，使用 `main > img`。

## 运行

缺陷尚未修复，默认跳过。复现时运行：

```sh
cd e2e
REPRO_BUGS=1 pnpm run e2e:functional tutorial-006-banner-reconnect/test.spec.ts
```

## 关联问题

https://github.com/ac-gp/laiwan_io_web/issues/2180
