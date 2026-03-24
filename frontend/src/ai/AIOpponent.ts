interface Enemy {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  active: boolean;
  type: 'basic' | 'fast' | 'tank';
}

interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
}

export default class AIOpponent {
  private canvasWidth: number;
  private canvasHeight: number;
  private difficulty: number;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.difficulty = 1;
  }

  spawnEnemy(): Enemy {
    const types: Array<'basic' | 'fast' | 'tank'> = ['basic', 'fast', 'tank'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    let width = 30;
    let height = 30;
    let speed = 2;

    switch (type) {
      case 'fast':
        width = 25;
        height = 25;
        speed = 4;
        break;
      case 'tank':
        width = 40;
        height = 40;
        speed = 1;
        break;
    }

    return {
      x: Math.random() * (this.canvasWidth - width),
      y: -height,
      width,
      height,
      speed: speed * this.difficulty,
      active: true,
      type
    };
  }

  updateEnemy(enemy: Enemy, player: Player): void {
    // Basic AI: Move down and slightly toward player
    enemy.y += enemy.speed;

    // Add some horizontal movement toward player
    const dx = player.x - enemy.x;
    const moveX = Math.sign(dx) * Math.min(Math.abs(dx), enemy.speed * 0.3);
    enemy.x += moveX;

    // Keep enemy in bounds
    enemy.x = Math.max(0, Math.min(this.canvasWidth - enemy.width, enemy.x));
  }

  increaseDifficulty(): void {
    this.difficulty = Math.min(this.difficulty + 0.1, 3);
  }

  resetDifficulty(): void {
    this.difficulty = 1;
  }
}
