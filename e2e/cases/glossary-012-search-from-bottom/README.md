# GLOSSARY-012：在术语表底部搜索

## 目的

验证在列表末段输入新查询后，首个匹配项无需手动回滚即可看到。

## 前置条件

- 优先级：P2
- 入口：/glossary
- 视口：1280×720、1280×400；窄桌面 770×600、800×600、820×600
- 语言：简体中文、繁体中文、英文
- 账号与数据：公开页面，匿名访问

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 点击字母 Z | 滚动到末段 |
| 2 | 在固定搜索框输入查询 | 匹配数减少，输入框保持焦点 |
| 3 | 观察首个匹配项 | 完整显示在固定索引栏下方 |

## 窄桌面粘贴（复现中）

770–849 px 时英文字母索引换成两行，固定栏增高。在 770、800、820×600 三种宽度点击字母 Z 后，向搜索框一次性粘贴查询（简中、繁中搜“同花”，英文搜 `flush`），首个匹配项应完整显示在固定索引栏下方。简中、繁中索引保持一行，作为对照。

修复部署前用 `REPRO_BUGS=1` 单独运行，预期英文 3 项失败：

```sh
cd e2e
REPRO_BUGS=1 E2E_BASE_URL="$TARGET_URL" pnpm run e2e:functional glossary-012-search-from-bottom/test.spec.ts --project=desktop
```

## 定位契约

`glossary-letter-Z`、`glossary-group-Z`、`glossary-search-input`、`glossary-sticky-index`、`glossary-item-<键>`，均已确认。

## 运行

缺陷修复已部署并验证通过，本用例随默认功能测试运行。

```sh
cd e2e
pnpm run e2e:functional glossary-012-search-from-bottom/test.spec.ts
```

## 关联问题

https://github.com/ac-gp/laiwan_io_web/issues/2147
