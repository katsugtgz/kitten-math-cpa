import React from 'react';
import { AnimatedNumber } from '../common/AnimatedNumber';

export interface CounterTallyBarProps {
  readonly redCount: number;
  readonly blackCount: number;
  readonly totalCount: number;
  readonly capacity?: number;
}

export function CounterTallyBar({
  redCount,
  blackCount,
  totalCount,
  capacity,
}: CounterTallyBarProps): React.JSX.Element {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--color-background-subtle)] border border-[var(--color-hairline)] text-xs font-semibold text-[var(--color-text-secondary)]">
        <span
          aria-hidden="true"
          className="w-2.5 h-2.5 rounded-full border border-black/15"
          style={{ backgroundColor: 'var(--color-counter-red)' }}
        />
        <span>
          Red:{' '}
          <strong className="num-tabular text-[var(--color-error-text)] font-bold">
            <AnimatedNumber value={redCount} />
          </strong>
        </span>
      </div>

      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--color-background-subtle)] border border-[var(--color-hairline)] text-xs font-semibold text-[var(--color-text-secondary)]">
        <span
          aria-hidden="true"
          className="w-2.5 h-2.5 rounded-full border-[1.5px]"
          style={{
            backgroundColor: 'var(--color-counter-black-swatch)',
            borderColor: 'var(--color-counter-black-rim)',
          }}
        />
        <span>
          Black:{' '}
          <strong className="num-tabular text-[var(--color-text-primary)] font-bold">
            <AnimatedNumber value={blackCount} />
          </strong>
        </span>
      </div>

      <div
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold"
        style={{
          backgroundColor: 'var(--line-concrete-subtle)',
          borderColor: 'var(--line-concrete-border)',
          color: 'var(--line-concrete-text)',
        }}
      >
        <span>
          Total:{' '}
          <strong className="num-tabular font-extrabold">
            <AnimatedNumber value={totalCount} />
          </strong>
          {capacity !== undefined && (
            <span className="num-tabular font-semibold"> / {capacity}</span>
          )}
        </span>
      </div>
    </div>
  );
}
