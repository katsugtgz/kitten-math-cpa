import React, { useEffect, useRef } from 'react';
import { Flame, X } from 'lucide-react';
import type { GameMode } from '../../state/types';
import { KittenMascot } from '../common/KittenMascot';
import { soundService } from '../../services/sound-service';
import { TRANSIT_LINE_BY_MODE } from '../common/transit-theme';

export interface CelebrationModalProps {
  readonly isOpen: boolean;
  readonly streak: number;
  readonly milestone: 3 | 5 | 10 | null;
  readonly mode?: GameMode;
  readonly onDismiss: () => void;
}

export function CelebrationModal({
  isOpen,
  streak,
  milestone,
  mode = 'pictorial',
  onDismiss,
}: CelebrationModalProps): React.JSX.Element | null {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const continueBtnRef = useRef<HTMLButtonElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    soundService.playCelebrationFanfare();
    continueBtnRef.current?.focus();

    const backdropEl = backdropRef.current;
    const handleBackdropClick = (): void => {
      onDismiss();
    };
    backdropEl?.addEventListener('click', handleBackdropClick);

    const handleGlobalKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = [closeBtnRef.current, continueBtnRef.current].filter(
          (el): el is HTMLButtonElement => el !== null
        );
        if (focusables.length === 0) return;
        const currentIdx = focusables.indexOf(document.activeElement as HTMLButtonElement);
        e.preventDefault();
        const nextIdx = e.shiftKey
          ? (currentIdx - 1 + focusables.length) % focusables.length
          : (currentIdx + 1) % focusables.length;
        focusables[nextIdx].focus();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      backdropEl?.removeEventListener('click', handleBackdropClick);
      window.removeEventListener('keydown', handleGlobalKeyDown);
      const prev = previousFocusRef.current;
      if (
        prev &&
        prev.isConnected &&
        prev !== document.body &&
        prev !== document.documentElement &&
        !prev.hasAttribute('disabled')
      ) {
        prev.focus();
      } else {
        const fallback =
          document.querySelector<HTMLElement>('[data-testid="next-problem-btn"]') ??
          document.querySelector<HTMLElement>('[role="tabpanel"]');
        fallback?.focus?.();
      }
    };
  }, [isOpen, onDismiss]);

  if (!isOpen) return null;

  const activeLine = TRANSIT_LINE_BY_MODE[mode];

  const milestoneTitle =
    milestone === 10
      ? 'Grand mastery milestone!'
      : milestone === 5
        ? 'Super math star! 5 in a row!'
        : 'Awesome streak! 3 in a row!';

  const milestoneDesc =
    milestone === 10
      ? 'You mastered ten-frame math! The kitten is purring with joy.'
      : milestone === 5
        ? 'Your number sense is super sharp!'
        : 'You are on a roll — keep up the fantastic work!';

  return (
    <dialog
      open={isOpen}
      aria-modal="true"
      aria-labelledby="celebration-title"
      aria-describedby="celebration-desc"
      data-testid="celebration-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--color-overlay)] backdrop-blur-sm animate-fade-in w-full h-full border-none max-w-none max-h-none m-0"
    >
      {/* Backdrop Dismiss Layer (non-interactive element so AT/keyboard see only explicit Close & Continue controls) */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        data-testid="celebration-backdrop"
        className="fixed inset-0 w-full h-full bg-transparent cursor-default"
      />

      <div className="relative z-10 bg-[var(--color-background-surface)] border border-[var(--color-border-strong)] rounded-[20px] max-w-md w-full max-h-[calc(100dvh-2rem)] overflow-y-auto shadow-high animate-[spring-pop_300ms_var(--ease-spring-pop)]">
        {/* Visible 44x44px Close Affordance (concentric: R_outer 20px = R_inner 10px + inset 10px) */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={() => {
            soundService.playButtonClick();
            onDismiss();
          }}
          aria-label="Close celebration modal"
          className="absolute top-2.5 right-2.5 z-20 w-11 h-11 rounded-[10px] bg-[var(--color-background-subtle)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-overlay-hover)] inline-flex items-center justify-center transition-colors duration-150"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="p-6 sm:p-8 flex flex-col items-center text-center relative">
          {/* Vignelli Transit-Line Geometric Confetti (45-deg line bars + station roundels) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 380 148"
            className="pointer-events-none absolute top-3 inset-x-0 w-full h-36 opacity-90"
          >
            {/* Left transit route ribbons & roundels */}
            <line
              x1="28"
              y1="38"
              x2="66"
              y2="22"
              stroke="var(--line-concrete-solid)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle
              cx="66"
              cy="22"
              r="7"
              fill="var(--color-background-surface)"
              stroke="var(--line-concrete-solid)"
              strokeWidth="3.5"
            />
            <line
              x1="22"
              y1="96"
              x2="58"
              y2="78"
              stroke="var(--line-pictorial-solid)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="80" cy="60" r="5" fill="var(--line-express-solid)" />
            <rect
              x="44"
              y="112"
              width="12"
              height="12"
              rx="3"
              transform="rotate(24 50 118)"
              fill="var(--line-abstract-solid)"
            />

            {/* Right transit route ribbons & roundels */}
            <line
              x1="312"
              y1="72"
              x2="352"
              y2="56"
              stroke="var(--line-abstract-solid)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle
              cx="312"
              cy="72"
              r="7"
              fill="var(--color-background-surface)"
              stroke="var(--line-abstract-solid)"
              strokeWidth="3.5"
            />
            <line
              x1="316"
              y1="112"
              x2="354"
              y2="98"
              stroke="var(--line-express-solid)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="298" cy="36" r="5" fill="var(--line-pictorial-solid)" />
            <rect
              x="318"
              y="18"
              width="10"
              height="10"
              rx="2.5"
              transform="rotate(-18 323 23)"
              fill="var(--line-concrete-solid)"
            />
          </svg>

          {/* Cheering Mascot with Spacious Top Clearance */}
          <div className="pt-2 pb-1 relative z-10">
            <KittenMascot
              coat="calico"
              emotion="cheering"
              pawState="both-raised"
              size="lg"
              speechBubble="You did it! Hooray!"
            />
          </div>

          {/* Headline */}
          <h2
            id="celebration-title"
            className="text-xl sm:text-2xl font-extrabold tracking-[-0.02em] text-[var(--color-text-primary)] leading-snug mt-2"
          >
            {milestoneTitle}
          </h2>

          {/* Single Distinct Express Streak Chip */}
          <div
            className="my-3 px-3.5 py-1 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 border"
            style={{
              backgroundColor: 'var(--line-express-subtle)',
              borderColor: 'var(--line-express-border)',
              color: 'var(--line-express-text)',
            }}
          >
            <Flame className="w-4 h-4 fill-current" aria-hidden="true" />
            <span className="num-tabular">{streak} problem streak</span>
          </div>

          <p
            id="celebration-desc"
            className="text-sm text-[var(--color-text-secondary)] mb-6 leading-relaxed max-w-xs"
          >
            {milestoneDesc}
          </p>

          {/* Active Line Primary Pill CTA (AA/AAA verified solid + onSolid) */}
          <button
            ref={continueBtnRef}
            type="button"
            onClick={() => {
              soundService.playButtonClick();
              onDismiss();
            }}
            className="w-full min-h-[48px] py-3 px-6 rounded-full font-bold text-sm sm:text-base shadow-med transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.98] cursor-pointer"
            style={{
              backgroundColor: activeLine.solidVar,
              color: activeLine.onSolidVar,
            }}
          >
            Continue playing
          </button>
        </div>
      </div>
    </dialog>
  );
}
