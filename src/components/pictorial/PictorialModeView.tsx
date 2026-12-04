import React, { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Lightbulb, RotateCcw } from 'lucide-react';
import type { GameState, GameAction, StageLevel } from '../../state/types';
import type { SubitizeProblem } from '../../domain/types';
import { KittenCard } from './KittenCard';
import { soundService } from '../../services/sound-service';
import { ModeStationHeader } from '../common/ModeStationHeader';
import type { MascotEmotion, MascotPawState } from '../common/KittenMascot';

export interface PictorialModeViewProps {
  readonly state: GameState;
  readonly dispatch: React.Dispatch<GameAction>;
}

function getPictorialHint(stage: StageLevel): string {
  if (stage === 1) {
    return 'Hint: Count each counter in the top row — how many do you see?';
  }
  if (stage === 2) {
    return 'Hint: Look at the full row of 5, then count on to find the total.';
  }
  return 'Hint: Think of making ten! Start with the full ten-frame, then count the extra ones.';
}

function getOptionAppearance(
  opt: number,
  selectedAnswer: number | null,
  targetCount: number,
  isAnswered: boolean,
  isCorrect: boolean
): { className: string; style?: React.CSSProperties } {
  if (!isAnswered) {
    return {
      className:
        'bg-[var(--color-background-surface)] text-[var(--color-text-primary)] border border-[var(--color-border-strong)] hover:border-[var(--line-pictorial-solid)] hover:bg-[var(--line-pictorial-subtle)] shadow-low',
    };
  }
  if (isCorrect && opt === targetCount) {
    return {
      className: 'border-2 shadow-med',
      style: {
        backgroundColor: 'var(--color-success-solid)',
        borderColor: 'var(--color-success-solid)',
        color: 'var(--color-on-solid)',
      },
    };
  }
  if (selectedAnswer === opt && !isCorrect) {
    // Calm surface + crisp red outline (friendly, AAA contrast, non-alarmist)
    return {
      className: 'bg-[var(--color-background-surface)] border-2 shadow-low',
      style: {
        borderColor: 'var(--color-error-solid)',
        color: 'var(--color-error-text)',
      },
    };
  }
  if (isCorrect) {
    return {
      className:
        'bg-[var(--color-background-subtle)] text-[var(--color-text-secondary)] border border-[var(--color-border)]',
    };
  }
  return {
    className:
      'bg-[var(--color-background-surface)] text-[var(--color-text-primary)] border border-[var(--color-border-strong)] hover:border-[var(--line-pictorial-solid)] hover:bg-[var(--line-pictorial-subtle)] shadow-low',
  };
}

function getMascotProps(
  isAnswered: boolean,
  isCorrect: boolean
): { emotion: MascotEmotion; pawState: MascotPawState } {
  if (!isAnswered) {
    return { emotion: 'peeking', pawState: 'waving' };
  }
  if (isCorrect) {
    return { emotion: 'cheering', pawState: 'both-raised' };
  }
  return { emotion: 'thinking', pawState: 'resting' };
}

