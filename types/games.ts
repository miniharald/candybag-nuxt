export type WordGroup = {
  id: number;
  name: string;
};

export type Word = {
  word: string;
  ref: string;
  group: WordGroup;
  level: number;
  help?: string;
  hasImage: boolean;
};

export type Game = {
  id: number;
  identifier: string;
  name: string;
  description: string;
  icon: string;
  route: string;
  categoryId: number;
  category: {
    id: number;
    name: string;
    displayName: string;
  };
  isActive: boolean;
  sortOrder: number;
};

export type GamePoint = {
  id: number;
  userId: string;
  gameId: number;
  level: number;
  value: number;
  lastPlayed: Date;
  game?: Game;
};

export type GameCategory = {
  id: number;
  name: string;
  displayName: string;
  icon: string;
  isActive: boolean;
  games?: Game[];
};
