# H5-TUTORIAL-001 英文安装教程步骤字号与行高

关联缺陷 [ac-gp/laiwan_io_web#1703](https://github.com/ac-gp/laiwan_io_web/issues/1703)

以 801 × 700 CSS 像素打开英文 Laiwan Life 安装教程。比较 Safari 第 4、5 步与 Android Chrome 第 1、2 步的计算字号和行高，两组应一致。

在 `e2e/` 下按以下命令单独运行。修复部署并验证通过后，将用例纳入默认功能套件。

```sh
E2E_BASE_URL=https://web.shafayouxi.org pnpm exec playwright test \
  --config cases/h5-tutorial-001-step-typography/playwright.config.ts
```
