import React from 'react';
import type { GameMode } from '../../state/types';
import { AnimatedNumber } from '../common/AnimatedNumber';
import { TRANSIT_LINE_BY_MODE } from '../common/transit-theme';

export interface ScoreBarProps {
  readonly score: number;
  readonly streak: number;
  readonly bestStreak: number;
  readonly mode?: GameMode;
  readonly isCelebrating?: boolean;
  readonly celebrationMilestone?: 3 | 5 | 10 | null;
}

export function ScoreBar({
  streak,
  bestStreak,
  mode = 'concrete',
  isCelebrating = false,
  celebrationMilestone = null,
}: ScoreBarProps): React.JSX.Element {
  const safeStreak = Number.isFinite(streak) ? Math.max(0, streak) : 0;
  const nextMilestone =
    isCelebrating && celebrationMilestone !== null
      ? celebrationMilestone
      : safeStreak < 3
        ? 3
        : safeStreak < 5
          ? 5
          : 10;
  const progressPercent = Number.isFinite(streak)
    ? isCelebrating
      ? 100
      : Math.min(100, Math.max(0, Math.round((safeStreak / nextMilestone) * 100)))
    : 0;

  const activeLine = TRANSIT_LINE_BY_MODE[mode];
  const stopTicks = Array.from({ length: nextMilestone }, (_, i) => i + 1);

  return (
    <div
      role="region"
      aria-label="Player Progress and Streak Meter"
      className="astryx-card px-3 py-1.5 sm:px-4 sm:py-2 w-full flex flex-row items-center justify-between gap-2.5 sm:gap-4"
    >
      {/* Slim Express Streak Track (single-row on both mobile and desktop) */}
      <div className="flex-1 flex items-center gap-2 sm:gap-3 min-w-0">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-secondary)] shrink-0">
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: activeLine.solidVar }}
          />
          <span>
            Streak goal: {nextMilestone}
            <span className="hidden sm:inline"> in a row</span>
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Streak goal progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
          className="relative flex-1 h-2.5 rounded-full bg-[var(--color-background-muted)] border border-[var(--color-border-strong)] overflow-hidden min-w-[44px]"
        >
          <div
            className="h-full rounded-full transition-[width,background-color] duration-300 ease-standard"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: activeLine.solidVar,
            }}
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {stopTicks.slice(0, -1).map((tick) => (
              <span
                key={`milestone-tick-${tick}`}
                className="absolute top-0 bottom-0 w-px bg-[var(--color-background-surface)] opacity-80"
                style={{ left: `${(tick / nextMilestone) * 100}%` }}
              />
            ))}
          </div>
        </div>

        <span
          className="num-tabular text-xs font-bold shrink-0 min-w-[4.5ch] text-right"
          style={{ color: activeLine.textVar }}
        >
          {progressPercent}%
        </span>
      </div>

      <div aria-hidden="true" className="h-3.5 w-px bg-[var(--color-hairline)] shrink-0" />

      {/* Best Streak (Score already lives in Header — no duplicate score chrome) */}
      <div className="inline-flex items-center gap-1 sm:gap-1.5 text-xs font-semibold text-[var(--color-text-secondary)] shrink-0">
        <span>
          Best<span className="sr-only sm:not-sr-only"> streak</span>:
        </span>
        <strong
          className="num-tabular text-xs font-extrabold"
          style={{ color: 'var(--line-express-text)' }}
        >
          <AnimatedNumber value={bestStreak} />
        </strong>
      </div>
    </div>
  );
}
