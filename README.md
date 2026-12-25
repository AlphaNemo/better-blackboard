# Better Blackboard (SUSTech UX Enhancer)

面向南方科技大学 Blackboard Learn（`https://bb.sustech.edu.cn/*`）的纯前端阅读与交互体验优化油猴脚本（Userscript）。

通过轻量 CSS 注入与无侵入 DOM 增强，改善原站配色对比度低、侧栏滚动不便、正文排版拥挤、公告与内容难以筛选等体验问题；所有功能均支持独立开关与总开关即时还原。

## 主要功能

| 模块 | 默认状态 | 说明 |
| --- | --- | --- |
| **总开关** (`enabled`) | 开启 | 一键关闭即可瞬间还原原站样式与状态 |
| **侧栏增强** (`sidebar`) | 开启 | 高对比度深色课程侧栏、独立吸顶滚动、基于 URL 参数的当前菜单项高亮 |
| **舒适阅读** (`reader`) | 开启 | 优化正文排版与字距行高，限制超大图片高度 |
| **柔和深色模式** (`dark`) | 关闭 | 实验性柔和深色主题，按需开启 |
| **布局优化** (`layout`) | 开启 | 公告宽屏重排、紧凑顶栏、首页模块前置 |
| **效率工具** (`tools`) | 开启 | 侧栏课程菜单筛选、公告/内容列表实时筛选与计数、单条/批量折叠展开、键盘快捷键 |

## 快捷键

| 按键 | 功能 |
| --- | --- |
| `[` | 折叠 / 展开左侧课程菜单栏 |
| `/` | 聚焦当前页面筛选框（优先列表筛选框，其次侧栏筛选框） |
| `t` / `T` | 平滑回到页面顶部 |

> 焦点位于输入框、文本框、下拉框或可编辑区域时不会触发快捷键。

## 安装方式

1. 在浏览器中安装 [Tampermonkey](https://www.tampermonkey.net/)（或其他支持 `GM_getValue` / `GM_setValue` / `GM_registerMenuCommand` 的用户脚本管理器）。
2. 打开本仓库中的 [better-blackboard.user.js](./better-blackboard.user.js)（可点击 `Raw`），在脚本管理器中点击 **安装**。
3. 访问 `https://bb.sustech.edu.cn/` 即可生效；点击右下角 **BB 体验** 按钮或通过 Tampermonkey 菜单打开设置面板。

## 配置与兼容性

- 配置通过 `GM_getValue` / `GM_setValue` 持久化；在无 `GM_*` API 的环境（如 DevTools 控制台调试）会自动回退到 `localStorage`。
- 仅在前端修改视觉样式与交互辅助元素，不发送任何外部请求，不篡改课程数据。

## License

[MIT](./LICENSE)
