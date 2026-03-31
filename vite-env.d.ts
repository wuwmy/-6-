@import url('https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&family=Noto+Sans+SC:wght@400;500;700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: 'Noto Sans SC', sans-serif;
  background: #0a1628;
  color: #fff;
  min-height: 100vh;
  overflow-x: hidden;
}

/* 扑克牌样式 */
.card {
  @apply relative inline-block cursor-pointer select-none;
  width: 60px;
  height: 88px;
  border-radius: 8px;
  background: white;
  border: 1px solid #ddd;
  box-shadow: 2px 4px 8px rgba(0,0,0,0.4);
  transition: transform 0.2s, box-shadow 0.2s;
}

.card:hover {
  transform: translateY(-8px);
  box-shadow: 2px 12px 16px rgba(0,0,0,0.5);
}

.card.selected {
  transform: translateY(-16px);
  box-shadow: 0 0 0 2px #ffd700, 2px 12px 16px rgba(0,0,0,0.5);
}

.card.disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.card-back {
  @apply absolute inset-0;
  border-radius: 8px;
  background: linear-gradient(135deg, #1a3a6b 0%, #0d1f45 100%);
  border: 3px solid #c9a227;
}

/* 桌面绿毯 */
.game-table {
  background: radial-gradient(ellipse at center, #2a8b52 0%, #1a6b3a 40%, #0f4524 100%);
  border: 4px solid #8b6914;
  box-shadow: inset 0 0 60px rgba(0,0,0,0.5), 0 0 0 8px #4a3208;
}

/* 玩家区域 */
.player-area {
  @apply relative flex flex-col items-center gap-2;
}

.player-avatar {
  @apply relative w-14 h-14 rounded-full flex items-center justify-center text-2xl;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: 2px solid #ffd700;
  box-shadow: 0 0 10px rgba(255,215,0,0.3);
}

.player-avatar.active {
  border-color: #ff6b35;
  box-shadow: 0 0 20px rgba(255,107,53,0.6);
  animation: pulseGold 1.5s infinite;
}

/* 滚动条美化 */
::-webkit-scrollbar {
  width: 8px;
}
::-webkit-scrollbar-track {
  background: #0a1628;
}
::-webkit-scrollbar-thumb {
  background: #2a4a7a;
  border-radius: 4px;
}

/* 按钮样式 */
.btn-primary {
  @apply px-6 py-2.5 rounded-lg font-semibold text-white transition-all duration-200;
  background: linear-gradient(135deg, #f5a623 0%, #d4880e 100%);
  box-shadow: 0 4px 15px rgba(245,166,35,0.3);
}
.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(245,166,35,0.4);
}
.btn-primary:active {
  transform: translateY(0);
}

.btn-secondary {
  @apply px-6 py-2.5 rounded-lg font-semibold transition-all duration-200;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  color: white;
}
.btn-secondary:hover {
  background: rgba(255,255,255,0.2);
}

.btn-danger {
  @apply px-6 py-2.5 rounded-lg font-semibold text-white transition-all duration-200;
  background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
}
.btn-danger:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(231,76,60,0.4);
}

/* 输入框 */
.input-field {
  @apply w-full px-4 py-3 rounded-lg outline-none transition-all duration-200;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.2);
  color: white;
}
.input-field::placeholder {
  color: rgba(255,255,255,0.4);
}
.input-field:focus {
  border-color: #f5a623;
  background: rgba(255,255,255,0.12);
  box-shadow: 0 0 0 3px rgba(245,166,35,0.15);
}

/* 卡片容器 */
.glass-card {
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
}

/* 粒子/星星背景 */
.stars-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

/* 动画 */
@keyframes slideIn {
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-slide-in { animation: slideIn 0.3s ease-out; }
.animate-fade-in { animation: fadeIn 0.4s ease-out; }

/* 胜利/失败 */
.win-overlay {
  background: radial-gradient(ellipse at center, rgba(255,215,0,0.2) 0%, rgba(0,0,0,0.8) 100%);
}
.lose-overlay {
  background: radial-gradient(ellipse at center, rgba(231,76,60,0.2) 0%, rgba(0,0,0,0.8) 100%);
}
