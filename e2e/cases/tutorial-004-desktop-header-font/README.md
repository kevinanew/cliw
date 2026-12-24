# TUTORIAL-004：iOS 下载教程桌面顶栏字号

## 目的

验证 770–800 px 桌面宽度下，iOS 下载教程顶栏不小于学习页顶栏。

## 前置条件

- 优先级：P2
- 入口：/learning、/tutorial
- 视口：770×800、800×800
- 语言：简体中文、繁体中文、英文
- 账号与数据：公开页面，匿名访问

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 记录学习页主导航与语言选项的计算字号 | 作为同宽度基准 |
| 2 | 打开 iOS 下载教程并读取同类字号 | 不小于学习页 |

## 定位契约

`navbar-link-navbar_learning`、`tutorial-nav-link-navbar_learning`、`language-option-<语言>`，均已确认。

## 运行

缺陷修复部署前预期失败，默认 CI 跳过。修复部署并验证通过后删除门控。

```sh
cd e2e
REPRO_BUGS=1 pnpm run e2e:functional tutorial-004-desktop-header-font/test.spec.ts
```

## 关联问题

https://github.com/ac-gp/laiwan_io_web/issues/2144
