import React, { useState, useRef } from 'react';
import type { TenFrameGrid as DomainTenFrameGrid, CounterColor } from '../../domain/types';
import { TactileCounter } from '../common/TactileCounter';

export interface TenFrameGridProps {
  readonly grid: DomainTenFrameGrid;
  readonly selectedColor?: CounterColor;
  readonly onSlotClick?: (index: number) => void;
  readonly onDropCounter?: (index: number, color: CounterColor) => void;
  readonly onMoveCounter?: (fromIndex: number, toIndex: number) => void;
  readonly externalDragOverIndex?: number | null;
  readonly className?: string;
  readonly interactive?: boolean;
  readonly onTouchStartCounter?: (e: React.TouchEvent, color: CounterColor, slotIndex: number) => void;
  readonly onTouchMoveCounter?: (e: React.TouchEvent, color: CounterColor, slotIndex: number) => void;
  readonly onTouchEndCounter?: (e: React.TouchEvent, color: CounterColor, slotIndex: number) => void;
  readonly onTouchCancelCounter?: () => void;
}

export function TenFrameGrid({
  grid,
  selectedColor = 'red',
  onSlotClick,
  onDropCounter,
  onMoveCounter,
  externalDragOverIndex = null,
  className = '',
  interactive = true,
  onTouchStartCounter,
  onTouchMoveCounter,
  onTouchEndCounter,
  onTouchCancelCounter,
}: TenFrameGridProps): React.JSX.Element {
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const justDroppedIndexRef = useRef<number | null>(null);
  const isDraggingSlotRef = useRef<number | null>(null);

  const activeHoverIndex = dragOverIndex ?? externalDragOverIndex;

  const frame1Indices = Array.from({ length: 10 }, (_, i) => i);
  const frame2Indices =
    grid.capacity === 20 ? Array.from({ length: 10 }, (_, i) => i + 10) : [];

  const handleDragOver = (e: React.DragEvent, index: number): void => {
    if (!interactive) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = e.dataTransfer.effectAllowed === 'move' ? 'move' : 'copy';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = (index: number): void => {
    if (dragOverIndex === index) {
      setDragOverIndex(null);
    }
  };

  const handleDrop = (e: React.DragEvent, index: number): void => {
    if (!interactive) return;
    e.preventDefault();
    setDragOverIndex(null);

    justDroppedIndexRef.current = index;
    setTimeout(() => {
      if (justDroppedIndexRef.current === index) {
        justDroppedIndexRef.current = null;
      }
    }, 150);

    const plainText = e.dataTransfer.getData('text/plain');
    const sourceIndexStr = e.dataTransfer.getData('source-index');

    let color: CounterColor = selectedColor;
    let sourceIndex: number | undefined;

    if (plainText.startsWith('counter:')) {
      const parts = plainText.split(':');
      color = parts[1] as CounterColor;
      sourceIndex = parseInt(parts[2], 10);
    } else if (sourceIndexStr !== '') {
      sourceIndex = parseInt(sourceIndexStr, 10);
      if (plainText === 'red' || plainText === 'black') {
        color = plainText;
      }
    } else if (plainText === 'red' || plainText === 'black') {
      color = plainText;
    }

    if (sourceIndex !== undefined && !isNaN(sourceIndex) && sourceIndex !== index) {
      if (onMoveCounter) {
        onMoveCounter(sourceIndex, index);
        return;
      }
    }

    if (color === 'red' || color === 'black') {
      if (onDropCounter) {
        onDropCounter(index, color);
      } else {
        onSlotClick?.(index);
      }
    }
  };

  const renderSlotButton = (slotId: number): React.JSX.Element => {
    const cellState = grid.cells[slotId];
    const isOccupied = cellState !== 'empty';
    const isHovered = activeHoverIndex === slotId;

    return (
      <button
        key={`slot-bay-${slotId}`}
        type="button"
        data-slot-index={slotId}
        aria-label={`Slot ${slotId + 1}: ${cellState}`}
        disabled={!interactive}
        onClick={() => {
          if (justDroppedIndexRef.current === slotId) return;
          if (isDraggingSlotRef.current === slotId) return;
          onSlotClick?.(slotId);
        }}
        onDragOver={(e) => handleDragOver(e, slotId)}
        onDragLeave={() => handleDragLeave(slotId)}
        onDrop={(e) => handleDrop(e, slotId)}
        className={`relative aspect-square w-full min-w-[44px] sm:min-w-[68px] rounded-element flex items-center justify-center transition-[color,background-color,border-color,transform] duration-150 ${
          isOccupied
            ? 'bg-[var(--color-background-elevated)] border-2 border-[var(--color-ink-line)]'
            : 'bg-[var(--color-background-surface)] border-2 border-dashed border-[var(--color-slot-border)] hover:border-[var(--line-concrete-solid)] hover:bg-[var(--line-concrete-subtle)]'
        } ${
          isHovered
            ? 'ring-2 ring-[var(--line-concrete-solid)] bg-[var(--line-concrete-subtle)] scale-[1.03]'
            : ''
        } ${interactive ? 'cursor-pointer active:scale-95' : 'cursor-default'}`}
      >
        {!isOccupied && (
          <span className="text-sm sm:text-lg num-tabular font-medium text-[var(--color-text-muted)] select-none">
            {slotId + 1}
          </span>
        )}

        {isOccupied && (
          <div
            className="touch-none flex items-center justify-center"
            onTouchStart={(e) =>
              onTouchStartCounter?.(e, cellState as CounterColor, slotId)
            }
            onTouchMove={(e) =>
              onTouchMoveCounter?.(e, cellState as CounterColor, slotId)
            }
            onTouchEnd={(e) =>
              onTouchEndCounter?.(e, cellState as CounterColor, slotId)
            }
            onTouchCancel={() => onTouchCancelCounter?.()}
          >
            <TactileCounter
              color={cellState as CounterColor}
              size="md"
              interactive={false}
              draggable={interactive}
              onDragStart={(e) => {
                e.stopPropagation();
                isDraggingSlotRef.current = slotId;
                e.dataTransfer.setData('text/plain', `counter:${cellState}:${slotId}`);
                e.dataTransfer.setData('source-index', String(slotId));
                e.dataTransfer.effectAllowed = 'all';
              }}
              onDragEnd={() => {
                setTimeout(() => {
                  if (isDraggingSlotRef.current === slotId) {
                    isDraggingSlotRef.current = null;
                  }
                }, 150);
              }}
              animated
            />
          </div>
        )}
      </button>
    );
  };

  const renderFrame = (indices: number[], frameTitle: string): React.JSX.Element => {
    const filledCount = indices.filter((i) => grid.cells[i] !== 'empty').length;
    const isFrameFull = filledCount === 10;

    return (
      <div className="flex flex-col gap-2 w-full max-w-[492px]">
        <div className="flex items-center justify-between px-0.5">
          <div className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full"
              style={{
                backgroundColor: isFrameFull
                  ? 'var(--line-concrete-solid)'
                  : 'var(--color-rail-inactive)',
              }}
            />
            <span className="text-xs sm:text-sm font-bold text-[var(--color-text-primary)]">
              {frameTitle}
            </span>
          </div>
          <span
            className="text-xs num-tabular font-bold px-2.5 py-0.5 rounded-full border"
            style={
              isFrameFull
                ? {
                    backgroundColor: 'var(--line-concrete-subtle)',
                    borderColor: 'var(--line-concrete-border)',
                    color: 'var(--line-concrete-text)',
                  }
                : {
                    backgroundColor: 'var(--color-background-subtle)',
                    borderColor: 'var(--color-hairline)',
                    color: 'var(--color-text-secondary)',
                  }
            }
          >
            {filledCount} / 10
          </span>
        </div>

        {/* Concentric ten-frame: outer radius 24px = slot radius 14px + padding 10px */}
        <div className="bg-[var(--color-frame-bg)] border-[3px] border-[var(--color-ink-line)] rounded-[24px] p-2.5 flex flex-col gap-2">
          <div className="grid grid-cols-5 gap-2">
            {indices.slice(0, 5).map((slotId) => renderSlotButton(slotId))}
          </div>

          <div className="flex items-center gap-2 px-1">
            <div aria-hidden="true" className="flex-1 h-0.5 rounded-full bg-[var(--color-ink-line)] opacity-30" />
            <span className="text-xs font-semibold text-[var(--color-text-primary)]">
              Five-group
            </span>
            <div aria-hidden="true" className="flex-1 h-0.5 rounded-full bg-[var(--color-ink-line)] opacity-30" />
          </div>

          <div className="grid grid-cols-5 gap-2">
            {indices.slice(5, 10).map((slotId) => renderSlotButton(slotId))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      role="region"
      aria-label={`Interactive Ten-Frame Grid, capacity ${grid.capacity}`}
      className={`flex flex-col items-center gap-3 w-full ${className}`}
    >
      {renderFrame(frame1Indices, grid.capacity === 20 ? 'Frame 1 (1–10)' : 'Ten-frame (1–10)')}

      {grid.capacity === 20 && (
        <>
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-secondary)]">
            <span
              aria-hidden="true"
              className="w-8 h-[2px] rounded-full bg-[var(--color-rail-inactive)]"
            />
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-background-subtle)] border border-[var(--color-hairline)] num-tabular">
              10 + more ones
            </span>
            <span
              aria-hidden="true"
              className="w-8 h-[2px] rounded-full bg-[var(--color-rail-inactive)]"
            />
          </div>
          {renderFrame(frame2Indices, 'Frame 2 (11–20)')}
        </>
      )}
    </div>
  );
}
