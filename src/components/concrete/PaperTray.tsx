import React from 'react';
import { Layers, Package, RotateCcw } from 'lucide-react';
import type { CounterColor, FrameCapacity } from '../../domain/types';
import { TactileCounter } from '../common/TactileCounter';
import { TransitNumberTrack } from './TransitNumberTrack';

export interface PaperTrayProps {
  readonly selectedColor: CounterColor;
  readonly onSelectColor: (c: CounterColor) => void;
  readonly currentCount: number;
  readonly capacity: FrameCapacity;
  readonly onAddCounter?: (color: CounterColor) => void;
  readonly onRemoveCounter?: (slotIndex: number) => void;
  readonly onClearFrame: () => void;
  readonly onFillFive?: () => void;
  readonly onFillTen?: () => void;
  readonly onToggleCapacity?: () => void;
  readonly onTouchStartCounter?: (e: React.TouchEvent, color: CounterColor) => void;
  readonly onTouchMoveCounter?: (e: React.TouchEvent, color: CounterColor) => void;
  readonly onTouchEndCounter?: (e: React.TouchEvent, color: CounterColor) => void;
  readonly onTouchCancelCounter?: () => void;
}

export function PaperTray({
  selectedColor,
  onSelectColor,
  currentCount,
  capacity,
  onAddCounter,
  onRemoveCounter,
  onClearFrame,
  onFillFive,
  onFillTen,
  onToggleCapacity,
  onTouchStartCounter,
  onTouchMoveCounter,
  onTouchEndCounter,
  onTouchCancelCounter,
}: PaperTrayProps): React.JSX.Element {
  const isDraggingRef = React.useRef(false);

  const handleBasinDrop = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    const plainText = e.dataTransfer.getData('text/plain');
    const sourceIndexStr = e.dataTransfer.getData('source-index');

    let sourceIndex: number | undefined;
    if (plainText.startsWith('counter:')) {
      const parts = plainText.split(':');
      sourceIndex = parseInt(parts[2], 10);
    } else if (sourceIndexStr !== '') {
      sourceIndex = parseInt(sourceIndexStr, 10);
    }

    if (sourceIndex !== undefined && !isNaN(sourceIndex) && onRemoveCounter) {
      onRemoveCounter(sourceIndex);
    }
  };

  return (
    <section
      aria-label="Origami Paper Tray Bank and Number Track"
      className="relative w-full h-full astryx-card-elevated p-4 sm:p-5 flex flex-col justify-between gap-4 overflow-hidden"
    >
      <div className="flex-1 flex flex-col gap-4">
        {/* Crisp Single-Line Header with Vector Icon */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-[10px] bg-[var(--line-concrete-subtle)] border border-[var(--line-concrete-border)] text-[var(--line-concrete-text)] inline-flex items-center justify-center shrink-0"
            >
              <Package className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-[var(--color-text-primary)] leading-tight truncate">
                <span className="hidden lg:inline">Counter tray</span>
                <span className="lg:hidden">Number track &amp; tools</span>
              </h3>
              <p className="text-xs font-medium text-[var(--color-text-secondary)] truncate">
                <span className="hidden lg:inline">Tap or drag counters</span>
                <span className="lg:hidden">Quick fill &amp; frame size</span>
              </p>
            </div>
          </div>
          <div
            className="text-xs font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap shrink-0 num-tabular"
            style={{
              backgroundColor: 'var(--line-concrete-subtle)',
              borderColor: 'var(--line-concrete-border)',
              color: 'var(--line-concrete-text)',
            }}
          >
            Capacity: <strong className="font-extrabold">{capacity}</strong>
          </div>
        </div>

        {/* Compartments */}
        <div className="flex-1 flex flex-col gap-3.5">
          {/* Bay 1: Manipulative Token Basin (hidden below lg where MobileChipBar owns color selection) */}
          <div
            data-testid="paper-tray-basin"
            data-paper-tray="true"
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
            }}
            onDrop={handleBasinDrop}
            className="hidden lg:flex astryx-well p-3.5 flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--color-text-primary)]">
                Counter chips
              </span>
              <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                Active:{' '}
                <strong className="capitalize text-[var(--color-text-primary)] font-bold">
                  {selectedColor}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                aria-label="Select and Add Red Counter"
                aria-pressed={selectedColor === 'red'}
                onClick={() => {
                  if (isDraggingRef.current) return;
                  onSelectColor('red');
                  onAddCounter?.('red');
                }}
                className={`min-h-[92px] flex flex-col items-center justify-center gap-2 py-3 px-2 rounded-[10px] border transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] ${
                  selectedColor === 'red'
                    ? 'bg-[var(--color-error-subtle)] border-[var(--color-error-solid)] shadow-low'
                    : 'bg-[var(--color-background-surface)] border-[var(--color-border-strong)] hover:border-[var(--color-error-border)]'
                }`}
              >
                <div
                  className="touch-none"
                  onTouchStart={(e) => onTouchStartCounter?.(e, 'red')}
                  onTouchMove={(e) => onTouchMoveCounter?.(e, 'red')}
                  onTouchEnd={(e) => onTouchEndCounter?.(e, 'red')}
                  onTouchCancel={() => onTouchCancelCounter?.()}
                >
                  <TactileCounter
                    color="red"
                    size="md"
                    interactive={false}
                    animated={false}
                    draggable
                    onDragStart={(e) => {
                      isDraggingRef.current = true;
                      e.dataTransfer.setData('text/plain', 'red');
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                    onDragEnd={() => {
                      setTimeout(() => {
                        isDraggingRef.current = false;
                      }, 100);
                    }}
                  />
                </div>
                <span className="text-xs font-bold text-[var(--color-error-text)]">Red counter</span>
              </button>

              <button
                type="button"
                aria-label="Select and Add Black Counter"
                aria-pressed={selectedColor === 'black'}
                onClick={() => {
                  if (isDraggingRef.current) return;
                  onSelectColor('black');
                  onAddCounter?.('black');
                }}
                className={`min-h-[92px] flex flex-col items-center justify-center gap-2 py-3 px-2 rounded-[10px] border transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] ${
                  selectedColor === 'black'
                    ? 'bg-[var(--color-background-elevated)] border-[var(--color-counter-black-rim)] shadow-low ring-1 ring-[var(--color-counter-black-rim)]'
                    : 'bg-[var(--color-background-surface)] border-[var(--color-border-strong)] hover:border-[var(--color-counter-black-rim)]'
                }`}
              >
                <div
                  className="touch-none"
                  onTouchStart={(e) => onTouchStartCounter?.(e, 'black')}
                  onTouchMove={(e) => onTouchMoveCounter?.(e, 'black')}
                  onTouchEnd={(e) => onTouchEndCounter?.(e, 'black')}
                  onTouchCancel={() => onTouchCancelCounter?.()}
                >
                  <TactileCounter
                    color="black"
                    size="md"
                    interactive={false}
                    animated={false}
                    draggable
                    onDragStart={(e) => {
                      isDraggingRef.current = true;
                      e.dataTransfer.setData('text/plain', 'black');
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                    onDragEnd={() => {
                      setTimeout(() => {
                        isDraggingRef.current = false;
                      }, 100);
                    }}
                  />
                </div>
                <span className="text-xs font-bold text-[var(--color-text-primary)]">Black counter</span>
              </button>
            </div>
          </div>

          {/* Bay 2: Connected 5-per-row Transit Number Track */}
          <TransitNumberTrack currentCount={currentCount} capacity={capacity} className="flex-1" />
        </div>
      </div>

      {/* AstryX Action Controls (all >= 44px touch height) */}
      <div className="flex flex-col gap-2.5 pt-2.5 border-t border-[var(--color-border)]">
        <div className="grid grid-cols-3 gap-2">
          {onFillFive && (
            <button
              type="button"
              onClick={onFillFive}
              className="min-h-[44px] py-2 px-3 bg-[var(--color-background-surface)] hover:bg-[var(--color-overlay-hover)] active:scale-95 text-[var(--color-text-primary)] text-xs font-bold rounded-[10px] border border-[var(--color-border-strong)] shadow-low transition-[background-color,transform] duration-150"
            >
              Fill 5
            </button>
          )}
          {onFillTen && (
            <button
              type="button"
              onClick={onFillTen}
              className="min-h-[44px] py-2 px-3 bg-[var(--color-background-surface)] hover:bg-[var(--color-overlay-hover)] active:scale-95 text-[var(--color-text-primary)] text-xs font-bold rounded-[10px] border border-[var(--color-border-strong)] shadow-low transition-[background-color,transform] duration-150"
            >
              Fill 10
            </button>
          )}
          <button
            type="button"
            onClick={onClearFrame}
            className="min-h-[44px] py-2 px-3 bg-[var(--color-error-subtle)] hover:opacity-90 active:scale-95 text-[var(--color-error-text)] text-xs font-bold rounded-[10px] border border-[var(--color-error-border)] inline-flex items-center justify-center gap-1.5 transition-[opacity,transform] duration-150"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Clear all</span>
          </button>
        </div>

        {onToggleCapacity && (
          <button
            type="button"
            onClick={onToggleCapacity}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-full text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 border transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--line-concrete-subtle)',
              borderColor: 'var(--line-concrete-border)',
              color: 'var(--line-concrete-text)',
            }}
          >
            <Layers className="w-4 h-4" aria-hidden="true" />
            <span>Switch to {capacity === 10 ? 'double (20)' : 'single (10)'}</span>
          </button>
        )}
      </div>
    </section>
  );
}
