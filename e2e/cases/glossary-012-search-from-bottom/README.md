# GLOSSARY-012：在术语表底部搜索

## 目的

验证在列表末段输入新查询后，首个匹配项无需手动回滚即可看到。

## 前置条件

- 优先级：P2
- 入口：/glossary
- 视口：1280×720、1280×400
- 语言：简体中文、繁体中文、英文
- 账号与数据：公开页面，匿名访问

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 点击字母 Z | 滚动到末段 |
| 2 | 在固定搜索框输入查询 | 匹配数减少，输入框保持焦点 |
| 3 | 观察首个匹配项 | 完整显示在固定索引栏下方 |

## 定位契约

`glossary-letter-Z`、`glossary-group-Z`、`glossary-search-input`、`glossary-sticky-index`、`glossary-item-<键>`，均已确认。

## 运行

缺陷修复部署前预期失败，默认 CI 跳过。修复部署并验证通过后删除门控。

```sh
cd e2e
REPRO_BUGS=1 pnpm run e2e:functional glossary-012-search-from-bottom/test.spec.ts
```

## 关联问题

https://github.com/ac-gp/laiwan_io_web/issues/2147
