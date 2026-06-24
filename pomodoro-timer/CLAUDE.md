# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# 开发
npm run dev           # electron-vite dev（自动启动 Vite + Electron）

# 构建
npm run build         # electron-vite build（输出到 out/ 目录）
npm run preview       # electron-vite preview（预览构建结果）

# 如果 npm run 被安全策略拦截，使用：
node node_modules/electron-vite/dist/cli.mjs dev
node node_modules/electron-vite/dist/cli.mjs build
```

## 网络环境注意事项

- npm 注册表已配置为 `registry=https://registry.npmmirror.com/`（`.npmrc`）
- Electron 二进制文件下载超时是常见问题。如果 `npm install` 卡在 Electron 下载：
  1. 设置 `ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/`
  2. 或手动从 `cdn.npmmirror.com/binaries/electron/v31.7.7/` 下载 zip 到 `node_modules/electron/dist/`
  3. 手动下载后需创建 `node_modules/electron/path.txt`，内容为 `electron.exe`
- `electron-vite` 在 `dev` 模式下可能输出 `[Electron uninstall]` 警告，`path.txt` 即可解决

## 架构

### 三进程架构（Electron 标准模型）

```
electron/main/index.ts          ← 主进程（Node.js）
electron/preload/index.ts       ← 预加载（上下文桥接）
src/                            ← 渲染进程（React + Tailwind）
```

#### 主进程 (`electron/main/`)
- **窗口管理**：无边框 (`frame: false`)、透明 (`transparent: true`)、可缩放，类 macOS 风格
- **系统托盘**：番茄图标（SVG→nativeImage），右键菜单显示模式+时间，支持点击切换窗口显隐
- **窗口置顶**：IPC handler `toggle-always-on-top`
- **关闭行为**：点击关闭按钮 → 隐藏到托盘（不退出），托盘菜单「退出」才真正退出
- **番茄图标**：`electron/main/icon.ts` 中 SVG 生成，支持 16px（托盘）到 256px（任务栏），大尺寸带笑脸

#### 预加载 (`electron/preload/`)
- 通过 `contextBridge.exposeInMainWorld('electronAPI', api)` 暴露给渲染进程
- IPC 调用方式：`toggleAlwaysOnTop` 等返回值的用 `ipcRenderer.invoke`（异步 Promise），`updateTray` 等通知用 `ipcRenderer.send`（fire-and-forget）
- `onTrayAction` 是事件监听（托盘 → 渲染进程通信）

#### 渲染进程 (`src/`)
- React 18 + TypeScript + Tailwind CSS 3
- Vite 构建（electron-vite 集成）
- CSS 变量实现主题系统：`var(--text-primary)`、`var(--frost-bg)` 等，通过 `.dark` class 切换
- 所有样式在 `src/index.css`（Tailwind + 自定义 CSS），Tailwind 配置很精简，大部分效果用 CSS 变量实现
- `@/` 别名映射到 `src/` 目录

### 核心逻辑

#### 计时器 (`src/hooks/useTimer.ts`)
- **基于时间戳差值，不依赖 setInterval 精度**：`accumulatedRef` 累计已过时间 + `performance.now()` 计算当前差值
- 状态机：`idle → running → paused`，`remaining` 秒级更新
- tick 间隔 200ms（只更新 state 当 `remainingSec` 变化时，避免多余渲染）
- 自动模式切换：每 4 个 work session → longBreak
- 最后 5 秒滴答音效、完成时和弦提示音 + 桌面通知
- 键盘快捷键：Space(切换)、R(重置)、S(跳过)、1/2/3(切换模式)
- 午夜回滚检测（每 60 秒检查日期变化）
- 每天完成数通过 localStorage 持久化，保留最近 30 天

#### 组件树 (`src/components/`)
```
App
├── TitleBar        — 自定义标题栏（拖拽、置顶、主题、红黄绿灯）
├── ModeTabs        — 专注 / 短休 / 长休 切换
├── TimerRing       — SVG 圆形进度环（r=104，stroke-dashoffset 动画）
├── TaskInput       — 空闲时输入框 / 运行时任务横幅
├── Controls        — 开始/暂停/重置/跳过按钮
├── Stats           — 今日完成番茄数
└── Settings        — 折叠设置面板（时长、音量、环境音）
```

## 关键技术决策

| 决策 | 原因 |
|------|------|
| 时间戳差值计时 | setInterval 在 Electron 中虽不被节流，但差值法天然免疫任何调度延迟 |
| `frame: false` + `transparent: true` | 毛玻璃效果需要透明窗口背景 |
| CSS 变量主题 | 比 Tailwind `dark:` 更灵活，`.dark` 切换只需一行 JS |
| Web Audio API | 无需音频文件，实时合成和弦/噪音/雨声/海浪 |
| SVG 内联图标 | 无需外部图片文件，`nativeImage.createFromDataURL` 加载 |
| 关闭→隐藏到托盘 | 符合桌面计时器软件的用户预期 |

## 环境音系统 (`src/utils/noise.ts`)

- 使用 Paul Kellet 粉红噪音算法生成 30 秒循环 buffer
- 三种模式通过不同滤波 + LFO 调制实现：
  - **白噪音**：lowpass 8kHz
  - **雨声**：bandpass 1.2kHz + 0.3Hz LFO 频率调制
  - **海浪**：lowpass 600Hz + 0.08Hz LFO 增益调制
- 所有模式 0.5s 淡入，声音通过 AudioContext 播放（单例，resume/suspend 自动管理）
- 在设置面板中通过 `AmbientMode` 选择切换

## 通信模式

```
渲染进程 → 主进程（请求/响应）: ipcRenderer.invoke → ipcMain.handle
  示例: toggleAlwaysOnTop, getAlwaysOnTop

渲染进程 → 主进程（通知）: ipcRenderer.send → ipcMain.on
  示例: updateTray, updateTrayMode

主进程 → 渲染进程（事件）: mainWindow.webContents.send → ipcRenderer.on
  示例: tray-action （通过 onTrayAction 回调暴露）
```