export function PictorialModeView({
  state,
  dispatch,
}: PictorialModeViewProps): React.JSX.Element {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isRetrying, setIsRetrying] = useState<boolean>(false);

  const activeProblem = state.activeProblem as SubitizeProblem | null;
  const isAnswered = state.lastAnswerFeedback !== null;
  const isCorrect = state.lastAnswerFeedback === 'correct';
  const isFeedbackVisible = isAnswered && !isRetrying;

  const mascot = getMascotProps(isFeedbackVisible, isCorrect);
  const stageHint = getPictorialHint(state.stage);

  const handleSelectOption = (option: number): void => {
    if (isCorrect) return;
    setIsRetrying(false);
    setSelectedAnswer(option);

    if (activeProblem) {
      if (option === activeProblem.targetCount) {
        soundService.playCorrect(state.streak + 1);
      } else {
        soundService.playTryAgain();
      }
    }

    dispatch({ type: 'SUBMIT_ANSWER', answer: option });
  };

  const handleRetry = (): void => {
    soundService.playButtonClick();
    setIsRetrying(true);
    setSelectedAnswer(null);
  };

  const handleNextProblem = (): void => {
    soundService.playCardFlip();
    setIsRetrying(false);
    setSelectedAnswer(null);
    dispatch({ type: 'NEXT_PROBLEM' });
  };

  return (
    <div
      data-testid="pictorial-mode-view"
      className="w-full astryx-card-elevated overflow-hidden"
    >
      <ModeStationHeader
        mode="pictorial"
        badgeText="Line P · Pictorial flash cards"
        title="How many counters does the kitten see?"
        subtitle="Spot the pattern quickly without counting one by one!"
      />

      {/* Symmetrically Centered 2-Column Workspace (Zero CLS across Default, Correct & Wrong+Hint) */}
      <div className="px-3.5 sm:px-6 py-3.5 sm:py-6">
        <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-4 sm:gap-6 lg:gap-10">
          {/* Left: Kitten Flash Card (top-aligned cleanly with answer deck) */}
          <div className="w-full lg:w-[320px] flex justify-center shrink-0">
            <KittenCard
              grid={activeProblem?.grid ?? state.grid}
              coat="calico"
              emotion={mascot.emotion}
              pawState={mascot.pawState}
            />
          </div>

          {/* Right: Top-Aligned Answer Deck with Single Unified Zero-CLS Feedback Slot */}
          <div className="w-full max-w-[348px] lg:w-[348px] flex flex-col gap-3 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-bold text-[var(--color-text-primary)]">
                Choose the count
              </span>
              <span className="text-xs font-semibold num-tabular text-[var(--color-text-secondary)]">
                Stage {state.stage}
              </span>
            </div>

            {activeProblem && (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {activeProblem.options.map((opt) => {
                  const appearance = getOptionAppearance(
                    opt,
                    isRetrying ? null : selectedAnswer,
                    activeProblem.targetCount,
                    isFeedbackVisible,
                    isCorrect
                  );
                  return (
                    <button
                      key={`subitize-opt-${opt}`}
                      type="button"
                      aria-label={`Select ${opt} counters`}
                      disabled={isCorrect}
                      onClick={() => handleSelectOption(opt)}
                      className={`min-h-[60px] sm:min-h-[76px] rounded-[10px] text-2xl sm:text-3xl num-tabular font-extrabold transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.97] flex items-center justify-center ${appearance.className}`}
                      style={appearance.style}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Reserved Fixed-Height Feedback & CTA Container (Zero CLS across 03, 07b, 07d) */}
            <div className="min-h-[180px] sm:min-h-[156px] flex flex-col justify-start gap-2.5">
              {isFeedbackVisible ? (
                <div className="flex flex-col gap-2.5 animate-fade-in">
                  {isCorrect ? (
                    <>
                      <div
                        role="status"
                        className="text-xs sm:text-sm font-bold px-3.5 py-2.5 rounded-[10px] flex items-center gap-2 border"
                        style={{
                          backgroundColor: 'var(--color-success-subtle)',
                          borderColor: 'var(--color-success-border)',
                          color: 'var(--color-success-text)',
                        }}
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Excellent! Count is {activeProblem?.targetCount}!</span>
                      </div>

                      <button
                        type="button"
                        data-testid="next-problem-btn"
                        onClick={handleNextProblem}
                        className="w-full min-h-[46px] py-2.5 px-5 rounded-full font-bold text-sm shadow-med inline-flex items-center justify-center gap-2 transition-opacity duration-150 hover:opacity-90 active:scale-[0.98]"
                        style={{
                          backgroundColor: 'var(--line-pictorial-solid)',
                          color: 'var(--color-on-solid)',
                        }}
                      >
                        <span>Next flash card</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </>
                  ) : (
                    <>
                      {/* Single Unified Cause-First Error + Stage-Aware Hint Card */}
                      <div
                        role="status"
                        className="px-3 py-2 rounded-[10px] flex flex-col gap-1 border"
                        style={{
                          backgroundColor: 'var(--color-error-subtle)',
                          borderColor: 'var(--color-error-border)',
                          color: 'var(--color-error-text)',
                        }}
                      >
                        <div className="text-xs sm:text-sm font-bold flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Not quite! Look closely at the pattern.</span>
                        </div>
                        {state.scaffoldActive && (
                          <div className="text-xs font-semibold flex items-start gap-1.5 pt-1 border-t border-[var(--color-error-border)]">
                            <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{stageHint}</span>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={handleRetry}
                        className="w-full min-h-[46px] py-2.5 px-5 rounded-full font-bold text-sm shadow-low inline-flex items-center justify-center gap-2 transition-opacity duration-150 hover:opacity-90 active:scale-[0.98]"
                        style={{
                          backgroundColor: 'var(--line-pictorial-solid)',
                          color: 'var(--color-on-solid)',
                        }}
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                        <span>Try again</span>
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <p className="text-xs text-[var(--color-text-secondary)] font-medium pt-1">
                  Tap the number that matches the counters on the card.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
