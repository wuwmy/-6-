import { Card, Suit, Rank, HandResult } from '../types/game';

// ===== 牌值系统 =====
// 大同扎股子单牌大小顺序：
// 大王 > 小王 > ♥3 > ♦3 > 4 > ♣3/♠3 > 2 > A > K > Q > J > 10 > 9 > 8 > 7 > 6 > 5
//
// 内部编号（越大越强）：
//   5=1, 6=2, 7=3, 8=4, 9=5, 10=6, J=7, Q=8, K=9, A=10, 2=11
//   ♣3=♠3=♦3=♥3=12  （所有3统一value=12，用于配对/炸弹）
//   4=13             （4 比普通3大）
//   小王=16, 大王=17
//
// 特殊规则：
//   - 单张红三（♥3/♦3）出的时候可以压任意非王牌单张（最大单张）
//   - 红三参与对子/炸弹时，按普通3的大小（value=12），可被4等压
//   - ♥3+♦3 一起出两张 = "满天飞"，只输双王（王炸），压一切普通牌和炸弹
//
// ===== 牌型（扎股子只有以下牌型）=====
//   王炸(royal_bomb) > 满天飞(man_tian_fei) > 大炸弹(big_bomb) > 炸弹(bomb) > 对子(pair) > 单张(single)
//
// ===== 炸弹压制体系（核心规则）=====
//   炸弹（三张同rank）：可压 单张、对子、比它小的炸弹
//   大炸弹（四张同rank）：可压 单张、对子、炸弹、比它小的大炸弹
//   满天飞：压 一切（除王炸）
//   王炸：压 一切

export function getCardValue(card: Card): number {
  if (card.rank === 'big_joker')    return 17;
  if (card.rank === 'small_joker')  return 16;
  if (card.rank === '3') return 12; // 所有3统一
  const ORDER: Partial<Record<Rank, number>> = {
    '5': 1, '6': 2, '7': 3, '8': 4, '9': 5, '10': 6,
    'J': 7, 'Q': 8, 'K': 9, 'A': 10, '2': 11, '4': 13,
  };
  return ORDER[card.rank] ?? 0;
}

// 获取单张红三的有效比较值（作为最大单张）
function getSingleRed3Value(card: Card): number {
  if (card.rank === '3' && card.suit === 'diamonds') return 14; // ♦3 压所有非王
  if (card.rank === '3' && card.suit === 'hearts') return 15;   // ♥3 压所有非王
  return getCardValue(card);
}

// 判断是否是红三（♥3 或 ♦3）
export function isRed3Card(card: Card): boolean {
  return card.isRed3;
}

// 创建一副牌
// 5人局：去掉所有6，共48张（无大小王）
// 6人局：54张（含大小王）
export function createDeck(playerCount: 5 | 6 = 6): Card[] {
  const suits: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
  const ranks: Rank[] = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];
  const deck: Card[] = [];

  for (const suit of suits) {
    for (const rank of ranks) {
      if (playerCount === 5 && rank === '6') continue;

      const isRed3 = (suit === 'hearts' || suit === 'diamonds') && rank === '3';

      const card: Card = {
        id: `${suit}_${rank}`,
        suit,
        rank,
        value: getCardValue({ id: '', suit, rank, value: 0, isRed3 } as Card),
        isRed3,
      };
      deck.push(card);
    }
  }

  if (playerCount === 6) {
    deck.push({ id: 'joker_small', suit: 'joker', rank: 'small_joker', value: 16, isRed3: false });
    deck.push({ id: 'joker_big',   suit: 'joker', rank: 'big_joker',   value: 17, isRed3: false });
  }

  return shuffle(deck);
}

// 洗牌
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 发牌
export function dealCards(deck: Card[], playerCount: number): Card[][] {
  const hands: Card[][] = Array.from({ length: playerCount }, () => []);
  const cardsPerPlayer = Math.floor(deck.length / playerCount);
  for (let i = 0; i < cardsPerPlayer * playerCount; i++) {
    hands[i % playerCount].push(deck[i]);
  }
  return hands.map(sortCards);
}

