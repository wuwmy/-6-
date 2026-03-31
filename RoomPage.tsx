import { Card, Player, HandResult, Team } from '../types/game';
import { analyzeHand, canBeat, findPlayableHands, sortCards, groupByValue, groupByRank } from './gameEngine';

// AI难度
export type AIDifficulty = 'easy' | 'normal' | 'hard';

export class AIPlayer {
  private difficulty: AIDifficulty;
  private playerId: string;

  constructor(playerId: string, difficulty: AIDifficulty = 'normal') {
    this.playerId = playerId;
    this.difficulty = difficulty;
  }

  decide(
    myCards: Card[],
    lastPlay: { playerId: string; cards: Card[]; handResult: HandResult | null } | null,
    myTeam: Team | null,
    allPlayers: Player[],
    myId: string,
    mustIncludeHearts5: boolean = false
  ): Card[] {
    const lastHandResult = lastPlay?.handResult || null;
    const isMyTurn = !lastPlay || lastPlay.playerId === myId;

    if (isMyTurn) {
      if (mustIncludeHearts5) {
        return this.playHearts5Opening(myCards);
      }
      return this.playBestOpening(myCards);
    }

    // 队友出的牌，优先不压
    const lastPlayer = allPlayers.find(p => p.id === lastPlay?.playerId);
    if (lastPlayer && myTeam && lastPlayer.team === myTeam) {
      if (Math.random() < 0.8) return [];
    }

    const playable = findPlayableHands(myCards, lastHandResult);
    if (playable.length === 0) return [];

    switch (this.difficulty) {
      case 'easy':
        return this.easyPlay(playable, myCards, lastHandResult, myTeam, allPlayers, myId);
      case 'normal':
        return this.normalPlay(playable, myCards, lastHandResult, myTeam, allPlayers, myId);
      case 'hard':
        return this.hardPlay(playable, myCards, lastHandResult, myTeam, allPlayers, myId);
      default:
        return this.normalPlay(playable, myCards, lastHandResult, myTeam, allPlayers, myId);
    }
  }

  // ===== 首家出牌（必须包含♥5） =====
  private playHearts5Opening(cards: Card[]): Card[] {
    const hearts5 = cards.find(c => c.suit === 'hearts' && c.rank === '5');
    if (!hearts5) return [cards[0]]; // 安全兜底

    const rankGroups = groupByRank(cards);
    const rank5 = rankGroups['5'];

    // 如果有4张5 → 大炸弹（四张5）
    if (rank5 && rank5.length === 4) {
      return rank5;
    }

    // 如果有3张5 → 炸弹（三张5）
    if (rank5 && rank5.length === 3) {
      return rank5;
    }

    // 如果有5的对子（含♥5），出对子
    if (rank5 && rank5.length >= 2) {
      return rank5.slice(0, 2);
    }

    // 只出单张♥5
    return [hearts5];
  }

  // ===== 自由出牌（接风） =====
  private playBestOpening(cards: Card[]): Card[] {
    const sorted = sortCards(cards);
    const rankGroups = groupByRank(sorted);

    // 剩牌很少，尝试一次出完
    if (cards.length <= 4) {
      const result = analyzeHand(cards);
      if (result.type !== 'invalid') return result.cards;
    }

    if (this.difficulty === 'hard') return this.hardOpening(sorted, rankGroups, cards);
    if (this.difficulty === 'normal') return this.normalOpening(sorted, rankGroups, cards);
    return this.easyOpening(sorted, rankGroups, cards);
  }

  private easyOpening(sorted: Card[], rankGroups: Record<string, Card[]>, _cards: Card[]): Card[] {
    // 先出对子，再出单张
    for (const rank of Object.keys(rankGroups).sort()) {
      if (rankGroups[rank].length === 2) return rankGroups[rank];
    }
    return [sorted[0]];
  }

  private normalOpening(sorted: Card[], rankGroups: Record<string, Card[]>, _cards: Card[]): Card[] {
    // 出对子（最小，不拆炸弹）
    for (const rank of Object.keys(rankGroups).sort()) {
      if (rankGroups[rank].length === 2) return rankGroups[rank];
    }

    // 出最小单张（不拆炸弹/对子）
    for (const card of sorted) {
      const count = rankGroups[card.rank].length;
      if (count === 1) return [card];
    }

    // 没有纯单张了，拆最小的组
    for (const rank of Object.keys(rankGroups).sort()) {
      return rankGroups[rank].slice(0, 1);
    }
    return [sorted[0]];
  }

