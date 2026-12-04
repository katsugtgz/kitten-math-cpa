import React from 'react';
import { Check, Delete } from 'lucide-react';
import { soundService } from '../../services/sound-service';

export interface VirtualKeypadProps {
  readonly onDigit: (digit: number) => void;
  readonly onDelete: () => void;
  readonly onSubmit: () => void;
  readonly onClear?: () => void;
  readonly disabled?: boolean;
  readonly className?: string;
}

export function VirtualKeypad({
  onDigit,
  onDelete,
  onSubmit,
  disabled = false,
  className = '',
}: VirtualKeypadProps): React.JSX.Element {
  const handleDigit = (digit: number): void => {
    if (disabled) return;
    soundService.playButtonClick();
    onDigit(digit);
  };

  const handleDelete = (): void => {
    if (disabled) return;
    soundService.playButtonClick();
    onDelete();
  };

  const handleSubmit = (): void => {
    if (disabled) return;
    soundService.playButtonClick();
    onSubmit();
  };

  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <div
      role="group"
      aria-label="Virtual Number Keypad"
      data-testid="virtual-keypad"
      className={`w-full max-w-[340px] md:max-w-[300px] mx-auto flex flex-col justify-center gap-1.5 sm:gap-2 p-2 sm:p-2.5 bg-[var(--color-background-subtle)] border border-[var(--color-border)] rounded-[18px] sm:rounded-[20px] ${className}`}
    >
      {/* Unified 4x3 Keypad Grid (uniform row spacing, Concentric: 18px=10+8 mobile, 20px=10+10 desktop) */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        {digits.map((digit) => (
          <button
            key={`keypad-${digit}`}
            type="button"
            disabled={disabled}
            onClick={() => handleDigit(digit)}
            aria-label={`Digit ${digit}`}
            className="h-11 sm:h-[60px] rounded-[10px] bg-[var(--color-background-surface)] hover:bg-[var(--line-abstract-subtle)] active:bg-[var(--color-overlay-pressed)] border border-[var(--color-border-strong)] hover:border-[var(--line-abstract-solid)] num-tabular font-extrabold text-xl sm:text-2xl text-[var(--color-text-primary)] shadow-low transition-[color,background-color,border-color,opacity,transform] duration-150 active:scale-95 disabled:opacity-50"
          >
            {digit}
          </button>
        ))}

        {/* Bottom Row: Delete, 0, Submit */}
        <button
          type="button"
          disabled={disabled}
          onClick={handleDelete}
          aria-label="Delete last digit"
          className="h-11 sm:h-[60px] rounded-[10px] bg-[var(--color-error-subtle)] hover:opacity-90 border border-[var(--color-error-border)] font-bold text-[var(--color-error-text)] shadow-low transition-[color,background-color,border-color,opacity,transform] duration-150 active:scale-95 disabled:opacity-50 inline-flex items-center justify-center gap-1.5 text-sm"
        >
          <Delete className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Del</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => handleDigit(0)}
          aria-label="Digit 0"
          className="h-11 sm:h-[60px] rounded-[10px] bg-[var(--color-background-surface)] hover:bg-[var(--line-abstract-subtle)] active:bg-[var(--color-overlay-pressed)] border border-[var(--color-border-strong)] hover:border-[var(--line-abstract-solid)] num-tabular font-extrabold text-xl sm:text-2xl text-[var(--color-text-primary)] shadow-low transition-[color,background-color,border-color,opacity,transform] duration-150 active:scale-95 disabled:opacity-50"
        >
          0
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={handleSubmit}
          aria-label="Submit Answer"
          className="h-11 sm:h-[60px] rounded-[10px] font-extrabold shadow-med transition-[color,background-color,border-color,opacity,transform] duration-150 hover:opacity-90 active:scale-95 disabled:opacity-50 inline-flex items-center justify-center gap-1 text-xs sm:text-sm"
          style={{
            backgroundColor: 'var(--color-success-solid)',
            color: 'var(--color-on-solid)',
          }}
        >
          <Check className="w-4 h-4 stroke-[2.75] shrink-0" aria-hidden="true" />
          <span>Submit</span>
        </button>
      </div>

      <p className="hidden sm:block text-center text-xs font-medium text-[var(--color-text-secondary)] pt-0.5 num-tabular">
        Keys: 0–9 · Backspace · Enter
      </p>
    </div>
  );
}
