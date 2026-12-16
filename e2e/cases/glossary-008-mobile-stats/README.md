# GLOSSARY-008：窄屏术语表统计

## 目的

验证窄屏无搜索条件时只在字母索引上方显示术语总数和分组数，输入搜索词后同一位置仍显示匹配数量。

## 前置条件

- 优先级：P2
- 入口：`/glossary?lang=en`
- 视口：320 × 700 CSS 像素
- 语言：英文
- 账号与数据：公开页面，`pot` 至少匹配一个词条

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 在 320 × 700 视口打开英文德州扑克术语表 | 搜索框为空，总数和分组数已加载 |
| 2 | 查看简介和字母索引上方 | 索引上方统计可见，简介中的重复统计隐藏 |
| 3 | 在移动端搜索框输入 `pot` | 索引上方显示匹配数和术语总数 |

## 定位契约

| 业务目标 | data-testid | 状态 |
| --- | --- | --- |
| 简介中的统计 | `glossary-stats` | 已确认 |
| 字母索引上方的计数 | `glossary-count` | 已确认 |
| 移动端搜索框 | `glossary-mobile-search-input` | 已确认 |

## 单独运行

修复部署到 Staging 后，使用以下命令复测。本用例在复测完成前从默认 CI 排除。

```sh
cd e2e
E2E_BASE_URL=https://web.shafayouxi.org/ E2E_INCLUDE_PENDING=1 \
  pnpm run e2e:functional glossary-008-mobile-stats/test.spec.ts --project=mobile --workers=1
```

## 关联问题

[ac-gp/laiwan_io_web#1702](https://github.com/ac-gp/laiwan_io_web/issues/1702)
