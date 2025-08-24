export type GameCategory = {
  id: number;
  name: string;
  displayName: string;
  icon: string;
  isActive: boolean;
};

export type UserGameSetting = {
  id: number;
  userId: string;
  level: number;
  category: GameCategory;
};

export type PointsByLevel = {
  level1: number;
  level2: number;
  level3: number;
};

export type UserPoints = {
  [categoryName: string]: PointsByLevel;
};

export type UserGamePoint = {
  id: number;
  userId: string;
  gameId: number;
  level: number;
  value: number;
  lastPlayed: Date;
  game: {
    id: number;
    identifier: string;
    name: string;
    icon: string;
    categoryId: number;
  };
};

export type User = {
  id: string;
  username: string;
  email: string;
  avatar: number;
  points: UserPoints;
  gamePoints?: UserGamePoint[];
  gameSettings: UserGameSetting[];
  totalPoints?: number;
};
