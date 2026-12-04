import React from 'react';
import type { GameMode } from '../../state/types';
import { TRANSIT_LINE_BY_MODE } from './transit-theme';
import { TypoText } from './TypoText';

export interface ModeStationHeaderProps {
  readonly mode: GameMode;
  readonly badgeText: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly rightSlot?: React.ReactNode;
}

export function ModeStationHeader({
  mode,
  badgeText,
  title,
  subtitle,
  rightSlot,
}: ModeStationHeaderProps): React.JSX.Element {
  const line = TRANSIT_LINE_BY_MODE[mode];

  return (
    <div className="px-3.5 sm:px-6 py-2.5 sm:py-4 border-b border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <div className="min-w-0">
        <span
          className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-semibold border"
          style={{
            backgroundColor: line.subtleVar,
            borderColor: line.borderVar,
            color: line.textVar,
          }}
        >
          <span
            aria-hidden="true"
            className="w-4 h-4 rounded-full inline-flex items-center justify-center num-tabular text-[11px] font-extrabold"
            style={{
              backgroundColor: line.solidVar,
              color: line.onSolidVar,
            }}
          >
            {line.code}
          </span>
          {badgeText}
        </span>
        <h2 className="text-base sm:text-xl font-extrabold tracking-[-0.02em] text-[var(--color-text-primary)] mt-1.5 leading-snug">
          <TypoText>{title}</TypoText>
        </h2>
        {subtitle && (
          <p className="hidden sm:block text-xs sm:text-sm text-[var(--color-text-secondary)] mt-0.5">
            <TypoText>{subtitle}</TypoText>
          </p>
        )}
      </div>

      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}
