import React from 'react';
import { Card, Suit } from '../types/game';
import { getCardDisplay } from '../engine/gameEngine';

interface CardComponentProps {
  card: Card;
  selected?: boolean;
  onClick?: () => void;
  faceDown?: boolean;
  small?: boolean;
  disabled?: boolean;
}

export default function CardComponent({ card, selected, onClick, faceDown, small, disabled }: CardComponentProps) {
  const { rank, suitSymbol, color } = getCardDisplay(card);
  
  if (faceDown) {
    return (
      <div
        className={`card card-back ${small ? 'w-10 h-14' : ''} ${disabled ? 'opacity-50' : ''}`}
        style={small ? { width: 40, height: 56 } : {}}
      >
        <div className="card-back absolute inset-0 rounded-lg flex items-center justify-center">
          <div className="text-[#c9a227] text-xl opacity-50">🀄</div>
        </div>
      </div>
    );
  }

  const isJoker = card.suit === 'joker';
  
  return (
    <div
      className={`card ${selected ? 'selected' : ''} ${disabled ? 'disabled' : ''} ${small ? '' : ''}`}
      style={small ? { width: 40, height: 56, borderRadius: 5 } : {}}
      onClick={disabled ? undefined : onClick}
    >
      {isJoker ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-lg"
          style={{ background: card.rank === 'big_joker' ? 'linear-gradient(135deg,#ff6b35,#f7c59f)' : 'linear-gradient(135deg,#667eea,#764ba2)' }}
        >
          <span className="text-white text-xs font-bold">
            {card.rank === 'big_joker' ? '大' : '小'}
          </span>
          <span className="text-white text-xs">王</span>
        </div>
      ) : (
        <>
          {/* 左上角 */}
          <div className="absolute top-1 left-1 flex flex-col items-center leading-none" style={{ color }}>
            <span className={`font-bold ${small ? 'text-xs' : 'text-sm'}`}>{rank}</span>
            <span className={small ? 'text-xs' : 'text-sm'}>{suitSymbol}</span>
          </div>
          
          {/* 中央花色 */}
          {!small && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl" style={{ color }}>{suitSymbol}</span>
            </div>
          )}
          
          {/* 右下角（倒置） */}
          {!small && (
            <div
              className="absolute bottom-1 right-1 flex flex-col items-center leading-none"
              style={{ color, transform: 'rotate(180deg)' }}
            >
              <span className="text-sm font-bold">{rank}</span>
              <span className="text-sm">{suitSymbol}</span>
            </div>
          )}

          {/* 3家标记 */}
          {card.isRed3 && (
            <div className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-bl-lg rounded-tr-md flex items-center justify-center">
              <span className="text-white" style={{ fontSize: 7 }}>3</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// 手牌组展示（用于展示出过的牌或AI的牌）
export function CardGroup({ cards, small }: { cards: Card[]; small?: boolean }) {
  return (
    <div className="flex gap-1 flex-wrap justify-center">
      {cards.map(card => (
        <CardComponent key={card.id} card={card} small={small} />
      ))}
    </div>
  );
}

// 牌背组（用于显示AI手牌数量）
export function CardBacks({ count, small }: { count: number; small?: boolean }) {
  const show = Math.min(count, 8);
  return (
    <div className="flex">
      {Array.from({ length: show }).map((_, i) => (
        <div
          key={i}
          className="card card-back"
          style={{
            width: small ? 30 : 40,
            height: small ? 42 : 56,
            borderRadius: 5,
            marginLeft: i === 0 ? 0 : -20,
            zIndex: i,
          }}
        >
          <div className="card-back absolute inset-0 rounded flex items-center justify-center">
            <span className="text-[#c9a227] opacity-50" style={{ fontSize: 12 }}>🀄</span>
          </div>
        </div>
      ))}
      {count > 8 && (
        <span className="text-gray-400 text-xs self-end ml-2">+{count - 8}</span>
      )}
    </div>
  );
}

// 花色符号颜色工具
export function getSuitColor(suit: Suit): string {
  return suit === 'hearts' || suit === 'diamonds' ? '#e74c3c' : '#1a1a2e';
}