  private hardOpening(sorted: Card[], rankGroups: Record<string, Card[]>, cards: Card[]): Card[] {
    // 1. 尝试一次出完
    if (cards.length <= 4) {
      const result = analyzeHand(cards);
      if (result.type !== 'invalid') return result.cards;
    }

    // 2. 出对子（最小，保留炸弹）
    for (const rank of Object.keys(rankGroups).sort()) {
      if (rankGroups[rank].length === 2) return rankGroups[rank];
    }

    // 3. 最小单张（不拆炸弹/对子）
    for (const card of sorted) {
      const count = rankGroups[card.rank].length;
      if (count === 1) return [card];
    }

    // 4. 拆最小的组出单张
    for (const rank of Object.keys(rankGroups).sort()) {
      return rankGroups[rank].slice(0, 1);
    }
    return [sorted[0]];
  }

  // ===== 跟牌策略 =====

  private easyPlay(playable: HandResult[], _myCards: Card[], _lastHandResult: HandResult | null, _myTeam: Team | null, _allPlayers: Player[], _myId: string): Card[] {
    if (Math.random() < 0.35) return [];
    const sorted = playable.sort((a, b) => a.mainValue - b.mainValue);
    return sorted[0]?.cards || [];
  }

  private normalPlay(playable: HandResult[], myCards: Card[], lastHandResult: HandResult | null, _myTeam: Team | null, allPlayers: Player[], myId: string): Card[] {
    const remaining = myCards.length;

    // 优先不用炸弹/大炸弹/满天飞/王炸，除非剩牌很少
    const nonBombs = playable.filter(h =>
      h.type !== 'bomb' && h.type !== 'big_bomb' && h.type !== 'royal_bomb' && h.type !== 'man_tian_fei'
    );
    const toPlay = nonBombs.length > 0 ? nonBombs : playable;

    if (remaining <= 3) {
      const sorted = toPlay.sort((a, b) => b.mainValue - a.mainValue);
      return sorted[0]?.cards || [];
    }

    const opponents = allPlayers.filter(p => p.id !== myId && p.team !== null);
    const minOppCards = Math.min(...opponents.map(p => p.cards.length));
    if (minOppCards <= 3) {
      const sorted = toPlay.sort((a, b) => b.mainValue - a.mainValue);
      return sorted[0]?.cards || [];
    }

    if (Math.random() < 0.2 && lastHandResult) return [];

    const sorted = toPlay.sort((a, b) => a.mainValue - b.mainValue);
    return sorted[0]?.cards || [];
  }

  private hardPlay(playable: HandResult[], myCards: Card[], lastHandResult: HandResult | null, myTeam: Team | null, allPlayers: Player[], myId: string): Card[] {
    const remaining = myCards.length;

    const opponents = allPlayers.filter(p => p.id !== myId && p.team !== myTeam);
    const minOpponentCards = opponents.length > 0 ? Math.min(...opponents.map(p => p.cards.length)) : 99;

    if (minOpponentCards <= 3) {
      const sorted = playable.sort((a, b) => b.mainValue - a.mainValue);
      return sorted[0]?.cards || [];
    }

    if (remaining <= 4) {
      const result = analyzeHand(myCards);
      if (result.type !== 'invalid') return result.cards;
      const sorted = playable.sort((a, b) => b.mainValue - a.mainValue);
      return sorted[0]?.cards || [];
    }

    // 保留炸弹、大炸弹、满天飞、王炸
    const nonBombs = playable.filter(h =>
      h.type !== 'bomb' && h.type !== 'big_bomb' && h.type !== 'royal_bomb' && h.type !== 'man_tian_fei'
    );

    if (nonBombs.length > 0) {
      if (Math.random() < 0.15 && lastHandResult) return [];
      const sorted = nonBombs.sort((a, b) => a.mainValue - b.mainValue);
      return sorted[0]?.cards || [];
    }

    // 只剩炸弹类牌
    if (Math.random() < 0.5 && lastHandResult) return [];
    const sorted = playable.sort((a, b) => a.mainValue - b.mainValue);
    return sorted[0]?.cards || [];
  }
}
