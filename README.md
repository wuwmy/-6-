# ===== PeerJS 信令服务器配置 =====
# 默认使用本地 Vite 代理（局域网联机），无需修改此文件

# 外网联机：如需使用外部信令服务器，取消注释并填入实际地址
# VITE_PEER_HOST=your-signaling-server.com
# VITE_PEER_PORT=443
# VITE_PEER_SECURE=true
# 🃏 扎股子 - 大同捉红三在线对战

基于 React + TypeScript + PeerJS 的扎股子（捉红三）在线联机游戏，支持 5 人局和 6 人局。

![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)
![Vite](https://img.shields.io/badge/Vite-8-purple)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-cyan)
![License](https://img.shields.io/badge/License-MIT-green)

## 📋 目录

- [游戏简介](#-游戏简介)
- [在线体验](#-在线体验)
- [功能特性](#-功能特性)
- [快速开始](#-快速开始)
- [联机配置](#-联机配置)
  - [局域网联机](#局域网联机)
  - [外网联机](#外网联机)
- [游戏规则](#-游戏规则)
- [技术架构](#-技术架构)
- [项目结构](#-项目结构)
- [开发说明](#-开发说明)

---

## 🎮 游戏简介

扎股子（又称捉红三）是山西大同地区广为流传的一种扑克牌游戏。游戏使用一副 54 张扑克牌（含大小王），玩家分为**三家**（捉方）和**股家**两个阵营进行对抗。

核心玩法：
- **5 人局**：2 家（三家）vs 3 家（股家）
- **6 人局**：2 家（三家）vs 4 家（股家）
- 持有**红桃 3** 和**方块 3** 的玩家为**三家**阵营，其余为**股家**阵营
- 三家或股家其中一方全部出完牌即为获胜

## ✨ 功能特性

- 🏠 **房间系统** — 创建房间 / 加入房间，支持房间码快速加入
- 🌐 **在线联机** — 基于 PeerJS（WebRTC）的 P2P 在线对战
- 🤖 **AI 对手** — 内置 AI 玩家，支持人机混合对战
- 🃏 **完整牌型** — 单张、对子、炸弹（三张）、大炸弹（四张）、满天飞、王炸
- 🔄 **接风机制** — 出牌者继续出牌或下家接风的完整规则实现
- 📱 **响应式设计** — 适配桌面和平板设备

## 🚀 快速开始

### 环境要求

- **Node.js** >= 18.0
- **npm** >= 9.0

### 安装与运行

```bash
# 1. 克隆项目
git clone https://github.com/your-username/zhaguzi-game.git
cd zhaguzi-game

# 2. 安装依赖
npm install

# 3. 启动开发服务器（包含信令服务器 + Vite 前端）
npm run dev
```

启动后访问：
- **前端页面**: http://localhost:5180
- **信令服务器**: http://localhost:9000（自动启动，无需手动操作）

### 仅启动前端（不含信令服务器）

```bash
npm run vite
```

### 生产构建

```bash
npm run build
npm run preview
```

## 🌐 联机配置

### 局域网联机

默认配置已支持局域网联机，**无需额外配置**：

1. 房主运行 `npm run dev`，创建房间
2. 同一局域网内的玩家用浏览器访问 `http://房主IP:5180`
3. 输入房间码加入即可

### 外网联机

外网联机需要**内网穿透**工具将 Vite 端口（5180）暴露到公网。

#### 推荐方案：cpolar

1. 安装 [cpolar](https://www.cpolar.com/)
2. 创建隧道，转发本地 5180 端口：

```bash
cpolar http 5180
```

3. 将生成的公网 URL 分享给朋友，朋友通过该 URL 访问即可

> **注意**：cpolar 免费版生成的域名每次重启会变化，适合临时联机。

#### 其他内网穿透方案

- **ngrok**: `ngrok http 5180`（注意：ngrok 免费版不支持 WebSocket）
- **frp**: 自建 frp 服务端，稳定可靠
- **cloudflared**: Cloudflare Tunnel，免费且稳定

#### 外部信令服务器（可选）

如果需要使用自建的外部 PeerJS 信令服务器，在项目根目录创建 `.env` 文件：

```bash
cp .env.example .env
```

编辑 `.env`：

```env
VITE_PEER_HOST=your-server.com
VITE_PEER_PORT=443
VITE_PEER_SECURE=true
```

> 大多数情况下使用默认的本地信令服务器即可，无需额外配置。

## 📜 游戏规则

### 牌值大小（从小到大）

| 牌 | 5 | 6 | 7 | 8 | 9 | 10 | J | Q | K | A | 2 | 3 | 4 | ♦3 | ♥3 | 小王 | 大王 |
|----|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 值 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 |

### 牌型说明

| 牌型 | 说明 | 大小关系 |
|------|------|----------|
| **单张** | 任意一张牌 | 按牌值比较 |
| **对子** | 两张相同 rank 的牌 | 按牌值比较（红三配对按普通 3 算） |
| **炸弹** | 三张相同 rank 的牌 | 可压任何单张/对子/炸弹 |
| **大炸弹** | 四张相同 rank 的牌 | 可压一切普通牌 |
| **满天飞** | ♥3 + ♦3 一起出 | 仅次于王炸，压一切普通牌 |
| **王炸** | 大王 + 小王一起出 | 最大牌型 |

### 特殊规则

1. **红三双重身份**：单张红三（♥3=15, ♦3=14）是最大的单张；但红三参与对子/炸弹时按普通 3（value=12）计算
2. **先手规则**：持有♥5的玩家先出牌，第一手必须包含♥5
3. **接风**：出牌且其他玩家都 pass → 出牌者继续自由出牌；出牌者已出局 → 下家接风
4. **亮牌**：发牌后，持有红三的玩家需亮牌公开身份（三家阵营）
5. **胜负**：三家或股家任一方全部出完 → 该方获胜

## 🏗 技术架构

### 技术栈

| 技术 | 用途 |
|------|------|
| **React 19** | UI 框架 |
| **TypeScript** | 类型安全 |
| **Vite 8** | 构建工具 & 开发服务器 |
| **Tailwind CSS 3** | 样式系统 |
| **Zustand 5** | 状态管理 |
| **PeerJS** | WebRTC P2P 通信 |
| **peer (1.0.2)** | PeerJS 信令服务器 |

### 架构设计

```
┌─────────────┐         ┌─────────────┐
│  玩家 A      │◄───────►│  玩家 B      │  WebRTC P2P
│  (Host)     │         │  (Guest)    │  直连通信
└──────┬──────┘         └──────┬──────┘
       │                       │
       ▼                       ▼
┌─────────────────────────────────────┐
│         PeerJS 信令服务器             │  仅用于建立连接
│         (localhost:9000)            │  信令完成后断开
└─────────────────────────────────────┘
```

- **Host**：创建房间，管理游戏状态，广播给所有 Guest
- **Guest**：加入房间，接收 Host 的游戏状态同步
- **通信模型**：星型拓扑，Host 为中心节点，Guest 之间不直连

### 核心模块

| 模块 | 文件 | 职责 |
|------|------|------|
| 游戏引擎 | `src/engine/gameEngine.ts` | 牌型判断、出牌校验、游戏流程控制 |
| AI 玩家 | `src/engine/aiPlayer.ts` | AI 出牌策略 |
| 网络通信 | `src/store/peerStore.ts` | PeerJS 连接管理、消息收发 |
| 游戏状态 | `src/store/index.ts` | Zustand 全局状态管理 |
| 类型定义 | `src/types/game.ts` | 牌、玩家、牌型等类型 |

## 📁 项目结构

```
zhaguzi-game/
├── public/                 # 静态资源
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/             # 图片等资源
│   ├── components/         # 公共组件
│   │   └── CardComponent.tsx   # 扑克牌组件
│   ├── engine/             # 游戏核心逻辑
│   │   ├── gameEngine.ts       # 牌型判断 & 游戏流程
│   │   └── aiPlayer.ts         # AI 出牌策略
│   ├── pages/              # 页面组件
│   │   ├── AuthPage.tsx        # 登录/注册页
│   │   ├── LobbyPage.tsx       # 大厅页
│   │   ├── RoomPage.tsx        # 房间页（联机）
│   │   └── GamePage.tsx        # 游戏主页面
│   ├── store/              # 状态管理
│   │   ├── index.ts            # Zustand 游戏状态
│   │   └── peerStore.ts        # PeerJS 网络通信
│   ├── types/              # TypeScript 类型
│   │   └── game.ts
│   ├── App.tsx             # 应用入口
│   ├── main.tsx            # 渲染入口
│   └── index.css           # 全局样式
├── .env.example            # 环境变量模板
├── .gitignore
├── index.html              # HTML 模板
├── package.json
├── vite.config.ts          # Vite 配置（含信令代理）
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── tailwind.config.js
├── postcss.config.js
└── eslint.config.js
```

## 🔧 开发说明

### 开发模式

```bash
# 启动开发环境（前端 + 信令服务器）
npm run dev

# 仅启动前端（需要信令服务器单独运行时）
npm run vite

# 仅启动信令服务器
npm run signal
```

### 代码检查

```bash
npm run lint
```

### 信令服务器

项目使用 [peer](https://github.com/peers/peerjs-server)（v1.0.2）作为信令服务器，通过 `concurrently` 与 Vite 同时启动。Vite 通过反向代理将 `/peerjs` 路径转发到本地信令服务器（端口 9000）。

### 房间码格式

房间码格式为 `zg-XXXXXX`（6 位大写字母 + 数字），排除了容易混淆的 `I`、`O`、`0`、`1` 字符。

## 📄 License

[MIT](LICENSE)

---

> 💡 **提示**：如果觉得好玩，欢迎 Star ⭐ 和 Fork！有问题欢迎提 Issue。
