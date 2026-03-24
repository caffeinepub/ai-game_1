import { Button } from '@/components/ui/button';
import { Trophy, Skull, Play, RotateCcw } from 'lucide-react';

interface GameOverlayProps {
  gameState: 'idle' | 'playing' | 'paused' | 'gameOver';
  isGameOver: boolean;
  isWin: boolean;
  score: number;
  level: number;
  onStart: () => void;
  onRestart: () => void;
}

export default function GameOverlay({
  gameState,
  isGameOver,
  isWin,
  score,
  level,
  onStart,
  onRestart
}: GameOverlayProps) {
  if (gameState === 'playing' && !isGameOver && !isWin) {
    return null;
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-md z-30">
      <div className="max-w-2xl w-full mx-4 p-8 bg-card border-2 border-game-primary/30 rounded-2xl shadow-2xl text-center space-y-6">
        {gameState === 'idle' && (
          <>
            <div className="mb-6">
              <img
                src="/assets/generated/game-logo.dim_400x200.png"
                alt="Space Defender"
                className="mx-auto mb-4 max-w-sm w-full"
              />
            </div>
            <h1 className="text-5xl font-bold text-game-primary mb-4">
              Space Defender
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Defend your sector from the AI invasion! Use arrow keys or WASD to move, Space or Enter to shoot.
            </p>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="p-4 bg-accent/20 rounded-lg">
                  <div className="text-game-secondary font-bold mb-1">Basic Enemy</div>
                  <div className="text-muted-foreground">10 points</div>
                </div>
                <div className="p-4 bg-accent/20 rounded-lg">
                  <div className="text-game-accent font-bold mb-1">Fast Enemy</div>
                  <div className="text-muted-foreground">20 points</div>
                </div>
                <div className="p-4 bg-accent/20 rounded-lg">
                  <div className="text-destructive font-bold mb-1">Tank Enemy</div>
                  <div className="text-muted-foreground">30 points</div>
                </div>
              </div>
              <p className="text-lg text-game-primary font-semibold">
                Destroy 30 enemies to win!
              </p>
            </div>
            <Button
              onClick={onStart}
              size="lg"
              className="text-xl px-12 py-6 bg-game-primary hover:bg-game-secondary text-white font-bold shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <Play className="mr-2 h-6 w-6" />
              Start Game
            </Button>
          </>
        )}

        {isWin && (
          <>
            <Trophy className="w-24 h-24 mx-auto text-game-primary animate-bounce" />
            <h2 className="text-5xl font-bold text-game-primary">Victory!</h2>
            <p className="text-2xl text-muted-foreground">
              You've defended your sector!
            </p>
            <div className="text-3xl font-bold text-game-secondary">
              Final Score: {score}
            </div>
            <Button
              onClick={onRestart}
              size="lg"
              className="text-xl px-12 py-6 bg-game-primary hover:bg-game-secondary text-white font-bold"
            >
              <RotateCcw className="mr-2 h-6 w-6" />
              Play Again
            </Button>
          </>
        )}

        {isGameOver && !isWin && (
          <>
            <Skull className="w-24 h-24 mx-auto text-destructive" />
            <h2 className="text-5xl font-bold text-destructive">Game Over</h2>
            <p className="text-2xl text-muted-foreground">
              Your ship was destroyed!
            </p>
            <div className="text-3xl font-bold text-game-secondary">
              Final Score: {score}
            </div>
            <Button
              onClick={onRestart}
              size="lg"
              className="text-xl px-12 py-6 bg-game-primary hover:bg-game-secondary text-white font-bold"
            >
              <RotateCcw className="mr-2 h-6 w-6" />
              Try Again
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
