# HOME-009：跨标签页导航保留来源语言

## 目的

共享语言 Cookie 由另一标签页更新后，从原首页导航在新标签页打开学习页，仍保留来源页面语言。

## 前置条件

- 优先级：P1
- 入口：`/?lang=zh`、`/?lang=zh-TW`、`/?lang=en`
- 视口：桌面 1440×900、手机 390×844
- 语言：简体中文、繁体中文、英语
- 账号与数据：公开真实站点页面，同一测试内共享浏览器上下文，每组测试使用独立上下文。

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 标签页 A 打开来源语言首页，手机展开导航 | 学习页链接 href 明确携带来源语言 |
| 2 | 同一浏览器标签页 B 打开首页并切换另一语言 | 地址栏和实际 language Cookie 更新 |
| 3 | 返回 A，从原学习页链接打开新标签 | 桌面真实中键打开；手机由实际链接地址打开新标签。目标 URL、学习页、品牌 href 和语言按钮状态都与来源语言一致 |

验证四组来源及另一标签页语言：en→zh、zh-TW→en、zh→en、en→zh-TW。

## 定位契约

- `home-title`
- `navbar-mobile-menu-button`
- `navbar-mobile-menu`
- `navbar-mobile-menu-item-navbar_learning`
- `navbar-link-navbar_learning`
- `language-option-zh`、`language-option-zh-TW`、`language-option-en`
- `learning-page`
- `navbar-home-link`

## 关联问题与边界

关联 ac-gp/laiwan_io_web#2104。此场景验证真实 href、跨标签链接目标及语言状态；普通左键进入学习页及品牌返回继续由 HOME-007 验证。手机使用实际 href 的浏览器新标签导航，不模拟特定手机浏览器的长按菜单手势。
