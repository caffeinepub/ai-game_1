import { useState, useCallback } from 'react';

type GameState = 'idle' | 'playing' | 'paused' | 'gameOver';

export function useGameState() {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isWin, setIsWin] = useState(false);

  const startGame = useCallback(() => {
    setGameState('playing');
    setScore(0);
    setLevel(1);
    setIsGameOver(false);
    setIsWin(false);
  }, []);

  const resetGame = useCallback(() => {
    setGameState('idle');
    setScore(0);
    setLevel(1);
    setIsGameOver(false);
    setIsWin(false);
  }, []);

  const updateScore = useCallback((points: number) => {
    setScore(prev => {
      const newScore = prev + points;
      // Level up every 200 points
      const newLevel = Math.floor(newScore / 200) + 1;
      setLevel(newLevel);
      return newScore;
    });
  }, []);

  const setGameOver = useCallback((value: boolean) => {
    setIsGameOver(value);
    if (value) {
      setGameState('gameOver');
    }
  }, []);

  const setWin = useCallback((value: boolean) => {
    setIsWin(value);
    if (value) {
      setGameState('gameOver');
    }
  }, []);

  return {
    gameState,
    score,
    level,
    isGameOver,
    isWin,
    startGame,
    resetGame,
    updateScore,
    setGameOver,
    setWin
  };
}
