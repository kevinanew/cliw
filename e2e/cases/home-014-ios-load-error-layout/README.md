# HOME-014：首页 iOS 下载弹窗加载失败时的布局

## 目的

验证 iOS 下载弹窗加载失败时，首页原有内容不移动、不变形，并能在下载按钮附近重试。

## 前置条件

- 优先级：P2
- 入口：`/`
- 视口：桌面、手机
- 语言：简体中文、繁体中文、英文
- 账号与数据：公开页面，匿名访问；仅用浏览器离线开关模拟断网

## 步骤与预期

| 步骤 | 操作 | 预期结果 |
| --- | --- | --- |
| 1 | 打开首页，记录标题、两个下载按钮、版本信息和页面总高 | 页面正常显示 |
| 2 | 断网，点击 App Store 下载按钮 | 上述位置与尺寸不变；失败提示紧邻按钮下方，不超出页面左右边缘 |
| 3 | 恢复网络，点击重试 | 下载弹窗打开，失败提示消失 |

## 定位契约

| 业务目标 | data-testid | 状态 |
| --- | --- | --- |
| 首页标题 | `home-title` | 已确认 |
| 版本信息 | `home-version-text` | 已确认 |
| iOS 下载按钮 | `ios-download-trigger` | 已确认 |
| 加载失败提示 | `route-load-error` | 已确认 |
| 重试按钮 | `route-load-retry` | 已确认 |
| 下载弹窗 | `ios-download-modal` | 已确认 |

安卓下载按钮没有专用定位标识，用例取版本信息前一排下载按钮中的第二个。

## 运行

缺陷尚未修复，默认跳过。复现时运行：

```sh
cd e2e
REPRO_BUGS=1 pnpm run e2e:functional home-014-ios-load-error-layout/test.spec.ts
```

## 关联问题

https://github.com/ac-gp/laiwan_io_web/issues/2181
