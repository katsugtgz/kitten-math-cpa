import React from 'react';
import type { CounterColor } from '../../domain/types';

export interface TactileCounterProps {
  readonly color: CounterColor;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly interactive?: boolean;
  readonly draggable?: boolean;
  readonly onClick?: () => void;
  readonly onDragStart?: (e: React.DragEvent<HTMLDivElement>) => void;
  readonly onDragEnd?: (e: React.DragEvent<HTMLDivElement>) => void;
  readonly onTouchStart?: (e: React.TouchEvent<HTMLDivElement>) => void;
  readonly onTouchMove?: (e: React.TouchEvent<HTMLDivElement>) => void;
  readonly onTouchEnd?: (e: React.TouchEvent<HTMLDivElement>) => void;
  readonly className?: string;
  readonly isGhost?: boolean;
  readonly animated?: boolean;
}

const SIZE_CLASSES = {
  sm: 'w-8 h-8 sm:w-9 sm:h-9',
  md: 'w-10 h-10 sm:w-12 sm:h-12',
  lg: 'w-12 h-12 sm:w-14 sm:h-14',
} as const;

export function TactileCounter({
  color,
  size = 'md',
  interactive = false,
  draggable = false,
  onClick,
  onDragStart,
  onDragEnd,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  className = '',
  isGhost = false,
  animated = true,
}: TactileCounterProps): React.JSX.Element {
  const sizeClass = SIZE_CLASSES[size];
  const isRed = color === 'red';

  const backgroundGradient = isRed
    ? 'radial-gradient(circle at 34% 28%, #ff9393 0%, #ef4444 40%, #dc2626 74%, #991b1b 100%)'
    : 'radial-gradient(circle at 34% 28%, #94a3b8 0%, #475569 36%, #1e293b 70%, #0f172a 100%)';

  const borderColor = isRed ? '#b91c1c' : 'var(--color-counter-black-rim)';

  return (
    <div
      role="img"
      aria-label={`${color} tactile counter chip`}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onClick={onClick}
      className={`relative rounded-full select-none ${sizeClass} ${
        isGhost ? 'opacity-40 border-2 border-dashed' : ''
      } ${
        interactive
          ? 'cursor-pointer hover:scale-105 active:scale-95 transition-transform duration-150'
          : draggable
            ? 'cursor-grab active:cursor-grabbing'
            : ''
      } ${animated ? 'animate-[spring-pop_240ms_var(--ease-spring-pop)]' : ''} ${className}`}
      style={{
        background: backgroundGradient,
        border: isGhost
          ? '2px dashed var(--color-slot-border)'
          : `2px solid ${borderColor}`,
        boxShadow: isGhost
          ? 'none'
          : isRed
            ? '0 3px 8px -1px rgba(220, 38, 38, 0.34), inset 0 2px 3px rgba(255, 255, 255, 0.45), inset 0 -2px 4px rgba(0, 0, 0, 0.32)'
            : '0 3px 8px -1px rgba(10, 19, 23, 0.36), inset 0 2px 3px rgba(255, 255, 255, 0.34), inset 0 -2px 4px rgba(0, 0, 0, 0.5)',
      }}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={(e) => {
        if (interactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      {/* Crisp concentric transit-token ring */}
      <span
        aria-hidden="true"
        className="absolute inset-[16%] rounded-full border border-white/25 pointer-events-none"
      />
      {/* Subtle specular sheen */}
      <span
        aria-hidden="true"
        className="absolute top-[16%] left-[21%] w-[28%] h-[18%] rounded-full bg-white/55 blur-[0.5px] pointer-events-none -rotate-12"
      />
    </div>
  );
}
