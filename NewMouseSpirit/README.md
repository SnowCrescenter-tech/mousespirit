# NewMouseSpirit / 自动鼠标精灵

![License](https://img.shields.io/badge/license-MIT-blue.svg) ![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg)

[English](#english) | [中文](#chinese)

---

<a name="english"></a>
## English

**NewMouseSpirit** is a modern, cross-platform mouse automation tool built with **Tauri** and **React**. It is designed to be lightweight, beautiful, and feature-rich, offering auto-clicking and macro recording capabilities with "human-like" randomization features.

### ✨ Features

*   **Auto Clicker**:
    *   Configurable click interval (ms).
    *   Supports Left, Right, and Middle mouse buttons.
    *   Infinite loop or fixed count repetition modes.
*   **Macro Recorder**:
    *   Record and replay complex mouse and keyboard sequences.
    *   Visual event log showing recorded actions.
    *   Save and Load scripts (coming soon).
*   **Human-like Randomization**:
    *   **Position Jitter**: Adds slight random offsets to clicks to simulate human inaccuracy.
    *   **Humanized Delay**: Randomizes time intervals between actions.
    *   **Bezier Movement**: Simulates natural, curved mouse paths instead of robotic straight lines.
*   **Modern UI**:
    *   Glassmorphism design using Tailwind CSS.
    *   Bilingual support (English/Chinese).
    *   Low resource consumption.

### 🚀 Installation

1.  Download the latest release for your OS from the [Releases](https://github.com/your-repo/releases) page.
2.  **Windows**: Run the `.msi` or `.exe` installer.
3.  **macOS**: Drag the `.app` to your Applications folder.
4.  **Linux**: Run the `.AppImage` or install via `.deb`.

### 📖 Usage

#### Auto Clicker
1.  Navigate to the **Clicker** tab.
2.  Set your desired **Click Interval**.
3.  Select the **Mouse Button** to simulate.
4.  Choose **Mode** (Infinite or Count).
5.  Click **Start Clicker** (or use the global hotkey if configured).
6.  Click **Stop Running** to end the session.

#### Macro Recorder
1.  Navigate to the **Recorder** tab.
2.  Click **Record**. The app will minimize to the tray (optional) and start logging your actions.
3.  Perform your task.
4.  Click **Stop** to finish recording.
5.  Review the **events.log** in the UI.
6.  Click **Play** to reproduce the actions.

#### Settings
*   **Language**: Switch between English and Chinese.
*   **Position Jitter**: Toggle to add randomness to click coordinates.
*   **Humanized Delay**: Adjust the min/max multipliers for delay randomization.
*   **Bezier Movement**: Toggle for curved mouse paths.

### 🛠️ Development

Prerequisites:
*   [Rust](https://www.rust-lang.org/tools/install)
*   [Node.js](https://nodejs.org/) & npm

```bash
# Clone the repository
git clone https://github.com/yourusername/NewMouseSpirit.git
cd NewMouseSpirit

# Install frontend dependencies
npm install

# Run in development mode
npm run tauri dev

# Build for production
npm run tauri build
```

---

<a name="chinese"></a>
## 中文

**NewMouseSpirit (自动鼠标精灵)** 是一款基于 **Tauri** 和 **React** 构建的现代化、跨平台鼠标自动化工具。它设计轻巧、界面美观且功能丰富，提供自动连点和宏录制功能，并具备“拟人化”随机特性。

### ✨ 功能特点

*   **自动连点器**：
    *   可配置点击间隔（毫秒）。
    *   支持鼠标左键、右键和中键。
    *   支持无限循环或指定次数模式。
*   **宏录制器**：
    *   录制并回放复杂的鼠标和键盘操作序列。
    *   可视化的事件日志展示录制动作。
    *   支持脚本保存与加载（开发中）。
*   **拟人化随机**：
    *   **位置随机化**：在点击位置增加微小的随机偏移，模拟人工操作误差。
    *   **拟人化延迟**：随机化动作之间的时间间隔。
    *   **贝塞尔曲线移动**：模拟自然、弯曲的鼠标移动轨迹，拒绝机械直线。
*   **现代化界面**：
    *   基于 Tailwind CSS 的玻璃拟态设计。
    *   中英文双语支持。
    *   极低的资源占用。

### 🚀 安装说明

1.  从 [发布页面](https://github.com/your-repo/releases) 下载适合您操作系统的最新版本。
2.  **Windows**: 运行 `.msi` 或 `.exe` 安装程序。
3.  **macOS**: 将 `.app` 文件拖入应用程序文件夹。
4.  **Linux**: 运行 `.AppImage` 或通过 `.deb` 安装。

### 📖 使用指南

#### 自动连点器
1.  进入 **连点器** 标签页。
2.  设置您期望的 **点击间隔**。
3.  选择要模拟的 **按键**。
4.  选择 **模式**（无限循环或指定次数）。
5.  点击 **开始运行**。
6.  点击 **停止运行** 结束任务。

#### 宏录制器
1.  进入 **录制器** 标签页。
2.  点击 **录制**。软件将开始记录您的操作。
3.  执行您的一系列任务。
4.  点击 **停止** 完成录制。
5.  在界面中查看 **事件日志**。
6.  点击 **回放** 重现操作。

#### 设置
*   **语言**：切换中文或英文界面。
*   **位置随机化**：开启后为点击坐标添加随机偏移。
*   **拟人化延迟**：调整延迟随机化的最小/最大倍率。
*   **贝塞尔曲线移动**：开启后鼠标移动将呈现自然的曲线轨迹。

### 🛠️ 开发指南

前置要求：
*   [Rust](https://www.rust-lang.org/tools/install)
*   [Node.js](https://nodejs.org/) & npm

```bash
# 克隆仓库
git clone https://github.com/yourusername/NewMouseSpirit.git
cd NewMouseSpirit

# 安装前端依赖
npm install

# 运行开发模式
npm run tauri dev

# 构建生产版本
npm run tauri build
```
