# GLOSSARY-009：页面底部的字母索引

## 目的

使用 End 滚动到英文术语列表底部，高亮索引应对应可见的 V、W 或 Z 组。U 被吸顶区域遮住时不能继续高亮。

## 前置条件

- 桌面 1440×900，公开页面，无账号。
- `REPRO_GLOSSARY_BOTTOM=1` 单独运行此用例；官网修复后移除此开关纳入默认 CI。

## 验证命令

`E2E_BASE_URL=https://web.shafayouxi.org/ REPRO_GLOSSARY_BOTTOM=1 pnpm run e2e:functional glossary-009-bottom-index --project=desktop`

关联问题：ac-gp/laiwan_io_web#1820。
