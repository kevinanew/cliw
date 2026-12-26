# HOME-007：主导航与品牌返回

## 目的

打开响应式导航，进入学习页，再点击品牌返回首页；手机菜单随跳转关闭，语言保持。用键盘操作时，切换导航布局后焦点可继续使用，正文有焦点时菜单保持收起。

## 前置条件

- 优先级：P1
- 入口：`/?lang=zh`
- 视口：桌面 1440×900、手机 390×844
- 语言：简体中文
- 账号：公开页面，无账号；每个测试使用独立上下文

## 步骤与预期

1. 打开响应式导航，确认学习页链接的实际 href 为 `/learning?lang=zh`，进入学习页并确认完整目标路径和语言。
2. 手机菜单随跳转关闭，语言保持。
3. 确认品牌链接的实际 href 为 `/?lang=zh`，点击返回首页并确认完整目标路径和语言。

## 布局切换与键盘焦点

1. 在 680×520 的桌面浏览器视口打开移动菜单，按两次 Tab 聚焦术语链接。
2. 将宽度增至 920 px，确认焦点位于桌面导航的术语链接。继续按 Tab，直到焦点进入正文的网页版入口。
3. 将宽度降回 680 px，确认正文焦点保持且移动菜单收起。

## 定位契约

- `home-title`
- `navbar-mobile-menu-button`
- `navbar-mobile-menu`
- `navbar-mobile-menu-item-navbar_learning`
- `navbar-link-navbar_learning`
- `learning-page`
- `navbar-home-link`
- `navbar-mobile-menu-item-navbar_terminology_list`
- `navbar-link-navbar_terminology_list`
- `h5-play-link-laiwan-life`

## 关联问题与边界

关联 ac-gp/laiwan_io_web#2104、#2117、#2130、#2246。导航链接本身必须携带来源页面语言，供新标签页正确解析；跨标签页场景由 HOME-009 覆盖。
