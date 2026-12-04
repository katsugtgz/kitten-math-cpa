import React from 'react';
import type { TenFrameGrid as DomainTenFrameGrid, CounterColor } from '../../domain/types';
import { KittenMascot } from '../common/KittenMascot';
import type { MascotCoat, MascotEmotion, MascotPawState } from '../common/KittenMascot';
import { TactileCounter } from '../common/TactileCounter';

export interface KittenCardProps {
  readonly grid: DomainTenFrameGrid;
  readonly coat?: MascotCoat;
  readonly emotion?: MascotEmotion;
  readonly pawState?: MascotPawState;
  readonly title?: string;
  readonly interactive?: boolean;
  readonly onCellClick?: (idx: number) => void;
  readonly className?: string;
  readonly speechBubble?: string;
}

export function KittenCard({
  grid,
  coat = 'calico',
  emotion = 'peeking',
  pawState = 'resting',
  title,
  interactive = false,
  onCellClick,
  className = '',
  speechBubble,
}: KittenCardProps): React.JSX.Element {
  const isDouble = grid.capacity === 20;

  const frame1Indices = Array.from({ length: 10 }, (_, i) => i);
  const frame2Indices = isDouble ? Array.from({ length: 10 }, (_, i) => i + 10) : [];

  const renderCell = (cellIdx: number): React.JSX.Element => {
    const cell = grid.cells[cellIdx];
    const content =
      cell !== 'empty' ? (
        <TactileCounter
          color={cell as CounterColor}
          size={isDouble ? 'sm' : 'md'}
          animated={false}
        />
      ) : null;

    if (!interactive) {
      return (
        <div
          key={`card-cell-${cellIdx}`}
          role="group"
          aria-label={`Card cell ${cellIdx + 1}: ${cell}`}
          className="aspect-square p-1 flex items-center justify-center bg-[var(--color-kitten-cell-bg)]"
        >
          {content}
        </div>
      );
    }

    return (
      <button
        key={`card-cell-${cellIdx}`}
        type="button"
        onClick={() => onCellClick?.(cellIdx)}
        aria-label={`Card cell ${cellIdx + 1}: ${cell}`}
        className="aspect-square p-1 flex items-center justify-center bg-[var(--color-kitten-cell-bg)] cursor-pointer hover:bg-[var(--line-pictorial-subtle)] transition-colors duration-150"
      >
        {content}
      </button>
    );
  };

  const renderFrameCells = (indices: number[], frameLabel: string): React.JSX.Element => (
    <div className="w-full">
      <div className="sr-only">{frameLabel}</div>
      <div
        className="rounded-[12px] overflow-hidden shadow-low border"
        style={{
          backgroundColor: 'var(--color-kitten-cell-bg)',
          borderColor: 'var(--color-kitten-cell-border)',
        }}
      >
        <div
          className="grid grid-cols-5 divide-x border-b"
          style={{ borderColor: 'var(--color-kitten-cell-border)' }}
        >
          {indices.slice(0, 5).map((cellIdx) => (
            <div
              key={`row1-wrap-${cellIdx}`}
              style={{ borderColor: 'var(--color-kitten-cell-border)' }}
            >
              {renderCell(cellIdx)}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-5 divide-x">
          {indices.slice(5, 10).map((cellIdx) => (
            <div
              key={`row2-wrap-${cellIdx}`}
              style={{ borderColor: 'var(--color-kitten-cell-border)' }}
            >
              {renderCell(cellIdx)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <article
      aria-label={title || `Kitten Ten-Frame Card, count ${grid.totalCount}`}
      data-testid="kitten-card"
      className={`relative inline-flex flex-col items-center bg-[var(--color-kitten-card-bg)] border border-[var(--color-kitten-card-border)] rounded-[24px] p-3 shadow-med select-none w-full ${className}`}
      style={{
        maxWidth: isDouble ? '336px' : '320px',
      }}
    >
      {/* Subtle Transit Card Header */}
      <div
        className="w-full flex items-center justify-between pb-1.5 sm:pb-2 mb-1.5 sm:mb-2 border-b text-xs font-semibold text-[var(--line-pictorial-text)]"
        style={{ borderColor: 'var(--color-kitten-card-divider)' }}
      >
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: 'var(--line-pictorial-solid)' }}
          />
          Line P · Flash card
        </span>
        <span className="num-tabular">{isDouble ? '20-frame' : 'Ten-frame'}</span>
      </div>

      {/* Mascot positioned cleanly ABOVE the ten-frame so paws never block counters */}
      <div className="mb-1.5 z-10">
        <KittenMascot
          coat={coat}
          emotion={emotion}
          pawState={pawState}
          size="sm"
          speechBubble={speechBubble}
        />
      </div>

      {/* Ten-Frame Grid Container */}
      <div className="w-full flex flex-col gap-2.5 z-0 relative">
        {renderFrameCells(frame1Indices, 'Frame 1')}
        {isDouble && renderFrameCells(frame2Indices, 'Frame 2')}
      </div>

      {title && (
        <div className="mt-2.5 text-center text-xs font-bold text-[var(--color-text-primary)] num-tabular">
          {title}
        </div>
      )}
    </article>
  );
}
