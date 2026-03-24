import { Heart } from 'lucide-react';

interface PlayerFeedbackProps {
  health: number;
}

export default function PlayerFeedback({ health }: PlayerFeedbackProps) {
  const healthPercentage = Math.max(0, health);
  const healthColor = health > 50 ? 'text-game-success' : health > 25 ? 'text-game-accent' : 'text-destructive';

  return (
    <div className="absolute bottom-6 left-6 bg-card/80 backdrop-blur-sm px-6 py-3 rounded-lg border border-border/50 shadow-lg">
      <div className="flex items-center gap-3">
        <Heart className={`w-6 h-6 ${healthColor}`} fill="currentColor" />
        <div className="flex-1">
          <div className="text-xs text-muted-foreground mb-1">Health</div>
          <div className="w-48 h-3 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                health > 50 ? 'bg-game-success' : health > 25 ? 'bg-game-accent' : 'bg-destructive'
              }`}
              style={{ width: `${healthPercentage}%` }}
            />
          </div>
        </div>
        <div className={`text-xl font-bold ${healthColor}`}>{health}%</div>
      </div>
    </div>
  );
}