// 排序手牌：按 value 升序（最小牌在左），同value按花色
export function sortCards(cards: Card[]): Card[] {
  return [...cards].sort((a, b) => {
    if (a.value !== b.value) return a.value - b.value;
    const suitOrder: Record<Suit, number> = { spades: 0, clubs: 1, diamonds: 2, hearts: 3, joker: 4 };
    return suitOrder[a.suit] - suitOrder[b.suit];
  });
}

// 获取牌的显示文字
export function getCardDisplay(card: Card): { rank: string; suitSymbol: string; color: string } {
  const rankDisplay: Record<Rank, string> = {
    '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
    '10': '10', 'J': 'J', 'Q': 'Q', 'K': 'K', 'A': 'A', '2': '2',
    'small_joker': '小', 'big_joker': '大',
  };
  const suitSymbols: Record<Suit, string> = {
    hearts: '♥', diamonds: '♦', clubs: '♣', spades: '♠', joker: '王',
  };
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds' || card.suit === 'joker';
  return {
    rank: rankDisplay[card.rank],
    suitSymbol: suitSymbols[card.suit],
    color: isRed ? '#e74c3c' : '#1a1a2e',
  };
}

// ===== 工具函数 =====

// 按 rank 分组（用于判断对子/炸弹）
export function groupByRank(cards: Card[]): Record<string, Card[]> {
  const groups: Record<string, Card[]> = {};
  for (const card of cards) {
    const key = card.rank;
    if (!groups[key]) groups[key] = [];
    groups[key].push(card);
  }
  return groups;
}

// 按 value 分组
export function groupByValue(cards: Card[]): Record<number, Card[]> {
  const groups: Record<number, Card[]> = {};
  for (const card of cards) {
    if (!groups[card.value]) groups[card.value] = [];
    groups[card.value].push(card);
  }
  return groups;
}

// 判断是否是满天飞：恰好2张，都是rank=3，且一张♥3一张♦3
function isManTianFei(cards: Card[]): boolean {
  if (cards.length !== 2) return false;
  const hasHearts3 = cards.some(c => c.rank === '3' && c.suit === 'hearts');
  const hasDiamonds3 = cards.some(c => c.rank === '3' && c.suit === 'diamonds');
  return hasHearts3 && hasDiamonds3;
}

// ===== 牌型判断 =====
// 扎股子只有：单张、对子、炸弹（三张）、大炸弹（四张）、满天飞、王炸
// 没有顺子、连对、飞机、三带一、三带二

export function analyzeHand(cards: Card[]): HandResult {
  if (!cards || cards.length === 0) return { type: 'invalid', cards: cards || [], mainValue: 0, length: 0 };

  const sorted = sortCards(cards);
  const n = sorted.length;

  // ===== 满天飞：♥3 + ♦3 =====
  if (isManTianFei(sorted)) {
    return { type: 'man_tian_fei', cards: sorted, mainValue: 99, length: 2 };
  }

  // ===== 王炸 =====
  if (n === 2 && sorted[0].rank === 'small_joker' && sorted[1].rank === 'big_joker') {
    return { type: 'royal_bomb', cards: sorted, mainValue: 100, length: 2 };
  }

  // ===== 单张 =====
  if (n === 1) {
    const card = sorted[0];
    // 红三单张 = 最大单张（比王以外都大）
    if (card.rank === '3' && card.isRed3) {
      return { type: 'single', cards: sorted, mainValue: getSingleRed3Value(card), length: 1 };
    }
    return { type: 'single', cards: sorted, mainValue: card.value, length: 1 };
  }

  // ===== 对子（两张同 rank）=====
  if (n === 2) {
    const rankGroups = groupByRank(sorted);
    const ranks = Object.keys(rankGroups);
    if (ranks.length === 1 && rankGroups[ranks[0]].length === 2) {
      return { type: 'pair', cards: sorted, mainValue: sorted[0].value, length: 2 };
    }
    // 不同 rank 的2张 = 无效
  }

  // ===== 炸弹（三张同 rank）=====
  if (n === 3) {
    const rankGroups = groupByRank(sorted);
    const ranks = Object.keys(rankGroups);
    if (ranks.length === 1 && rankGroups[ranks[0]].length === 3) {
      return { type: 'bomb', cards: sorted, mainValue: sorted[0].value, length: 3 };
    }
  }

  // ===== 大炸弹（四张同 rank）=====
  if (n === 4) {
    const rankGroups = groupByRank(sorted);
    const ranks = Object.keys(rankGroups);
    if (ranks.length === 1 && rankGroups[ranks[0]].length === 4) {
      return { type: 'big_bomb', cards: sorted, mainValue: sorted[0].value, length: 4 };
    }
  }

  return { type: 'invalid', cards: sorted, mainValue: 0, length: n };
}

