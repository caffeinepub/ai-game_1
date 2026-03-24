import { Trophy, Target } from 'lucide-react';

interface ScoreDisplayProps {
  score: number;
  level: number;
}

export default function ScoreDisplay({ score, level }: ScoreDisplayProps) {
  return (
    <div className="flex gap-6 items-center">
      <div className="bg-card/80 backdrop-blur-sm px-6 py-3 rounded-lg border border-game-primary/30 shadow-lg">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-game-primary" />
          <div>
            <div className="text-xs text-muted-foreground">Score</div>
            <div className="text-2xl font-bold text-game-primary">{score}</div>
          </div>
        </div>
      </div>
      <div className="bg-card/80 backdrop-blur-sm px-6 py-3 rounded-lg border border-game-secondary/30 shadow-lg">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-game-secondary" />
          <div>
            <div className="text-xs text-muted-foreground">Level</div>
            <div className="text-2xl font-bold text-game-secondary">{level}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
