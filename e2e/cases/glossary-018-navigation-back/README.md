# GLOSSARY-018 导航离开后回到术语表原阅读位置

## 步骤和预期

覆盖简体中文、繁体中文、英文的 1280×600 桌面和 412×915 触屏视口。

1. 打开术语表，滚动到约 3000 CSS 像素，等待字体和布局更新。
2. 仅从可见分组中选取视口中部的实际词条，避免提前排版远处的分组。
3. 从顶部导航进入学习页后按浏览器后退。对照组改为打开所选词条详情后再后退。
4. 返回后原词条应完整出现在吸顶索引下方，高亮的分组也应处于可见范围内。无需额外滚动。

## 运行

设置 `E2E_BASE_URL` 为授权的 HTTPS Staging 根地址，在 `e2e/` 下使用 Chromium 运行。

```sh
pnpm run e2e:functional glossary-018-navigation-back/test.spec.ts
```

## 关联问题

[官网 Issue #2363](https://github.com/ac-gp/laiwan_io_web/issues/2363) · [独立反馈 #362](https://github.com/kevinanew/cliw/pull/362) · [官网修复 #2396](https://github.com/ac-gp/laiwan_io_web/pull/2396)
