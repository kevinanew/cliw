# HOME-012：页面加载失败后按浏览器后退

## 目的

验证短暂断网导致页面加载失败后，浏览器后退能离开失败页面。

## 前置条件

- 优先级：P2
- 入口：`/h5-tutorial/laiwan-life`
- 视口：桌面、手机
- 语言：简体中文、繁体中文、英文
- 账号与数据：公开页面，匿名访问；仅用浏览器离线开关模拟断网

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 打开教程页后断网，点击导航“学习” | 出现页面加载失败提示 |
| 2 | 保持断网，浏览器后退 | 地址和内容都回到教程页 |
| 3 | 恢复网络，浏览器前进 | 学习页重新加载成功 |

## 定位契约

| 业务目标 | data-testid | 状态 |
| --- | --- | --- |
| 加载失败提示 | `route-load-error` | 已确认 |
| 教程链接 | `h5-tutorial-url-link-0` | 已确认 |
| 学习页容器 | `learning-page` | 已确认 |

## 运行

缺陷修复前，默认功能测试跳过本用例。复现时运行：

```sh
cd e2e
REPRO_BUGS=1 pnpm run e2e:functional home-012-load-error-back/test.spec.ts
```

## 关联问题

https://github.com/ac-gp/laiwan_io_web/issues/2178
