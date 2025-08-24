export enum GameId {
  // Spelling Games
  SPELL = '1',
  HANGMAN = '2',
  
  // Math Games
  HUNT = '3',
  JOURNEY = '4',
  CROCODILE = '5',

  // Reading Games
  CATEGORIZE = '6'
}

export function getGameName(gameId: string): string {
  switch (gameId) {
    case GameId.SPELL:
      return 'Bokstavera';
    case GameId.HANGMAN:
      return 'Hänga gubbe';
    case GameId.HUNT:
      return 'Taljakt';
    case GameId.JOURNEY:
      return 'Matteresan';
    case GameId.CROCODILE:
      return 'Krokodilen';
    case GameId.CATEGORIZE:
      return 'Kategorisera';
    default:
      return `Game ${gameId}`;
  }
}

export function getGameCategory(gameId: string): string {
  switch (gameId) {
    case GameId.CATEGORIZE:
      return 'reading';
    case GameId.HANGMAN:
    case GameId.SPELL:
      return 'spelling';
    case GameId.HUNT:
    case GameId.JOURNEY:
    case GameId.CROCODILE:
      return 'math';
    default:
      return 'unknown';
  }
}
