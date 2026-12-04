import React from 'react';
import { Flame, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { AnimatedNumber } from '../common/AnimatedNumber';
import { KittenMascot } from '../common/KittenMascot';
import type { ThemeMode } from '../../services/theme-service';

export interface HeaderProps {
  readonly score: number;
  readonly streak: number;
  readonly isMuted: boolean;
  readonly onToggleMute: () => void;
  readonly theme?: ThemeMode;
  readonly onToggleTheme?: () => void;
}

export function Header({
  score,
  streak,
  isMuted,
  onToggleMute,
  theme = 'light',
  onToggleTheme,
}: HeaderProps): React.JSX.Element {
  return (
    <header className="sticky top-0 z-30 bg-[var(--color-background-surface)] border-b border-[var(--color-border)]">
      {/* Vignelli 3-Line CPA Transit Top Ribbon */}
      <div aria-hidden="true" className="h-[3px] w-full transit-tri-ribbon" />

      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-1.5 sm:gap-2">
        {/* Station Emblem & Brand */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] sm:rounded-[12px] bg-[var(--line-pictorial-subtle)] border border-[var(--line-pictorial-border)] flex items-center justify-center shrink-0 overflow-hidden">
            <KittenMascot
              size="sm"
              coat="calico"
              emotion="peeking"
              pawState="resting"
              className="scale-[0.40] sm:scale-[0.44] origin-center"
            />
          </div>
          <div className="min-w-0">
            <h1 className="text-[14px] sm:text-lg font-extrabold tracking-[-0.02em] text-[var(--color-text-primary)] leading-tight truncate">
              Kitten Math
            </h1>
            <p className="hidden sm:block text-xs text-[var(--color-text-secondary)] font-medium leading-snug truncate">
              Singapore CPA ten-frame adventure
            </p>
          </div>
        </div>

        {/* Compact Telemetry & Utility Controls (single-row on mobile and desktop) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Score Pill (tabular fixed min-width prevents CLS) */}
          <div
            data-testid="header-score-pill"
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-full bg-[var(--color-background-subtle)] border border-[var(--color-border)]"
          >
            <span className="text-[11px] sm:text-xs font-semibold text-[var(--color-text-secondary)]">
              Score
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-[var(--color-text-primary)] leading-none min-w-[2.2ch] sm:min-w-[3.2ch] text-right">
              <AnimatedNumber value={score} />
            </span>
          </div>

          {/* Streak Pill (Flame icon always visible + sr-only label on mobile for AT clarity) */}
          <div
            data-testid="header-streak-pill"
            className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-full bg-[var(--color-background-subtle)] border border-[var(--color-border)]"
          >
            <Flame
              aria-hidden="true"
              className={`w-3.5 h-3.5 shrink-0 ${
                streak >= 3
                  ? 'text-[var(--line-express)] fill-current'
                  : 'text-[var(--line-express-text)]'
              }`}
            />
            <span className="sr-only sm:not-sr-only text-xs font-semibold text-[var(--color-text-secondary)]">
              Streak
            </span>
            <span
              className="text-xs sm:text-sm font-extrabold leading-none min-w-[1.2ch] sm:min-w-[1.5ch] text-right"
              style={{ color: 'var(--line-express-text)' }}
            >
              <AnimatedNumber value={streak} />
            </span>
          </div>

          <div aria-hidden="true" className="hidden sm:block h-6 w-px bg-[var(--color-border)] mx-0.5" />

          {/* Audio Toggle — 44x44px touch target, neutral AstryX ink */}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            aria-pressed={isMuted}
            className="w-11 h-11 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-background-surface)] hover:bg-[var(--color-overlay-hover)] active:bg-[var(--color-overlay-pressed)] text-[var(--color-text-primary)] inline-flex items-center justify-center transition-colors duration-150"
          >
            {isMuted ? (
              <VolumeX className="w-[18px] h-[18px] text-[var(--color-error-text)]" aria-hidden="true" />
            ) : (
              <Volume2 className="w-[18px] h-[18px] text-[var(--color-text-primary)]" aria-hidden="true" />
            )}
          </button>

          {/* Theme Mode Toggle — 44x44px touch target */}
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-11 h-11 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-background-surface)] hover:bg-[var(--color-overlay-hover)] active:bg-[var(--color-overlay-pressed)] text-[var(--color-text-primary)] inline-flex items-center justify-center transition-colors duration-150"
            >
              {theme === 'dark' ? (
                <Sun className="w-[18px] h-[18px] text-[var(--color-text-primary)]" aria-hidden="true" />
              ) : (
                <Moon className="w-[18px] h-[18px] text-[var(--color-text-primary)]" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
