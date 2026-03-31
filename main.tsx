import React, { useState, useEffect, useCallback } from 'react';
import { useUserStore, useGameStore } from './store';
import { usePeerNetwork, NetMessage } from './store/peerStore';
import { Room, Player, Team } from './types/game';
import AuthPage from './pages/AuthPage';
import LobbyPage from './pages/LobbyPage';
import RoomPage from './pages/RoomPage';
import GamePage from './pages/GamePage';

type AppPage = 'auth' | 'lobby' | 'room' | 'game';

const AI_NAMES = ['赵老六', '李三儿', '张大嘴', '王翠花', '刘大妈'];
const AI_AVATARS = ['🤖', '👾', '🎭', '🦸', '🧙'];

export default function App() {
  const { currentUser, updateGameRecord } = useUserStore();
  const { game, initGame, resetGame, restartGame, setNetHost, receiveNetState, isNetHost } = useGameStore();
  const [page, setPage] = useState<AppPage>(currentUser ? 'lobby' : 'auth');
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [myPlayer, setMyPlayer] = useState<Player | null>(null);
  const [roomCode, setRoomCode] = useState<string>('');
  const [netStatus, setNetStatus] = useState<string>('');

  const handleAuthSuccess = () => setPage('lobby');

  // ===== 初始化 PeerJS =====
  // 使用 ref 防止 StrictMode double-mount 反复 init/destroy
  const initRef = React.useRef(false);
  
  useEffect(() => {
    if (currentUser) {
      const net = usePeerNetwork();
      
      // StrictMode 下会 mount → unmount → mount，避免重复 init/destroy
      if (initRef.current) {
        console.log('[App] Skipping duplicate init (StrictMode)');
        return;
      }
      initRef.current = true;
      
      net.init(currentUser.id, currentUser.nickname, currentUser.avatar);
      
      // 设置消息处理器
      net.onMessage = (msg: NetMessage) => {
        if (msg.type === 'game-state') {
          // Guest 接收 Host 的游戏状态
          receiveNetState(msg.payload);
        }
      };

      net.onStatusChange = (status: string) => {
        setNetStatus(status);
      };

      return () => {
        // 不自动 destroy，让 handleLeaveRoom/handleLeaveGame 手动管理
        // 避免 StrictMode unmount 时误杀有效的 peer 连接
        console.log('[App] useEffect cleanup (not destroying peer)');
      };
    }
  }, [currentUser]);

  // ===== 创建网络房间 =====
  const handleCreateNetRoom = async (player: Player, maxPlayers: 5 | 6) => {
    const net = usePeerNetwork();
    try {
      console.log('[App] Creating net room...');
      const code = await net.createRoom();
      setRoomCode(code);
      setNetHost(true);
      setNetStatus('');
      console.log('[App] Net room created, code:', code);

      // 设置 Host 玩家信息到 peerStore（用于在 peerStore 层直接广播 room-state）
      net.setHostPlayerInfo({
        playerId: player.id,
        playerName: player.name,
        avatar: player.avatar,
      });

      const room: Room = {
        id: `net_${code}`,
        name: `房间 ${code}`,
        host: currentUser!.id,
        players: [player],
        maxPlayers,
        status: 'waiting',
        gameMode: 'pvp',
        createdAt: new Date().toISOString(),
      };
      setCurrentRoom(room);
      setMyPlayer(player);
      setPage('room');
    } catch (e: any) {
      console.error('[App] Create net room failed:', e.message);
      setNetStatus('创建房间失败：' + e.message);
    }
  };

  // ===== 加入网络房间 =====
  const handleJoinNetRoom = async (code: string, playerName: string, playerAvatar: string): Promise<boolean> => {
    const net = usePeerNetwork();
    const success = await net.joinRoom(code, currentUser!.id, playerName, playerAvatar);
    if (success) {
      setRoomCode(code);
      setNetHost(false);

      // Guest 创建一个虚拟房间用于显示房间页面
      const guestPlayer: Player = {
        id: currentUser!.id,
        name: currentUser!.nickname,
        avatar: currentUser!.avatar,
        isHuman: true,
        isAI: false,
        cards: [],
        team: null,
        declaredTeam: null,
        isReady: false,
        position: 0,
        isFinished: false,
        finishRank: 0,
      };
      setMyPlayer(guestPlayer);

      // 创建一个虚拟的 Room 对象给 RoomPage 用
      const guestRoom: Room = {
        id: `net_${code}`,
        name: `房间 ${code}`,
        host: '', // Guest 不知道 host 是谁
        players: [guestPlayer], // 本地玩家
        maxPlayers: 6, // 默认值，等 Host 同步
        status: 'waiting',
        gameMode: 'pvp',
        createdAt: new Date().toISOString(),
      };
      setCurrentRoom(guestRoom);
      setPage('room'); // Guest 进入房间页面等待
      return true;
    } else {
      return false;
    }
  };

  const handleStartPVE = (playerCount: 5 | 6) => {
    if (!currentUser) return;
    
    const humanPlayer: Player = {
      id: currentUser.id,
      name: currentUser.nickname,
      avatar: currentUser.avatar,
      isHuman: true,
      isAI: false,
      cards: [],
      team: null,
      isReady: false,
      position: 0,
      isFinished: false,
      finishRank: 0,
      declaredTeam: null,
    };

    const players: Player[] = [humanPlayer];
    for (let i = 0; i < playerCount - 1; i++) {
      players.push({
        id: `ai_pve_${i}`,
        name: AI_NAMES[i % AI_NAMES.length],
        avatar: AI_AVATARS[i % AI_AVATARS.length],
        isHuman: false,
        isAI: true,
        cards: [],
        team: null,
        isReady: false,
        position: i + 1,
        isFinished: false,
        finishRank: 0,
        declaredTeam: null,
      });
    }
    
    initGame(players, playerCount, currentUser.id);
    setPage('game');
  };

  const handleStartGame = () => {
    setPage('game');
  };

  const handleGameEnd = (winner: Team | null) => {
    const myPlayerData = game.players.find(p => p.id === game.myPlayerId);
    const myTeam = myPlayerData?.team || null;
    const myFinishRank = myPlayerData?.finishRank || game.players.length;
    const isDraw = winner === null;
    const won = !isDraw && winner === myTeam;
    const duration = game.startTime ? Math.floor((Date.now() - game.startTime) / 1000) : 0;

    updateGameRecord(won, isDraw, game.players.length, myTeam, myFinishRank);
    
    try {
      const historyKey = 'zhaguzi_history';
      const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
      if (history.length > 0) {
        history[0].duration = duration;
        localStorage.setItem(historyKey, JSON.stringify(history));
      }
    } catch {}

    restartGame();
  };

  const handleLeaveGame = () => {
    resetGame();
    setRoomCode('');
    setPage('lobby');
  };

  const handleLeaveRoom = () => {
    const net = usePeerNetwork();
    net.destroy();
    setCurrentRoom(null);
    setMyPlayer(null);
    setRoomCode('');
    setPage('lobby');
  };

  return (
    <div className="min-h-screen">
      {page === 'auth' && (
        <AuthPage onSuccess={handleAuthSuccess} />
      )}
      
      {page === 'lobby' && currentUser && (
        <LobbyPage
          onStartPVE={handleStartPVE}
          onCreateNetRoom={handleCreateNetRoom}
          onJoinNetRoom={handleJoinNetRoom}
          netStatus={netStatus}
        />
      )}
      
      {page === 'room' && currentRoom && myPlayer && (
        <RoomPage
          room={currentRoom}
          myPlayer={myPlayer}
          onStartGame={handleStartGame}
          onLeave={handleLeaveRoom}
          roomCode={roomCode}
          isNetHost={isNetHost}
        />
      )}
      
      {page === 'game' && (
        <GamePage
          onGameEnd={handleGameEnd}
          onLeave={handleLeaveGame}
          roomCode={roomCode}
        />
      )}
      
      {page !== 'auth' && !currentUser && (
        <AuthPage onSuccess={handleAuthSuccess} />
      )}
    </div>
  );
}
