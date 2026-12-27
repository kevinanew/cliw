# 术语表从学习页后退时可见词条和索引错位

三语桌面 1280×600 和移动 412×915。打开术语列表后滚到约 3000 px，取视口中部的实际词条，分别从导航进入学习页或打开词条详情，再通过浏览器后退。

12 项中 5 项失败、7 项通过。三语桌面从学习页后退都丢失选取的词条，且高亮分组位于视口外。简繁移动端丢失原词条。英文移动对照与六组详情返回均通过。

## 运行

预先配置 `E2E_BASE_URL` 为已部署的 HTTPS 测试站根地址，使用 Playwright Chromium。反馈阶段采用独立配置，默认测试不收集此文件。

```sh
cd e2e
pnpm install --frozen-lockfile
pnpm exec playwright test --config cases/glossary-018-navigation-back/back.repro.config.ts --workers 3
```

关联 ac-gp/laiwan_io_web#2363。
