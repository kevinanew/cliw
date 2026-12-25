# HOME-012：按浏览器首选语言区分简体和繁体

## 目的

验证首次访问时，书写系统标记（Hans、Hant）优先于地区代码。

## 前置条件

- 优先级：P1
- 入口：`/`，不带 `lang` 参数
- 视口：桌面、手机
- 语言：由用例替换 `navigator.languages`
- 账号与数据：公开页面，无账号、无语言 Cookie

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 设置首选语言后打开首页 | 首页标题可见 |
| 2 | 读取页面语言 | `zh-Hans-*` 为简中；`zh-Hant-*` 为繁中；无标记的 `zh-HK/TW/MO` 为繁中、`zh-CN` 为简中；多语言以第一项为准 |

修复部署前用 `REPRO_BUGS=1` 单独运行，预期 `zh-Hans-HK/TW/MO` 开头的用例失败：

```sh
cd e2e
REPRO_BUGS=1 E2E_BASE_URL="$TARGET_URL" pnpm run e2e:functional home-012-browser-language-script/test.spec.ts --project=desktop
```

## 定位契约

| 业务目标 | data-testid | 状态 |
| --- | --- | --- |
| 首页已呈现 | `home-title` | 已确认 |

## 关联问题

ac-gp/laiwan_io_web#2182。