// ===== 比较两手牌 =====
// 压制体系：
//   王炸 > 满天飞 > 大炸弹(四张) > 炸弹(三张) > 对子 > 单张
//   炸弹(三张) 可压 单张、对子、比它小的炸弹
//   大炸弹(四张) 可压 单张、对子、炸弹、比它小的大炸弹
export function canBeat(challenger: HandResult, defender: HandResult | null): boolean {
  if (!defender || !defender.cards.length) return challenger.type !== 'invalid';
  if (challenger.type === 'invalid') return false;

  // 王炸打一切
  if (challenger.type === 'royal_bomb') return true;
  if (defender.type === 'royal_bomb') return false;

  // 满天飞打一切（除了王炸）
  if (challenger.type === 'man_tian_fei') return true;
  if (defender.type === 'man_tian_fei') return false;

  // 大炸弹(四张)打一切普通牌和炸弹(三张)
  if (challenger.type === 'big_bomb') {
    if (defender.type === 'big_bomb') {
      return challenger.mainValue > defender.mainValue; // 大炸弹之间比主牌值
    }
    return true; // 大炸弹压单张/对子/炸弹(三张)
  }
  if (defender.type === 'big_bomb') return false; // 只有更大的大炸弹/满天飞/王炸能压

  // 炸弹(三张)打普通牌（单张/对子）
  if (challenger.type === 'bomb') {
    if (defender.type === 'bomb') {
      return challenger.mainValue > defender.mainValue; // 炸弹之间比主牌值
    }
    return true; // 炸弹(三张)压单张/对子
  }
  if (defender.type === 'bomb') return false; // 只有更大的炸弹/大炸弹/满天飞/王炸能压

  // 其余必须同类型同长度（单张对单张、对子对对子）
  if (challenger.type !== defender.type) return false;
  if (challenger.length !== defender.length) return false;

  return challenger.mainValue > defender.mainValue;
}

// ===== 高性能：找出手牌中所有可出的组合（AI用） =====

