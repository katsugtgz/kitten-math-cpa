import React from 'react';
import type { FrameCapacity } from '../../domain/types';
import type { GameMode, StageLevel } from '../../state/types';
import { soundService } from '../../services/sound-service';
import {
  TRANSIT_LINES,
  TRANSIT_LINE_BY_MODE,
  TRANSIT_STATIONS,
} from '../common/transit-theme';

export interface StageSelectorProps {
  readonly mode: GameMode;
  readonly stage: StageLevel;
  readonly capacity?: FrameCapacity;
  readonly counterCount?: number;
  readonly onModeChange: (m: GameMode) => void;
  readonly onStageChange: (s: StageLevel) => void;
}

export function StageSelector({
  mode,
  stage,
  capacity,
  counterCount = 0,
  onModeChange,
  onStageChange,
}: StageSelectorProps): React.JSX.Element {
  const activeLine = TRANSIT_LINE_BY_MODE[mode];

  // Keep Concrete stage indicator aligned with active ten-frame capacity & built count
  let displayStage: StageLevel = stage;
  if (mode === 'concrete' && capacity !== undefined) {
    if (capacity === 20 && stage < 3) {
      displayStage = 3;
    } else if (capacity === 10 && stage >= 3) {
      displayStage = 2;
    } else if (capacity === 10 && stage === 1 && counterCount > 5) {
      displayStage = 2;
    }
  }

  const routeFillRatio = (displayStage - 1) / (TRANSIT_STATIONS.length - 1);

  const handleMode = (m: GameMode): void => {
    soundService.playButtonClick();
    onModeChange(m);
  };

  const handleStage = (s: StageLevel): void => {
    soundService.playButtonClick();
    onStageChange(s);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIdx: number): void => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (currentIdx + 1) % TRANSIT_LINES.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (currentIdx - 1 + TRANSIT_LINES.length) % TRANSIT_LINES.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = TRANSIT_LINES.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      const nextLine = TRANSIT_LINES[nextIdx];
      handleMode(nextLine.id);
      const nextEl = document.getElementById(`tab-${nextLine.id}`);
      nextEl?.focus();
    }
  };

  return (
    <nav
      aria-label="CPA Mode and Stage Selection"
      className="astryx-card px-2.5 py-1.5 sm:px-4 sm:py-2.5 w-full flex flex-col lg:flex-row lg:items-center lg:justify-between gap-1.5 lg:gap-4"
    >
      {/* Connected C — P — A Transit Map Line Switcher (concentric 14px = 10px + 4px) */}
      <div className="flex items-center gap-2.5 w-full lg:w-auto">
        <span className="hidden xl:inline-block text-xs font-semibold text-[var(--color-text-secondary)]">
          Lines
        </span>
        <div
          role="tablist"
          aria-label="Game Modes"
          className="flex items-center gap-0.5 sm:gap-1 p-1 rounded-[14px] bg-[var(--color-background-muted)] border border-[var(--color-border)] w-full sm:w-auto"
        >
          {TRANSIT_LINES.map((line, idx) => {
            const isActive = mode === line.id;
            const nextLine = idx < TRANSIT_LINES.length - 1 ? TRANSIT_LINES[idx + 1] : null;
            return (
              <React.Fragment key={`mode-tab-${line.id}`}>
                <button
                  id={`tab-${line.id}`}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`panel-${line.id}`}
                  tabIndex={isActive ? 0 : -1}
                  type="button"
                  onClick={() => handleMode(line.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`relative z-10 flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-[10px] text-xs sm:text-sm font-bold transition-[color,background-color,box-shadow] duration-150 ${
                    isActive
                      ? 'bg-[var(--color-background-surface)] text-[var(--color-text-primary)] shadow-low'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-overlay-hover)]'
                  }`}
                  style={
                    isActive
                      ? { boxShadow: `inset 0 0 0 1.5px ${line.borderVar}, var(--shadow-low)` }
                      : undefined
                  }
                >
                  <span
                    aria-hidden="true"
                    className="w-5 h-5 sm:w-6 sm:h-6 rounded-full inline-flex items-center justify-center num-tabular text-[11px] sm:text-xs font-extrabold shrink-0"
                    style={{
                      backgroundColor: line.solidVar,
                      color: line.onSolidVar,
                    }}
                  >
                    {line.code}
                  </span>
                  <span className="truncate">{line.label}</span>
                </button>
                {nextLine && (
                  <span
                    aria-hidden="true"
                    className="w-1.5 sm:w-3 h-[2px] rounded-full shrink-0 opacity-75"
                    style={{
                      background: `linear-gradient(90deg, ${line.solidVar}, ${nextLine.solidVar})`,
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Hairline Vertical Divider on Large Screens */}
      <div
        aria-hidden="true"
        className="hidden lg:block h-9 w-px bg-[var(--color-border)] shrink-0"
      />

      {/* Interactive 4-Station Transit Route Map */}
      <div className="flex items-center justify-between lg:justify-end gap-2.5 sm:gap-3 w-full lg:w-auto">
        <span className="text-xs font-semibold text-[var(--color-text-secondary)] shrink-0">
          Stage
        </span>

        {/* Transit Track & Station Nodes (exact 12.5% col centers across 4-col grid on all widths) */}
        <div className="relative flex-1 sm:flex-initial grid grid-cols-4 sm:w-[272px] min-w-[232px]">
          {/* Underlying Inactive Rail (>= 3.2:1 contrast, exact center of 44px roundel) */}
          <div
            aria-hidden="true"
            className="absolute top-[22px] -translate-y-1/2 left-[12.5%] right-[12.5%] h-[3px] rounded-full bg-[var(--color-rail-inactive)]"
          />
          {/* Active Line Progress Rail */}
          <div
            aria-hidden="true"
            className="absolute top-[22px] -translate-y-1/2 left-[12.5%] h-[3px] rounded-full transition-[width,background-color] duration-300 ease-standard"
            style={{
              width: `${75 * routeFillRatio}%`,
              backgroundColor: activeLine.solidVar,
            }}
          />

          {TRANSIT_STATIONS.map((station) => {
            const isActive = displayStage === station.level;
            const isPassed = station.level < displayStage;
            return (
              <div
                key={`stage-stop-${station.level}`}
                className="relative z-10 flex flex-col items-center"
              >
                <button
                  type="button"
                  aria-label={`Stage ${station.level}: ${station.desc}`}
                  aria-pressed={isActive}
                  onClick={() => handleStage(station.level)}
                  className="w-11 h-11 rounded-full inline-flex items-center justify-center group active:scale-95 transition-transform duration-150"
                >
                  <span
                    className={`w-8 h-8 rounded-full num-tabular text-xs font-extrabold inline-flex items-center justify-center transition-[color,background-color,border-color,box-shadow] duration-150 ${
                      isActive
                        ? 'shadow-med'
                        : isPassed
                          ? 'bg-[var(--color-background-surface)] text-[var(--color-text-primary)]'
                          : 'bg-[var(--color-background-surface)] text-[var(--color-text-secondary)] border-2 border-[var(--color-rail-inactive)] group-hover:border-[var(--color-border-strong)] group-hover:text-[var(--color-text-primary)]'
                    }`}
                    style={
                      isActive
                        ? {
                            backgroundColor: activeLine.solidVar,
                            color: activeLine.onSolidVar,
                            boxShadow: `0 0 0 2.5px var(--color-background-card), 0 0 0 4.5px ${activeLine.solidVar}`,
                          }
                        : isPassed
                          ? {
                              border: `2.5px solid ${activeLine.solidVar}`,
                            }
                          : undefined
                    }
                  >
                    {station.label}
                  </span>
                </button>
                <span
                  aria-hidden="true"
                  className={`text-xs num-tabular leading-none mt-0.5 ${
                    isActive
                      ? 'font-bold text-[var(--color-text-primary)]'
                      : 'font-medium text-[var(--color-text-secondary)]'
                  }`}
                >
                  {station.range}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
