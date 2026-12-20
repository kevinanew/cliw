# GLOSSARY-008：术语表历史滚动位置

在桌面浏览器打开英文术语表，按 End 滚至底部，点击 Z-game 进入详情，再通过浏览器历史后退。预期原词条仍在视口内。

关联缺陷：[ac-gp/laiwan_io_web#1811](https://github.com/ac-gp/laiwan_io_web/issues/1811)。

缺陷期间单独复现：

```sh
E2E_BASE_URL=https://web.shafayouxi.org/ REPRO_GLOSSARY_SCROLL=1 pnpm run e2e:functional glossary-008-history-scroll --project=desktop
```
