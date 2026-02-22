/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  RotateCcw, 
  Hand, 
  Layers, 
  Info, 
  ChevronRight,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { Suit, Rank, CardData, GamePhase, GameState } from './types';
import { 
  createDeck, 
  SUIT_SYMBOLS, 
  SUIT_COLORS, 
  SUITS,
  SUIT_NAMES
} from './constants';

// --- Components ---

interface CardProps {
  card: CardData;
  isFaceUp?: boolean;
  onClick?: () => void;
  isPlayable?: boolean;
  className?: string;
  key?: React.Key;
}

const Card = ({ 
  card, 
  isFaceUp = true, 
  onClick, 
  isPlayable = false,
  className = "" 
}: CardProps) => {
  return (
    <motion.div
      layout
      initial={{ scale: 0.8, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      whileHover={isPlayable ? { y: -15, scale: 1.05 } : {}}
      onClick={isPlayable ? onClick : undefined}
      className={`
        relative w-20 h-28 sm:w-24 sm:h-36 rounded-lg border-2 
        ${isFaceUp ? 'bg-white border-slate-200' : 'bg-luosifen-red border-white'}
        ${isPlayable ? 'cursor-pointer ring-4 ring-luosifen-yellow ring-opacity-50' : 'cursor-default'}
        flex flex-col items-center justify-center select-none card-shadow
        ${className}
      `}
    >
      {isFaceUp ? (
        <>
          <div className={`absolute top-1 left-1.5 text-xs sm:text-sm font-bold ${SUIT_COLORS[card.suit]}`}>
            {card.rank}
            <div className="text-[10px] sm:text-xs">{SUIT_SYMBOLS[card.suit]}</div>
          </div>
          <div className={`text-2xl sm:text-4xl ${SUIT_COLORS[card.suit]}`}>
            {SUIT_SYMBOLS[card.suit]}
          </div>
          <div className={`absolute bottom-1 right-1.5 text-xs sm:text-sm font-bold rotate-180 ${SUIT_COLORS[card.suit]}`}>
            {card.rank}
            <div className="text-[10px] sm:text-xs">{SUIT_SYMBOLS[card.suit]}</div>
          </div>
        </>
      ) : (
        <div className="w-full h-full flex items-center justify-center p-2">
          <div className="w-full h-full border-2 border-white/30 rounded flex items-center justify-center">
             <span className="font-display font-bold text-white/40 text-xs rotate-45">LUOSIFEN</span>
          </div>
        </div>
      )}
    </motion.div>
  );
};

const SuitPicker = ({ onSelect }: { onSelect: (suit: Suit) => void }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
    >
      <div className="bg-white p-8 rounded-2xl shadow-2xl text-slate-900 max-w-sm w-full mx-4">
        <h2 className="text-2xl font-display font-bold mb-6 text-center">选择一个新花色</h2>
        <div className="grid grid-cols-2 gap-4">
          {SUITS.map(suit => (
            <button
              key={suit}
              onClick={() => onSelect(suit)}
              className={`
                p-6 rounded-xl border-2 border-slate-100 hover:border-luosifen-orange 
                transition-all flex flex-col items-center gap-2 group
              `}
            >
              <span className={`text-4xl ${SUIT_COLORS[suit]}`}>{SUIT_SYMBOLS[suit]}</span>
              <span className="text-sm font-medium uppercase tracking-wider text-slate-500 group-hover:text-slate-900">
                {SUIT_NAMES[suit]}
              </span>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

const GameOverModal = ({ winner, onRestart }: { winner: 'player' | 'ai' | null, onRestart: () => void }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md"
    >
      <div className="text-center p-8">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Trophy className={`w-24 h-24 mx-auto mb-6 ${winner === 'player' ? 'text-yellow-400' : 'text-slate-400'}`} />
          <h1 className="text-5xl font-display font-bold mb-4">
            {winner === 'player' ? '你赢了！' : 'AI 赢了！'}
          </h1>
          <p className="text-xl text-white/60 mb-8">
            {winner === 'player' ? '策略惊人！这碗螺蛳粉归你了。' : '下次好运，人类。'}
          </p>
          <button
            onClick={onRestart}
            className="bg-white text-luosifen-dark px-8 py-3 rounded-full font-bold text-lg hover:bg-luosifen-orange hover:text-white transition-colors flex items-center gap-2 mx-auto"
          >
            <RotateCcw className="w-5 h-5" /> 再玩一次
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
};

const PreviewScreen = ({ onStart }: { onStart: () => void }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-luosifen-dark/95 backdrop-blur-lg overflow-y-auto py-10"
    >
      <div className="max-w-2xl w-full px-6 text-center my-auto">
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-8 sm:mb-12"
        >
          <div className="inline-block bg-luosifen-red p-3 sm:p-4 rounded-3xl shadow-2xl mb-4 sm:mb-6 rotate-[-5deg]">
            <Layers className="text-white w-12 h-12 sm:w-16 sm:h-16" />
          </div>
          <h1 className="text-5xl sm:text-8xl font-display font-bold tracking-tighter mb-4">
            螺蛳粉<br/>
            <span className="text-luosifen-orange">疯狂8点</span>
          </h1>
          <div className="h-1 w-20 sm:w-24 bg-luosifen-yellow mx-auto rounded-full" />
        </motion.div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white/5 border border-white/10 p-6 sm:p-8 rounded-3xl backdrop-blur-md mb-8 sm:mb-12"
        >
          <h3 className="text-lg sm:text-xl font-bold mb-4 flex items-center justify-center gap-2">
            <Info className="w-5 h-5 text-luosifen-orange" /> 游戏规则
          </h3>
          <ul className="text-left space-y-2 sm:space-y-3 text-white/70 text-sm sm:text-base max-w-md mx-auto">
            <li className="flex items-start gap-3">
              <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-luosifen-orange shrink-0" />
              <span>每人初始 8 张牌，最先出完者获胜。</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-luosifen-orange shrink-0" />
              <span>出的牌必须与弃牌堆顶部的牌<b>花色</b>或<b>点数</b>相同。</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-luosifen-orange shrink-0" />
              <span><b>数字 8 是万能牌</b>，可在任何时候打出并指定新花色。</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-luosifen-orange shrink-0" />
              <span>无牌可出时必须从摸牌堆摸一张牌。</span>
            </li>
          </ul>
        </motion.div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onStart}
          className="bg-white text-luosifen-dark px-10 sm:px-12 py-3 sm:py-4 rounded-full font-bold text-xl sm:text-2xl hover:bg-luosifen-orange hover:text-white transition-all shadow-xl flex items-center gap-3 mx-auto group relative z-10"
        >
          开始游戏 <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 group-hover:translate-x-1 transition-transform" />
        </motion.button>
      </div>

      {/* Decorative Cards */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10 opacity-20">
        <div className="absolute top-1/4 -left-12 rotate-[-15deg]">
          <div className="w-32 h-48 bg-white rounded-xl border-4 border-slate-200" />
        </div>
        <div className="absolute bottom-1/4 -right-12 rotate-[20deg]">
          <div className="w-32 h-48 bg-luosifen-red rounded-xl border-4 border-white" />
        </div>
      </div>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [state, setState] = useState<GameState>({
    playerHand: [],
    aiHand: [],
    drawPile: [],
    discardPile: [],
    currentSuit: Suit.HEARTS,
    currentRank: null,
    isPlayerTurn: true,
    phase: 'PREVIEW',
    winner: null,
    lastAction: '欢迎来到螺蛳粉疯狂8点！'
  });

  const initGame = useCallback(() => {
    const deck = createDeck();
    const pHand = deck.splice(0, 8);
    const aHand = deck.splice(0, 8);
    
    // Find a non-8 card for the start
    let firstCardIndex = 0;
    while (deck[firstCardIndex].rank === Rank.EIGHT) {
      firstCardIndex++;
    }
    const firstCard = deck.splice(firstCardIndex, 1)[0];

    setState({
      playerHand: pHand,
      aiHand: aHand,
      drawPile: deck,
      discardPile: [firstCard],
      currentSuit: firstCard.suit,
      currentRank: firstCard.rank,
      isPlayerTurn: true,
      phase: 'PLAYING',
      winner: null,
      lastAction: '游戏开始！轮到你了。'
    });
  }, []);

  useEffect(() => {
    if (state.phase === 'START') {
      initGame();
    }
  }, [state.phase, initGame]);

  const isCardPlayable = useCallback((card: CardData) => {
    if (card.rank === Rank.EIGHT) return true;
    return card.suit === state.currentSuit || card.rank === state.currentRank;
  }, [state.currentSuit, state.currentRank]);

  const playCard = (card: CardData, isPlayer: boolean) => {
    const newHand = (isPlayer ? state.playerHand : state.aiHand).filter(c => c.id !== card.id);
    const newDiscard = [card, ...state.discardPile];
    
    if (card.rank === Rank.EIGHT) {
      if (isPlayer) {
        setState(prev => ({
          ...prev,
          playerHand: newHand,
          discardPile: newDiscard,
          phase: 'SUIT_PICKING',
          lastAction: '你打出了一个8！请选择花色。'
        }));
      } else {
        // AI logic for picking suit (picks most frequent suit in hand)
        const suitCounts: Record<Suit, number> = {
          [Suit.HEARTS]: 0, [Suit.DIAMONDS]: 0, [Suit.CLUBS]: 0, [Suit.SPADES]: 0
        };
        newHand.forEach(c => suitCounts[c.suit]++);
        const bestSuit = (Object.keys(suitCounts) as Suit[]).reduce((a, b) => suitCounts[a] > suitCounts[b] ? a : b);
        
        setState(prev => ({
          ...prev,
          aiHand: newHand,
          discardPile: newDiscard,
          currentSuit: bestSuit,
          currentRank: null,
          isPlayerTurn: true,
          lastAction: `AI 打出了一个8并选择了 ${SUIT_NAMES[bestSuit]}！`
        }));
      }
    } else {
      const nextTurn = !isPlayer;
      setState(prev => ({
        ...prev,
        [isPlayer ? 'playerHand' : 'aiHand']: newHand,
        discardPile: newDiscard,
        currentSuit: card.suit,
        currentRank: card.rank,
        isPlayerTurn: nextTurn,
        lastAction: `${isPlayer ? '你' : 'AI'} 打出了 ${SUIT_NAMES[card.suit]}${card.rank}。`
      }));
    }
  };

  const drawCard = (isPlayer: boolean) => {
    if (state.drawPile.length === 0) {
      setState(prev => ({
        ...prev,
        isPlayerTurn: !isPlayer,
        lastAction: `摸牌堆已空！跳过 ${isPlayer ? '你' : 'AI'} 的回合。`
      }));
      return;
    }

    const newDrawPile = [...state.drawPile];
    const card = newDrawPile.pop()!;
    const newHand = [...(isPlayer ? state.playerHand : state.aiHand), card];

    setState(prev => ({
      ...prev,
      [isPlayer ? 'playerHand' : 'aiHand']: newHand,
      drawPile: newDrawPile,
      isPlayerTurn: !isPlayer,
      lastAction: `${isPlayer ? '你' : 'AI'} 摸了一张牌。`
    }));
  };

  // AI Turn Logic
  useEffect(() => {
    if (!state.isPlayerTurn && state.phase === 'PLAYING' && !state.winner) {
      const timer = setTimeout(() => {
        const playableCards = state.aiHand.filter(isCardPlayable);
        if (playableCards.length > 0) {
          // AI plays first playable card (could be smarter, but this works)
          // Prioritize non-8s
          const nonEight = playableCards.find(c => c.rank !== Rank.EIGHT);
          playCard(nonEight || playableCards[0], false);
        } else {
          drawCard(false);
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [state.isPlayerTurn, state.phase, state.aiHand, isCardPlayable]);

  // Win Condition
  useEffect(() => {
    if (state.phase === 'PLAYING') {
      if (state.playerHand.length === 0) {
        setState(prev => ({ ...prev, phase: 'GAME_OVER', winner: 'player' }));
      } else if (state.aiHand.length === 0) {
        setState(prev => ({ ...prev, phase: 'GAME_OVER', winner: 'ai' }));
      }
    }
  }, [state.playerHand.length, state.aiHand.length, state.phase]);

  const handleSuitSelect = (suit: Suit) => {
    setState(prev => ({
      ...prev,
      currentSuit: suit,
      currentRank: null,
      phase: 'PLAYING',
      isPlayerTurn: false,
      lastAction: `你选择了 ${SUIT_NAMES[suit]}。轮到 AI 了。`
    }));
  };

  return (
    <div className="h-screen w-full flex flex-col items-center justify-between p-4 sm:p-8 relative overflow-hidden">
      {/* Header / Stats */}
      <div className="w-full max-w-5xl flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <div className="bg-luosifen-red p-2 rounded-lg shadow-lg">
            <Layers className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-bold tracking-tight">
            螺蛳粉 <span className="text-luosifen-orange">疯狂8点</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest opacity-60">实时对局</span>
          </div>
          <div className="h-4 w-[1px] bg-white/20" />
          <div className="text-sm font-bold">
            {state.playerHand.length} <span className="text-[10px] opacity-50">VS</span> {state.aiHand.length}
          </div>
        </div>
      </div>

      {/* AI Hand */}
      <div className="relative w-full flex justify-center py-4">
        <div className="flex -space-x-12 sm:-space-x-16">
          {state.aiHand.map((card, i) => (
            <Card key={card.id} card={card} isFaceUp={false} className="rotate-[-5deg]" />
          ))}
        </div>
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-slate-800/80 text-[10px] px-3 py-1 rounded-full border border-white/10 flex items-center gap-1">
          <RotateCcw className="w-3 h-3 text-luosifen-orange" /> AI 对手
        </div>
      </div>

      {/* Center Table */}
      <div className="flex-1 w-full flex flex-col items-center justify-center gap-8 relative">
        <div className="flex items-center gap-8 sm:gap-16">
          {/* Draw Pile */}
          <div className="relative group">
            <div 
              onClick={() => state.isPlayerTurn && state.phase === 'PLAYING' && drawCard(true)}
              className={`
                w-20 h-28 sm:w-24 sm:h-36 rounded-lg border-2 border-white/20 bg-white/5 
                flex items-center justify-center cursor-pointer hover:bg-white/10 transition-all
                ${state.isPlayerTurn ? 'ring-2 ring-luosifen-orange ring-offset-4 ring-offset-luosifen-dark' : 'opacity-50'}
              `}
            >
              {state.drawPile.length > 0 ? (
                <div className="relative w-full h-full">
                  {/* Visual stack effect */}
                  <div className="absolute inset-0 bg-luosifen-red rounded-lg border-2 border-white translate-x-1 translate-y-1" />
                  <div className="absolute inset-0 bg-luosifen-red rounded-lg border-2 border-white" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold opacity-20">{state.drawPile.length}</span>
                  </div>
                </div>
              ) : (
                <span className="text-xs opacity-40 uppercase font-bold">已空</span>
              )}
            </div>
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold opacity-40 uppercase tracking-widest">摸牌</div>
          </div>

          {/* Discard Pile */}
          <div className="relative">
            <AnimatePresence mode="popLayout">
              {state.discardPile[0] && (
                <Card 
                  key={state.discardPile[0].id} 
                  card={state.discardPile[0]} 
                  className="shadow-2xl"
                />
              )}
            </AnimatePresence>
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold opacity-40 uppercase tracking-widest">弃牌</div>
            
            {/* Current Suit Indicator */}
            <div className="absolute -right-12 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
              <span className="text-[8px] font-bold opacity-40 uppercase">花色</span>
              <div className={`text-2xl ${SUIT_COLORS[state.currentSuit]} bg-white/10 p-2 rounded-full backdrop-blur-sm border border-white/10`}>
                {SUIT_SYMBOLS[state.currentSuit]}
              </div>
            </div>
          </div>
        </div>

        {/* Action Log */}
        <div className="mt-8 bg-black/20 backdrop-blur-sm px-6 py-2 rounded-full border border-white/5 flex items-center gap-3">
          <Info className="w-4 h-4 text-luosifen-orange" />
          <p className="text-sm font-medium text-white/80">{state.lastAction}</p>
        </div>
      </div>

      {/* Player Hand */}
      <div className="w-full flex flex-col items-center gap-4 py-4">
        <div className="flex flex-wrap justify-center gap-2 sm:gap-4 max-w-4xl">
          {state.playerHand.map((card) => (
            <Card 
              key={card.id} 
              card={card} 
              isPlayable={state.isPlayerTurn && state.phase === 'PLAYING' && isCardPlayable(card)}
              onClick={() => playCard(card, true)}
            />
          ))}
        </div>
        <div className="bg-luosifen-orange text-luosifen-dark text-[10px] font-bold px-4 py-1 rounded-full flex items-center gap-2">
          <Hand className="w-3 h-3" /> 你的手牌
        </div>
      </div>

      {/* Modals */}
      {state.phase === 'PREVIEW' && <PreviewScreen onStart={() => setState(s => ({ ...s, phase: 'START' }))} />}
      {state.phase === 'SUIT_PICKING' && <SuitPicker onSelect={handleSuitSelect} />}
      {state.phase === 'GAME_OVER' && <GameOverModal winner={state.winner} onRestart={() => setState(s => ({ ...s, phase: 'START' }))} />}

      {/* Background Accents */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-10 overflow-hidden">
        <div className="absolute -top-20 -left-20 w-96 h-96 bg-luosifen-red rounded-full blur-[120px]" />
        <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-luosifen-orange rounded-full blur-[120px]" />
      </div>
    </div>
  );
}
