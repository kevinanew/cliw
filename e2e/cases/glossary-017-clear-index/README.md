# GLOSSARY-017 清空术语搜索后同步字母索引

## 目的

验证术语表从 Z 组搜索唯一结果再清空时，无需额外滚动，索引即可取消原有的 B 组高亮。

## 条件

- 公开术语表，匿名访问。简体中文、繁体中文、英文分别验证。
- 触屏视口 320 × 420、740 × 330、390 × 844，桌面对照 1024 × 540。

## 步骤与预期

1. 记录词条总数。移动端用索引右箭头翻到末尾，桌面直接点击 Z。确认 Z 组选中且进入视口。
2. 点击搜索框，一次性填入 `bad beat`。逐字输入会经过多个中间查询，无法稳定触发同样的布局变化。确认只剩一项，B 组被标记为当前项，焦点保留在输入框。
3. 使用全选和退格清空。词条数量完全恢复，地址不再带查询词。移动端回到页顶，在未额外滚动时检查 B 不再是当前项。桌面额外检查 A 变为当前项。

## 运行

设置授权的 Web Staging HTTPS 地址后，在 `e2e/` 下运行。

```sh
pnpm run e2e:functional glossary-017-clear-index/test.spec.ts
```

## 关联问题

[官网 Issue #2328](https://github.com/ac-gp/laiwan_io_web/issues/2328) · [复现 #352](https://github.com/kevinanew/cliw/pull/352) · [修复 #2333](https://github.com/ac-gp/laiwan_io_web/pull/2333) · [发布门禁补修 #2338](https://github.com/ac-gp/laiwan_io_web/pull/2338)
