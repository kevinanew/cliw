# GLOSSARY-013：术语详情互跳后退的焦点

## 目的

验证键盘用户后退后能从原正文链接继续浏览。

## 前置条件

- 优先级：P2
- 入口：/glossary/zh/dichichengbaibi 等术语详情
- 视口：390×844
- 语言：简体中文、繁体中文、英文
- 账号与数据：公开页面，匿名访问

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 聚焦正文关联链接并按 Enter | 打开关联词条 |
| 2 | 浏览器后退 | 滚动位置保留，焦点回到原链接 |

## 定位契约

`definition-body` 已确认。正文内联链接没有 `data-testid`，在正文容器内按链接名称定位。

## 运行

缺陷修复部署前预期失败，默认 CI 跳过。修复部署并验证通过后删除门控。

```sh
cd e2e
REPRO_BUGS=1 pnpm run e2e:functional glossary-013-definition-back-focus/test.spec.ts
```

## 关联问题

https://github.com/ac-gp/laiwan_io_web/issues/2151
