export type DbPoint = {
  id: number;
  userId: string;
  type: 'spelling' | 'math';
  level: number;
  value: number;
};

export type DbUser = {
  id: string;
  email: string;
  username: string;
  avatar: number;
  createdAt: string;
  updatedAt: string;
  points: DbPoint[];
  gameSettings: any[];
};
