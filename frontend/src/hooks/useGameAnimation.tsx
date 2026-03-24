import { useState, useCallback } from 'react';

interface Animation {
  id: string;
  type: 'score' | 'damage' | 'powerup';
  x: number;
  y: number;
  value: string;
  timestamp: number;
}

export function useGameAnimation() {
  const [animations, setAnimations] = useState<Animation[]>([]);

  const addAnimation = useCallback((
    type: 'score' | 'damage' | 'powerup',
    x: number,
    y: number,
    value: string
  ) => {
    const animation: Animation = {
      id: `${Date.now()}-${Math.random()}`,
      type,
      x,
      y,
      value,
      timestamp: Date.now()
    };

    setAnimations(prev => [...prev, animation]);

    // Remove animation after 1 second
    setTimeout(() => {
      setAnimations(prev => prev.filter(a => a.id !== animation.id));
    }, 1000);
  }, []);

  const clearAnimations = useCallback(() => {
    setAnimations([]);
  }, []);

  return {
    animations,
    addAnimation,
    clearAnimations
  };
}
