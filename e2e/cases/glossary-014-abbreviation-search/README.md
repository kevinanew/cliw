# GLOSSARY-014：按公开缩写搜索术语

## 目的

验证站内公开使用的缩写能在术语表中搜到对应词条，且不带出大量无关结果。

## 前置条件

- 优先级：P2
- 入口：`/glossary`
- 视口：桌面、手机
- 语言：简体中文、繁体中文、英文
- 账号与数据：公开页面，匿名访问

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 打开术语表 | 列表加载完成 |
| 2 | 依次搜索 UTG、MTT、SPR、SB | 结果含枪口位、多桌锦标赛、筹码与底池比、小盲注，且结果少于 10 条 |

## 定位契约

`glossary-search-input`、`glossary-mobile-search-input`、`glossary-count`、`glossary-page`、`glossary-term-<slug>`、`glossary-term-name-*`

## 运行

缺陷修复前，默认功能测试跳过本用例。复现时运行：

```sh
cd e2e
REPRO_BUGS=1 pnpm run e2e:functional glossary-014-abbreviation-search/test.spec.ts
```

## 关联问题

https://github.com/ac-gp/laiwan_io_web/issues/2175
