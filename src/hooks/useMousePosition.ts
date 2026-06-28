import { useEffect, useRef, useState } from 'react';

export interface Point {
  x: number;
  y: number;
}

export function useMousePosition(): Point {
  const [position, setPosition] = useState<Point>({ x: 0, y: 0 });
  const rafIdRef = useRef<number | null>(null);
  const latestRef = useRef<Point>({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      latestRef.current = { x: e.clientX, y: e.clientY };
      if (rafIdRef.current === null) {
        rafIdRef.current = requestAnimationFrame(() => {
          setPosition(latestRef.current);
          rafIdRef.current = null;
        });
      }
    };

    window.addEventListener('mousemove', handleMove);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  return position;
}
