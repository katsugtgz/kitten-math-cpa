import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { CounterColor } from '../../domain/types';
import { soundService } from '../../services/sound-service';

export interface MobileChipBarProps {
  readonly selectedColor: CounterColor;
  readonly onSelectColor: (c: CounterColor) => void;
  readonly onClear: () => void;
}

export function MobileChipBar({
  selectedColor,
  onSelectColor,
  onClear,
}: MobileChipBarProps): React.JSX.Element {
  return (
    <div
      data-paper-tray="true"
      className="flex lg:hidden items-center justify-between gap-2 p-1.5 rounded-[16px] bg-[var(--color-background-subtle)] border border-[var(--color-border)]"
    >
      <div className="flex items-center gap-1.5 flex-1">
        <button
          type="button"
          aria-label="Choose Red chip color"
          aria-pressed={selectedColor === 'red'}
          onClick={() => {
            soundService.playButtonClick();
            onSelectColor('red');
          }}
          className={`flex-1 min-h-[44px] px-3 rounded-[10px] text-xs font-bold inline-flex items-center justify-center gap-2 border transition-[background-color,border-color] duration-150 ${
            selectedColor === 'red'
              ? 'bg-[var(--color-error-subtle)] border-[var(--color-error-solid)] text-[var(--color-error-text)]'
              : 'bg-[var(--color-background-surface)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
          }`}
        >
          <span
            aria-hidden="true"
            className="w-3.5 h-3.5 rounded-full border border-black/15"
            style={{ backgroundColor: 'var(--color-counter-red)' }}
          />
          <span>Red</span>
        </button>
        <button
          type="button"
          aria-label="Choose Black chip color"
          aria-pressed={selectedColor === 'black'}
          onClick={() => {
            soundService.playButtonClick();
            onSelectColor('black');
          }}
          className={`flex-1 min-h-[44px] px-3 rounded-[10px] text-xs font-bold inline-flex items-center justify-center gap-2 border transition-[background-color,border-color] duration-150 ${
            selectedColor === 'black'
              ? 'bg-[var(--color-background-elevated)] border-[var(--color-counter-black-rim)] text-[var(--color-text-primary)]'
              : 'bg-[var(--color-background-surface)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
          }`}
        >
          <span
            aria-hidden="true"
            className="w-3.5 h-3.5 rounded-full border"
            style={{
              backgroundColor: 'var(--color-counter-black-swatch)',
              borderColor: 'var(--color-counter-black-rim)',
            }}
          />
          <span>Black</span>
        </button>
      </div>
      <button
        type="button"
        aria-label="Clear ten-frame"
        onClick={onClear}
        className="w-11 h-11 rounded-[10px] bg-[var(--color-error-subtle)] border border-[var(--color-error-border)] text-[var(--color-error-text)] inline-flex items-center justify-center shrink-0"
      >
        <RotateCcw className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
