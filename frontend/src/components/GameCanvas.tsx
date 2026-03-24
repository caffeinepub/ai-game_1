import { useEffect, useRef, useCallback } from 'react';
import { useGameAnimation } from '../hooks/useGameAnimation';
import AIOpponent from '../ai/AIOpponent';
import PlayerFeedback from './PlayerFeedback';

interface GameCanvasProps {
  gameState: 'idle' | 'playing' | 'paused' | 'gameOver';
  isPaused: boolean;
  onScoreUpdate: (points: number) => void;
  onGameOver: () => void;
  onWin: () => void;
}

interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  active: boolean;
}

interface Player extends GameObject {
  health: number;
}

interface Enemy extends GameObject {
  type: 'basic' | 'fast' | 'tank';
}

interface Bullet extends GameObject {
  isPlayerBullet: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export default function GameCanvas({
  gameState,
  isPaused,
  onScoreUpdate,
  onGameOver,
  onWin
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { addAnimation, clearAnimations } = useGameAnimation();
  
  const playerRef = useRef<Player>({
    x: 0,
    y: 0,
    width: 40,
    height: 40,
    speed: 5,
    active: true,
    health: 100
  });

  const enemiesRef = useRef<Enemy[]>([]);
  const bulletsRef = useRef<Bullet[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const keysRef = useRef<Set<string>>(new Set());
  const lastShotRef = useRef(0);
  const aiOpponentRef = useRef<AIOpponent | null>(null);
  const scoreRef = useRef(0);
  const enemiesDestroyedRef = useRef(0);
  const animationFrameRef = useRef<number | undefined>(undefined);

  const SHOOT_COOLDOWN = 250;
  const ENEMIES_TO_WIN = 30;

  const initGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    playerRef.current = {
      x: canvas.width / 2 - 20,
      y: canvas.height - 80,
      width: 40,
      height: 40,
      speed: 5,
      active: true,
      health: 100
    };

    enemiesRef.current = [];
    bulletsRef.current = [];
    particlesRef.current = [];
    scoreRef.current = 0;
    enemiesDestroyedRef.current = 0;
    
    aiOpponentRef.current = new AIOpponent(canvas.width, canvas.height);
  }, []);

  const createExplosion = useCallback((x: number, y: number, color: string) => {
    for (let i = 0; i < 15; i++) {
      const angle = (Math.PI * 2 * i) / 15;
      const speed = 2 + Math.random() * 3;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color
      });
    }
  }, []);

  const spawnEnemy = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !aiOpponentRef.current) return;

    const enemy = aiOpponentRef.current.spawnEnemy();
    if (enemy) {
      enemiesRef.current.push(enemy);
    }
  }, []);

  const checkCollision = useCallback((obj1: GameObject, obj2: GameObject) => {
    return (
      obj1.x < obj2.x + obj2.width &&
      obj1.x + obj1.width > obj2.x &&
      obj1.y < obj2.y + obj2.height &&
      obj1.y + obj1.height > obj2.y
    );
  }, []);

  const updateGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || gameState !== 'playing' || isPaused) return;

    const player = playerRef.current;

    // Move player
    if (keysRef.current.has('ArrowLeft') || keysRef.current.has('a')) {
      player.x = Math.max(0, player.x - player.speed);
    }
    if (keysRef.current.has('ArrowRight') || keysRef.current.has('d')) {
      player.x = Math.min(canvas.width - player.width, player.x + player.speed);
    }
    if (keysRef.current.has('ArrowUp') || keysRef.current.has('w')) {
      player.y = Math.max(0, player.y - player.speed);
    }
    if (keysRef.current.has('ArrowDown') || keysRef.current.has('s')) {
      player.y = Math.min(canvas.height - player.height, player.y + player.speed);
    }

    // Shoot
    if (keysRef.current.has(' ') || keysRef.current.has('Enter')) {
      const now = Date.now();
      if (now - lastShotRef.current > SHOOT_COOLDOWN) {
        bulletsRef.current.push({
          x: player.x + player.width / 2 - 2,
          y: player.y,
          width: 4,
          height: 12,
          speed: 8,
          active: true,
          isPlayerBullet: true
        });
        lastShotRef.current = now;
      }
    }

    // Update bullets
    bulletsRef.current = bulletsRef.current.filter(bullet => {
      if (bullet.isPlayerBullet) {
        bullet.y -= bullet.speed;
        return bullet.y > -bullet.height;
      } else {
        bullet.y += bullet.speed;
        return bullet.y < canvas.height;
      }
    });

    // Update enemies
    enemiesRef.current.forEach(enemy => {
      if (aiOpponentRef.current) {
        aiOpponentRef.current.updateEnemy(enemy, player);
      }

      // Enemy shooting
      if (Math.random() < 0.01) {
        bulletsRef.current.push({
          x: enemy.x + enemy.width / 2 - 2,
          y: enemy.y + enemy.height,
          width: 4,
          height: 12,
          speed: 4,
          active: true,
          isPlayerBullet: false
        });
      }
    });

    // Check collisions
    bulletsRef.current.forEach(bullet => {
      if (bullet.isPlayerBullet) {
        enemiesRef.current.forEach(enemy => {
          if (bullet.active && enemy.active && checkCollision(bullet, enemy)) {
            bullet.active = false;
            enemy.active = false;
            const points = enemy.type === 'tank' ? 30 : enemy.type === 'fast' ? 20 : 10;
            scoreRef.current += points;
            enemiesDestroyedRef.current += 1;
            onScoreUpdate(points);
            createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#ff6b35');
            
            if (enemiesDestroyedRef.current >= ENEMIES_TO_WIN) {
              onWin();
            }
          }
        });
      } else {
        if (bullet.active && player.active && checkCollision(bullet, player)) {
          bullet.active = false;
          player.health -= 10;
          createExplosion(player.x + player.width / 2, player.y + player.height / 2, '#f7931e');
          
          if (player.health <= 0) {
            player.active = false;
            onGameOver();
          }
        }
      }
    });

    // Check player-enemy collision
    enemiesRef.current.forEach(enemy => {
      if (enemy.active && player.active && checkCollision(enemy, player)) {
        enemy.active = false;
        player.health -= 20;
        createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#ff6b35');
        
        if (player.health <= 0) {
          player.active = false;
          onGameOver();
        }
      }
    });

    // Remove inactive objects
    enemiesRef.current = enemiesRef.current.filter(e => e.active && e.y < canvas.height + 50);
    bulletsRef.current = bulletsRef.current.filter(b => b.active);

    // Update particles
    particlesRef.current = particlesRef.current.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02;
      return p.life > 0;
    });

    // Spawn enemies
    if (Math.random() < 0.02 && enemiesRef.current.length < 10) {
      spawnEnemy();
    }
  }, [gameState, isPaused, onScoreUpdate, onGameOver, onWin, checkCollision, createExplosion, spawnEnemy]);

  const drawGame = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    // Clear canvas
    ctx.fillStyle = 'oklch(0.145 0 0)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw stars background
    ctx.fillStyle = 'oklch(0.7 0 0 / 0.3)';
    for (let i = 0; i < 100; i++) {
      const x = (i * 137.5) % canvas.width;
      const y = (i * 73.3) % canvas.height;
      ctx.fillRect(x, y, 2, 2);
    }

    const player = playerRef.current;

    // Draw player
    if (player.active) {
      ctx.fillStyle = 'oklch(0.75 0.19 50)';
      ctx.beginPath();
      ctx.moveTo(player.x + player.width / 2, player.y);
      ctx.lineTo(player.x, player.y + player.height);
      ctx.lineTo(player.x + player.width / 2, player.y + player.height - 10);
      ctx.lineTo(player.x + player.width, player.y + player.height);
      ctx.closePath();
      ctx.fill();

      // Player glow
      ctx.shadowBlur = 15;
      ctx.shadowColor = 'oklch(0.75 0.19 50)';
      ctx.fill();
      ctx.shadowBlur = 0;

      // Health bar
      ctx.fillStyle = 'oklch(0.3 0 0)';
      ctx.fillRect(player.x, player.y - 10, player.width, 4);
      ctx.fillStyle = player.health > 50 ? 'oklch(0.7 0.19 145)' : 'oklch(0.65 0.25 30)';
      ctx.fillRect(player.x, player.y - 10, (player.width * player.health) / 100, 4);
    }

    // Draw enemies
    enemiesRef.current.forEach(enemy => {
      const color = enemy.type === 'tank' 
        ? 'oklch(0.6 0.22 30)' 
        : enemy.type === 'fast' 
        ? 'oklch(0.65 0.20 350)' 
        : 'oklch(0.65 0.25 15)';
      
      ctx.fillStyle = color;
      ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
      
      ctx.shadowBlur = 10;
      ctx.shadowColor = color;
      ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
      ctx.shadowBlur = 0;
    });

    // Draw bullets
    bulletsRef.current.forEach(bullet => {
      ctx.fillStyle = bullet.isPlayerBullet 
        ? 'oklch(0.85 0.19 50)' 
        : 'oklch(0.7 0.25 15)';
      ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
      
      ctx.shadowBlur = 8;
      ctx.shadowColor = bullet.isPlayerBullet 
        ? 'oklch(0.85 0.19 50)' 
        : 'oklch(0.7 0.25 15)';
      ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
      ctx.shadowBlur = 0;
    });

    // Draw particles
    particlesRef.current.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life;
      ctx.fillRect(p.x, p.y, 3, 3);
      ctx.globalAlpha = 1;
    });
  }, []);

  const gameLoop = useCallback(() => {
    updateGame();
    drawGame();
    animationFrameRef.current = requestAnimationFrame(gameLoop);
  }, [updateGame, drawGame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  useEffect(() => {
    if (gameState === 'playing') {
      initGame();
      gameLoop();
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameState, initGame, gameLoop]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      keysRef.current.add(e.key);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return (
    <div className="w-full h-full relative">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ imageRendering: 'crisp-edges' }}
      />
      <PlayerFeedback health={playerRef.current.health} />
    </div>
  );
}
