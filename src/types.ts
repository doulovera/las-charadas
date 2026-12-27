export type RegionCode = 'PE' | 'MX' | 'AR' | 'CO' | 'CL' | 'VE' | 'ES' | 'GENERAL';

export type Preferences = {
  hasCompletedOnboarding: boolean;
  /** Tried the tilts (or skipped them) before the first round ever. */
  hasPracticed: boolean;
  region: RegionCode;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
};

export type Concept = {
  id: string;
  defaultTerm: string;
  terms?: Partial<Record<RegionCode, string>>;
  regions?: RegionCode[];
};

export type DeckDefinition = {
  id: string;
  title: string;
  description: string;
  color: string;
  back: string;
  onColor: string;
  /** The group acts the words out and nobody may speak. */
  silent?: boolean;
  concepts: Concept[];
};

export type ResolvedCard = {
  id: string;
  term: string;
};

export type ResolvedDeck = Omit<DeckDefinition, 'concepts'> & {
  cards: ResolvedCard[];
};

export type AnswerStatus = 'correct' | 'passed';

export type RoundAnswer = ResolvedCard & {
  status: AnswerStatus;
};

export type RoundResult = {
  id: string;
  deck: ResolvedDeck;
  duration: number;
  /** Empty when nobody's name was on the round. */
  playerName: string;
  playedAt: string;
  answers: RoundAnswer[];
};

/** When each card was last shown, by card id. Shared by all decks. */
export type SeenCards = Record<string, number>;

export type GameRound = {
  id: string;
  playerName: string;
  points: number;
};

/** A round played without a name, waiting for someone to claim its points. */
export type UnclaimedRound = {
  id: string;
  deckId: string;
  points: number;
};

export type Game = {
  id: string;
  startedAt: string;
  /** Last finished round or added player. A game left alone for hours closes by itself. */
  lastActivityAt: string;
  players: string[];
  rounds: GameRound[];
  unclaimed: UnclaimedRound[];
  /** Turn given by hand, until that round ends. */
  chosenPlayer?: string;
};

export type GamesState = {
  current: Game;
  /** Newest first. */
  past: Game[];
};
