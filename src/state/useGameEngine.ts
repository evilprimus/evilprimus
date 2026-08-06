import { useRef, useState } from 'react';
import { GameEngine } from './GameEngine';

export function useGameEngine() {
  const engineRef = useRef<GameEngine | null>(null);
  if (!engineRef.current) engineRef.current = new GameEngine();
  const [, setTick] = useState(0);
  const refresh = () => setTick(t => t + 1);
  return { engine: engineRef.current, refresh };
}
