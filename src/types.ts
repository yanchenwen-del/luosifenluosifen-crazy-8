export enum Suit {
  HEARTS = 'hearts',
  DIAMONDS = 'diamonds',
  CLUBS = 'clubs',
  SPADES = 'spades',
}

export enum Rank {
  ACE = 'A',
  TWO = '2',
  THREE = '3',
  FOUR = '4',
  FIVE = '5',
  SIX = '6',
  SEVEN = '7',
  EIGHT = '8',
  NINE = '9',
  TEN = '10',
  JACK = 'J',
  QUEEN = 'Q',
  KING = 'K',
}

export interface CardData {
  id: string;
  suit: Suit;
  rank: Rank;
}

export type GamePhase = 'PREVIEW' | 'START' | 'PLAYING' | 'SUIT_PICKING' | 'GAME_OVER';

export interface GameState {
  playerHand: CardData[];
  aiHand: CardData[];
  drawPile: CardData[];
  discardPile: CardData[];
  currentSuit: Suit;
  currentRank: Rank | null;
  isPlayerTurn: boolean;
  phase: GamePhase;
  winner: 'player' | 'ai' | null;
  lastAction: string;
}