export function findPlayableHands(cards: Card[], lastPlay: HandResult | null): HandResult[] {
  const playable: HandResult[] = [];
  const sorted = sortCards(cards);
  const rankGroups = groupByRank(sorted);

  if (!lastPlay) {
    // 自由出牌：生成所有合法牌型

    // 满天飞
    const h3 = sorted.find(c => c.rank === '3' && c.suit === 'hearts');
    const d3 = sorted.find(c => c.rank === '3' && c.suit === 'diamonds');
    if (h3 && d3) {
      playable.push(analyzeHand([h3, d3]));
    }

    // 王炸
    const sj = sorted.find(c => c.rank === 'small_joker');
    const bj = sorted.find(c => c.rank === 'big_joker');
    if (sj && bj) {
      playable.push(analyzeHand([sj, bj]));
    }

    // 单张
    for (const card of sorted) {
      playable.push(analyzeHand([card]));
    }

    // 对子（按rank分组，同rank ≥ 2张）
    for (const rank of Object.keys(rankGroups)) {
      if (rankGroups[rank].length >= 2) {
        playable.push(analyzeHand(rankGroups[rank].slice(0, 2)));
      }
    }

    // 炸弹（三张同rank）
    for (const rank of Object.keys(rankGroups)) {
      if (rankGroups[rank].length >= 3) {
        playable.push(analyzeHand(rankGroups[rank].slice(0, 3)));
      }
    }

    // 大炸弹（四张同rank）
    for (const rank of Object.keys(rankGroups)) {
      if (rankGroups[rank].length === 4) {
        playable.push(analyzeHand(rankGroups[rank]));
      }
    }

  } else {
    // 跟牌：生成能压过上家的牌
    const defType = lastPlay.type;
    const defValue = lastPlay.mainValue;

    // 对手是单张
    if (defType === 'single') {
      // 更大的单张
      for (const card of sorted) {
        const cardValue = (card.rank === '3' && card.isRed3) ? getSingleRed3Value(card) : card.value;
        if (cardValue > defValue) {
          playable.push(analyzeHand([card]));
        }
      }
    }

    // 对手是对子
    if (defType === 'pair') {
      // 更大的对子
      for (const rank of Object.keys(rankGroups)) {
        if (rankGroups[rank].length >= 2) {
          const pairMainVal = rankGroups[rank][0].value;
          if (pairMainVal > defValue) {
            playable.push(analyzeHand(rankGroups[rank].slice(0, 2)));
          }
        }
      }
    }

    // 对手是炸弹（三张）
    if (defType === 'bomb') {
      // 更大的炸弹（三张）
      for (const rank of Object.keys(rankGroups)) {
        if (rankGroups[rank].length >= 3) {
          const bombVal = rankGroups[rank][0].value;
          if (bombVal > defValue) {
            playable.push(analyzeHand(rankGroups[rank].slice(0, 3)));
          }
        }
      }
    }

    // 对手是大炸弹（四张）
    if (defType === 'big_bomb') {
      // 更大的大炸弹（四张）
      for (const rank of Object.keys(rankGroups)) {
        if (rankGroups[rank].length === 4) {
          const bigBombVal = rankGroups[rank][0].value;
          if (bigBombVal > defValue) {
            playable.push(analyzeHand(rankGroups[rank]));
          }
        }
      }
    }

    // 对手是满天飞：只能王炸
    if (defType === 'man_tian_fei') {
      const sj = sorted.find(c => c.rank === 'small_joker');
      const bj = sorted.find(c => c.rank === 'big_joker');
      if (sj && bj) {
        playable.push(analyzeHand([sj, bj]));
      }
    }

    // 炸弹/大炸弹可以压一切非炸弹/非满天飞/非王炸的牌
    if (defType === 'single' || defType === 'pair' || defType === 'bomb') {
      // 用大炸弹（四张）压
      for (const rank of Object.keys(rankGroups)) {
        if (rankGroups[rank].length === 4) {
          playable.push(analyzeHand(rankGroups[rank]));
        }
      }
    }
    if (defType === 'single' || defType === 'pair') {
      // 用炸弹（三张）压（只有单张和对子可以用炸弹压，炸弹对炸弹只能用更大的炸弹）
      for (const rank of Object.keys(rankGroups)) {
        if (rankGroups[rank].length >= 3 && rankGroups[rank].length < 4) {
          playable.push(analyzeHand(rankGroups[rank].slice(0, 3)));
        }
      }
    }

    // 满天飞也能压一切（除王炸）
    if (defType !== 'royal_bomb' && defType !== 'man_tian_fei') {
      const h3 = sorted.find(c => c.rank === '3' && c.suit === 'hearts');
      const d3 = sorted.find(c => c.rank === '3' && c.suit === 'diamonds');
      if (h3 && d3) {
        playable.push(analyzeHand([h3, d3]));
      }
    }

    // 王炸压一切
    if (defType !== 'royal_bomb') {
      const sj = sorted.find(c => c.rank === 'small_joker');
      const bj = sorted.find(c => c.rank === 'big_joker');
      if (sj && bj) {
        playable.push(analyzeHand([sj, bj]));
      }
    }
  }

  return playable;
}

// 找红桃5的持有者（确定先手）
export function findHearts5(hands: Card[][]): number {
  for (let i = 0; i < hands.length; i++) {
    if (hands[i].some(c => c.suit === 'hearts' && c.rank === '5')) return i;
  }
  return 0;
}
