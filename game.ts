import React, { useState } from 'react';
import { useUserStore } from '../store';

interface AuthPageProps {
  onSuccess: () => void;
}

export default function AuthPage({ onSuccess }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useUserStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    await new Promise(r => setTimeout(r, 600));
    
    if (mode === 'login') {
      const result = login(username, password);
      if (result.success) onSuccess();
      else setError(result.message);
    } else {
      if (password !== confirmPwd) {
        setError('两次密码不一致');
        setLoading(false);
        return;
      }
      const result = register(username, password, nickname);
      if (result.success) onSuccess();
      else setError(result.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* 背景 */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a0f1e] via-[#0d1f3c] to-[#0a1628]" />
      
      {/* 装饰性扑克牌 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {['♠', '♥', '♦', '♣'].map((suit, i) => (
          <div
            key={suit}
            className="absolute text-6xl opacity-5 animate-float"
            style={{
              left: `${15 + i * 22}%`,
              top: `${10 + (i % 2) * 60}%`,
              animationDelay: `${i * 0.8}s`,
              color: i % 2 === 0 ? '#fff' : '#e74c3c',
            }}
          >
            {suit}
          </div>
        ))}
      </div>

      <div className="relative z-10 w-full max-w-md px-4 animate-fade-in">
        {/* Logo / 标题 */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">🀄</div>
          <h1 className="text-4xl font-bold text-white mb-1" style={{ fontFamily: 'Ma Shan Zheng, serif' }}>
            大同扎股子
          </h1>
          <p className="text-gray-400 text-sm">山西大同经典扑克游戏</p>
        </div>

        {/* 登录/注册卡片 */}
        <div className="glass-card p-8">
          {/* Tab切换 */}
          <div className="flex mb-6 bg-black/30 rounded-lg p-1">
            <button
              className={`flex-1 py-2.5 rounded-md text-sm font-medium transition-all ${
                mode === 'login' ? 'bg-[#f5a623] text-white shadow' : 'text-gray-400 hover:text-white'
              }`}
              onClick={() => { setMode('login'); setError(''); }}
            >
              登录
            </button>
            <button
              className={`flex-1 py-2.5 rounded-md text-sm font-medium transition-all ${
                mode === 'register' ? 'bg-[#f5a623] text-white shadow' : 'text-gray-400 hover:text-white'
              }`}
              onClick={() => { setMode('register'); setError(''); }}
            >
              注册
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">用户名</label>
              <input
                className="input-field"
                type="text"
                placeholder="请输入用户名"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">昵称（可选）</label>
                <input
                  className="input-field"
                  type="text"
                  placeholder="显示给其他玩家的名字"
                  value={nickname}
                  onChange={e => setNickname(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className="block text-sm text-gray-400 mb-1.5">密码</label>
              <input
                className="input-field"
                type="password"
                placeholder={mode === 'register' ? '至少6个字符' : '请输入密码'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">确认密码</label>
                <input
                  className="input-field"
                  type="password"
                  placeholder="再次输入密码"
                  value={confirmPwd}
                  onChange={e => setConfirmPwd(e.target.value)}
                  required
                  autoComplete="new-password"
                />
              </div>
            )}

            {error && (
              <div className="bg-red-500/20 border border-red-500/40 rounded-lg px-4 py-3 text-red-400 text-sm">
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary w-full mt-2 flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  处理中...
                </>
              ) : (
                mode === 'login' ? '🎮 开始游戏' : '✨ 立即注册'
              )}
            </button>
          </form>

          {/* 快速体验 */}
          <div className="mt-4 pt-4 border-t border-white/10 text-center">
            <button
              className="text-sm text-gray-500 hover:text-[#f5a623] transition-colors"
              onClick={() => {
                setUsername('guest' + Math.floor(Math.random() * 9000 + 1000));
                setPassword('123456');
                setNickname('游客');
                if (mode !== 'register') setMode('register');
              }}
            >
              快速体验（自动填写）
            </button>
          </div>
        </div>

        {/* 游戏说明 */}
        <div className="mt-6 text-center text-xs text-gray-600">
          <p>支持 5人局 / 6人局 · 人机对战 · 在线对战</p>
          <p className="mt-1">扎股子 = 捉红三 = 倒红三，山西大同经典棋牌游戏</p>
        </div>
      </div>
    </div>
  );
}
