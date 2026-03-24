import { useState } from 'react';
import GameLayout from '../components/GameLayout';
import GameCanvas from '../components/GameCanvas';
import GameOverlay from '../components/GameOverlay';
import ScoreDisplay from '../components/ScoreDisplay';
import { useGameState } from '../hooks/useGameState';

export default function GamePage() {
  const {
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
  } = useGameState();

  const [isPaused, setIsPaused] = useState(false);

  const handlePause = () => {
    if (gameState === 'playing') {
      setIsPaused(!isPaused);
    }
  };

  return (
    <GameLayout>
      <div className="relative w-full h-full flex flex-col">
        {/* Header with Score */}
        <div className="absolute top-0 left-0 right-0 z-20 p-6 flex justify-between items-center">
          <ScoreDisplay score={score} level={level} />
          {gameState === 'playing' && (
            <button
              onClick={handlePause}
              className="px-6 py-2 bg-accent/80 hover:bg-accent text-accent-foreground rounded-lg font-semibold transition-all duration-200 backdrop-blur-sm"
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
          )}
        </div>

        {/* Game Canvas */}
        <div className="flex-1 relative">
          <GameCanvas
            gameState={gameState}
            isPaused={isPaused}
            onScoreUpdate={updateScore}
            onGameOver={() => setGameOver(true)}
            onWin={() => setWin(true)}
          />
        </div>

        {/* Game Overlay */}
        <GameOverlay
          gameState={gameState}
          isGameOver={isGameOver}
          isWin={isWin}
          score={score}
          level={level}
          onStart={startGame}
          onRestart={resetGame}
        />
      </div>
    </GameLayout>
  );
}
