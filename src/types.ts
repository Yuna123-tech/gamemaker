export type StudentLevel = '초등' | '중등' | '고등';

export type GameType = 'quiz' | 'memory' | 'word-scramble' | 'board-game' | 'mini-game';

export interface GameData {
  title: string;
  description: string;
  gameType: GameType;
  content: any; // Specific to game type
}

export interface BoardGameContent {
  cells: {
    type: 'normal' | 'challenge' | 'bonus' | 'trap';
    label: string;
    task?: string;
  }[];
}

export interface MiniGameContent {
  type: 'avoid-obstacles' | 'collect-items';
  items: {
    name: string;
    points: number;
  }[];
  obstacles: string[];
}

export interface QuizContent {
  questions: {
    question: string;
    options: string[];
    answer: string;
    explanation: string;
  }[];
}

export interface MemoryContent {
  pairs: {
    term: string;
    definition: string;
  }[];
}

export interface WordScrambleContent {
  words: {
    word: string;
    hint: string;
  }[];
}
