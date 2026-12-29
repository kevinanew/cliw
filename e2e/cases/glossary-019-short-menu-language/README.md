# GLOSSARY-019：短窗口中的术语表语言切换

## 目的

在窄而短的窗口中滚动术语表后打开导航。点击 EN 中心应命中导航中的英文选项，并显示英文术语表。

## 前置条件

- 入口为 `/glossary?lang=zh`，无需账号，使用已部署页面的真实术语数据。
- 使用桌面 Chromium 的鼠标操作，主要视口为 320 × 232 CSS 像素。
- 对照分别使用 320 × 232 页首和 320 × 844 滚动 735 像素。

## 步骤与预期

1. 打开简体中文术语表，等待首个真实词条挂载，在页首展开导航，确认 EN 可见并关闭导航。
2. 向下滚动 735 像素，确认回顶按钮出现，再展开导航。页首对照停留在 0 像素。
3. 在 EN 中心坐标执行实际鼠标点击。浏览器命中 EN，页面语言切换至 `en`，英文标题出现，导航收起。

## 定位契约

- `glossary-header`
- `glossary-term-name-*`
- `glossary-to-top-button`
- `navbar-mobile-menu-button`
- `navbar-mobile-menu`
- `language-option-en`

## 关联问题

关联 `ac-gp/laiwan_io_web#2459`。桌面功能测试默认运行下列用例。

```sh
cd e2e
E2E_BASE_URL="$TARGET_URL" pnpm run e2e:functional \
  glossary-019-short-menu-language/test.spec.ts --project desktop --workers 1
```
