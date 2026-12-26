import React, { useId } from 'react';
import type { FrameCapacity } from '../../domain/types';

export interface TransitNumberTrackProps {
  readonly currentCount: number;
  readonly capacity: FrameCapacity;
  readonly className?: string;
}

export function TransitNumberTrack({
  currentCount,
  capacity,
  className = '',
}: TransitNumberTrackProps): React.JSX.Element {
  const statusId = useId();
  const rowCount = capacity / 5;
  const trackRows = Array.from({ length: rowCount }, (_, rowIdx) =>
    Array.from({ length: 5 }, (_, colIdx) => rowIdx * 5 + colIdx + 1)
  );
  const firstTenCount = Math.min(10, currentCount);
  const moreOnesCount = Math.max(0, currentCount - 10);

  return (
    <div className={`astryx-well p-3.5 flex flex-col justify-between gap-2.5 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[var(--color-text-primary)] num-tabular">
          1–{capacity} number track
        </span>
        <span className="text-xs font-medium text-[var(--color-text-secondary)]">
          5-group rows
        </span>
      </div>

      <div id={statusId} role="status" aria-live="polite" className="sr-only">
        Count: {currentCount} of {capacity}
      </div>

      <div
        className="flex flex-col py-1.5 my-auto"
        role="group"
        aria-label="Number Track Strip"
        aria-describedby={statusId}
      >
        {trackRows.map((row, rowIdx) => {
          const rowStart = row[0];
          const rowEnd = row[row.length - 1];
          const rowFilledCount = Math.max(0, Math.min(5, currentCount - (rowStart - 1)));
          const railProgress = rowFilledCount <= 1 ? 0 : ((rowFilledCount - 1) / 4) * 100;
          const hasNextRow = rowIdx < trackRows.length - 1;
          const nextRowActive = currentCount > rowEnd;

          return (
            <React.Fragment key={`track-row-${rowStart}`}>
              <div className="relative grid grid-cols-5 items-center">
                {/* Horizontal Transit Rail (center of col 1 = 10%, col 5 = 90%) */}
                <div
                  aria-hidden="true"
                  className="absolute top-1/2 -translate-y-1/2 left-[10%] right-[10%] h-[3px] rounded-full bg-[var(--color-rail-inactive)]"
                />
                {railProgress > 0 && (
                  <div
                    aria-hidden="true"
                    className="absolute top-1/2 -translate-y-1/2 left-[10%] h-[3px] rounded-full transition-[width] duration-200 ease-standard"
                    style={{
                      width: `${0.8 * railProgress}%`,
                      backgroundColor: 'var(--line-concrete-solid)',
                    }}
                  />
                )}

                {row.map((num) => {
                  const isFilled = num <= currentCount;
                  const isCurrent = num === currentCount;
                  return (
                    <div key={`num-track-${num}`} className="relative z-10 flex justify-center">
                      <div
                        aria-current={isCurrent ? 'step' : undefined}
                        data-track-state={isCurrent ? 'current' : isFilled ? 'filled' : 'empty'}
                        className={`w-9 h-9 rounded-full flex items-center justify-center num-tabular text-xs font-extrabold transition-[background-color,border-color,color,transform] duration-150 ${
                          isCurrent
                            ? 'shadow-med scale-105'
                            : isFilled
                              ? 'text-[var(--line-concrete-text)]'
                              : 'bg-[var(--color-background-surface)] text-[var(--color-text-secondary)] border border-[var(--color-border-strong)]'
                        }`}
                        style={
                          isCurrent
                            ? {
                                backgroundColor: 'var(--line-concrete-solid)',
                                color: 'var(--color-on-solid)',
                                boxShadow:
                                  '0 0 0 2.5px var(--color-background-subtle), 0 0 0 4.5px var(--line-concrete-solid)',
                              }
                            : isFilled
                              ? {
                                  backgroundColor: 'var(--line-concrete-node)',
                                  border: '2px solid var(--line-concrete-solid)',
                                }
                              : undefined
                        }
                      >
                        <span>{num}</span>
                        {isCurrent ? (
                          <span className="sr-only"> (current)</span>
                        ) : isFilled ? (
                          <span className="sr-only"> (filled)</span>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Accurate Stepped Vignelli Bridge: 5 -> 6, 10 -> 11, 15 -> 16 (uniform 3px gauge, full >=3:1 opacity) */}
              {hasNextRow && (
                <div
                  aria-hidden="true"
                  className={`relative w-full ${capacity === 20 ? 'h-5' : 'h-4'}`}
                >
                  <svg
                    viewBox="0 0 100 16"
                    preserveAspectRatio="none"
                    className="w-full h-full block overflow-visible"
                  >
                    <path
                      d="M 90 0 L 90 8 L 10 8 L 10 16"
                      fill="none"
                      stroke={
                        nextRowActive
                          ? 'var(--line-concrete-solid)'
                          : 'var(--color-rail-inactive)'
                      }
                      strokeWidth="3"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div className="flex flex-col gap-2">
        {capacity === 20 && (
          <div
            aria-label="Ten-frame place value breakdown"
            className="grid grid-cols-2 gap-2"
          >
            <div className="rounded-element bg-[var(--color-background-surface)] border border-[var(--color-hairline)] px-3 py-2 flex items-center justify-between num-tabular">
              <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
                First ten
              </span>
              <span className="text-xs font-extrabold text-[var(--line-concrete-text)]">
                {firstTenCount} / 10
              </span>
            </div>
            <div className="rounded-element bg-[var(--color-background-surface)] border border-[var(--color-hairline)] px-3 py-2 flex items-center justify-between num-tabular">
              <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
                More ones
              </span>
              <span className="text-xs font-extrabold text-[var(--color-text-primary)]">
                {moreOnesCount} / 10
              </span>
            </div>
          </div>
        )}
        <p className="text-center text-xs text-[var(--color-text-secondary)] font-medium">
          Groups of 5 match the ten-frame rows
        </p>
      </div>
    </div>
  );
}
