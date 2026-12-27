# TUTORIAL-007 触屏浏览器转屏保持 Android 小节

## 目的

验证开启「减少动态效果」和使用默认偏好时，在 H5 教程中从竖屏切换到横屏都保留 Android 小节标题。

## 条件

- 公开页面，匿名访问，使用触屏 Chromium。
- HOT 和 NEW 两个产品入口分别检查简体中文、繁体中文、英文。
- 竖屏 390 × 844，横屏 844 × 390。

## 步骤与预期

1. 在独立会话中设置并核实媒体偏好，用带片段的链接直达 Android 小节，再用另一用例检查点击页内 Android 链接。
2. 等待字体加载完成，确认竖屏标题完整显示在固定导航下方。标题上沿与页面公开的滚动锚点偏移最多相差 1 像素。
3. 仅修改视口方向，等待浏览器完成多帧排版。地址保持 Android 片段，标题仍完整可见，并符合相同偏移约束。

## 运行

设置授权的 Web Staging HTTPS 地址后，在 `e2e/` 下运行。

```sh
pnpm run e2e:functional tutorial-007-android-rotation/test.spec.ts --project=mobile
```

## 关联问题

[官网 Issue #2323](https://github.com/ac-gp/laiwan_io_web/issues/2323) · [复现 #350](https://github.com/kevinanew/cliw/pull/350) · [修复 #2329](https://github.com/ac-gp/laiwan_io_web/pull/2329)
