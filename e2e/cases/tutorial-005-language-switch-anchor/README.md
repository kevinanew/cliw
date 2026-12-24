# TUTORIAL-005：H5 教程切换语言保持锚点

## 目的

验证切换语言后仍定位到同一个 Android 小节。

## 前置条件

- 优先级：P2
- 入口：/h5-tutorial/laiwan-life
- 视口：1280×300
- 语言：英文→简体中文、简体中文→英文、繁体中文→英文
- 账号与数据：公开页面，匿名访问

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 点击页内 Android·Chrome 链接 | 地址带 `#h5-android`，标题可见 |
| 2 | 点击另一语言 | 锚点保留，标题位于固定页头下方且在视口内 |

## 定位契约

`navbar`、`language-option-<语言>` 已确认。页内链接与标题缺少 `data-testid`，使用 `a[href="#h5-android"]` 和 `#h5-android`。

## 运行

缺陷修复部署前预期失败，默认 CI 跳过。修复部署并验证通过后删除门控。

```sh
cd e2e
REPRO_BUGS=1 pnpm run e2e:functional tutorial-005-language-switch-anchor/test.spec.ts
```

## 关联问题

https://github.com/ac-gp/laiwan_io_web/issues/2150
