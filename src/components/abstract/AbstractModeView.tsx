import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Lightbulb, RotateCcw } from 'lucide-react';
import type { GameState, GameAction, StageLevel } from '../../state/types';
import type { NumberBondProblem, EquationProblem } from '../../domain/types';
import { KittenMascot } from '../common/KittenMascot';
import { NumberBondTree } from './NumberBondTree';
import { EquationDisplay } from './EquationDisplay';
import { VirtualKeypad } from './VirtualKeypad';
import { soundService } from '../../services/sound-service';
import { ModeStationHeader } from '../common/ModeStationHeader';
import type { MascotEmotion, MascotPawState } from '../common/KittenMascot';

export interface AbstractModeViewProps {
  readonly state: GameState;
  readonly dispatch: React.Dispatch<GameAction>;
}

function getAbstractHeaderCopy(problem: GameState['activeProblem']): {
  badge: string;
  title: string;
  subtitle: string;
  success: string;
  wrong: string;
} {
  if (problem && 'whole' in problem) {
    const bond = problem as NumberBondProblem;
    const isWholeMissing = bond.missing === 'whole';
    return {
      badge: 'Line A · Number bonds',
      title: isWholeMissing ? 'Find the missing whole!' : 'Find the missing part!',
      subtitle: 'Two parts join together to make the whole.',
      success: 'Bravo! Number bond complete!',
      wrong: 'Try reviewing the parts of the number.',
    };
  }
  return {
    badge: 'Line A · Equations',
    title: 'Solve the equation!',
    subtitle: 'Find the missing number using your ten-frame knowledge.',
    success: 'Bravo! Correct equation!',
    wrong: 'Try breaking the number across 10.',
  };
}

function getAbstractHint(stage: StageLevel, problem: GameState['activeProblem']): string {
  if (problem && 'whole' in problem) {
    const bond = problem as NumberBondProblem;
    if (bond.missing === 'whole') {
      if (stage === 1) {
        return 'Hint: Put the two parts together — count on from one part to add the other.';
      }
      if (stage === 2) {
        return 'Hint: Join both parts together — how many counters fill the whole ten-frame?';
      }
      return 'Hint: Combine 10 and the extra ones to build the whole teen number.';
    }
    if (stage === 1) {
      return 'Hint: Count on from the given part to reach the whole.';
    }
    if (stage === 2) {
      return 'Hint: Think of making ten! What number pairs with this part to make 10?';
    }
    return 'Hint: Split the whole into 10 and the leftover ones.';
  }

  if (problem && 'operator' in problem) {
    const eq = problem as EquationProblem;
    if (eq.operator === '-' && eq.missing === 'operand1') {
      return 'Hint: Add the two numbers across 10 to find the starting number.';
    }
    return eq.operator === '-'
      ? 'Hint: Subtract down to 10 first, then take away the remaining ones.'
      : 'Hint: Make 10 first, then add the leftover ones to bridge across 10.';
  }

  return 'Hint: Think of making ten to find the missing number.';
}

function getMascotDetails(
  isAnswered: boolean,
  isCorrect: boolean
): { emotion: MascotEmotion; pawState: MascotPawState; speech: string } {
  if (!isAnswered) {
    return { emotion: 'peeking', pawState: 'waving', speech: 'What number is missing?' };
  }
  if (isCorrect) {
    return { emotion: 'cheering', pawState: 'both-raised', speech: 'Awesome math wizard!' };
  }
  return { emotion: 'thinking', pawState: 'resting', speech: 'Keep trying! You got this!' };
}

function renderProblem(
  problem: GameState['activeProblem'],
  currentInput: string,
  isAnswered: boolean,
  isCorrect: boolean
): React.JSX.Element | null {
  if (!problem) return null;

  if ('whole' in problem) {
    const bond = problem as NumberBondProblem;
    return (
      <NumberBondTree
        whole={bond.whole}
        partA={bond.partA}
        partB={bond.partB}
        missing={bond.missing}
        currentInput={currentInput}
        isCorrect={isAnswered ? isCorrect : null}
      />
    );
  }

  if ('operator' in problem) {
    const eq = problem as EquationProblem;
    return (
      <EquationDisplay
        problem={eq}
        currentInput={currentInput}
        isCorrect={isAnswered ? isCorrect : null}
      />
    );
  }

  return null;
}

export function AbstractModeView({
  state,
  dispatch,
}: AbstractModeViewProps): React.JSX.Element {
  const [currentInput, setCurrentInput] = useState<string>('');
  const [isRetrying, setIsRetrying] = useState<boolean>(false);
  const justTypedDigitRef = useRef<boolean>(false);

  const activeProblem = state.activeProblem;
  const isAnswered = state.lastAnswerFeedback !== null;
  const isCorrect = state.lastAnswerFeedback === 'correct';
  const isWrongVisible = isAnswered && !isCorrect && !isRetrying;

  const headerCopy = getAbstractHeaderCopy(activeProblem);
  const mascot = getMascotDetails(isAnswered && !isRetrying, isCorrect);
  const stageHint = getAbstractHint(state.stage, activeProblem);

  const handleDigit = useCallback(
    (digit: number): void => {
      if (isCorrect) return;
      if (state.lastAnswerFeedback === 'incorrect' && !isRetrying) {
        setIsRetrying(true);
        setCurrentInput(String(digit));
        return;
      }
      setCurrentInput((prev) => (prev.length < 3 ? prev + String(digit) : prev));
    },
    [isCorrect, state.lastAnswerFeedback, isRetrying]
  );

  const handleDelete = useCallback((): void => {
    if (isCorrect) return;
    if (state.lastAnswerFeedback === 'incorrect' && !isRetrying) {
      setIsRetrying(true);
      setCurrentInput('');
      return;
    }
    setCurrentInput((prev) => prev.slice(0, -1));
  }, [isCorrect, state.lastAnswerFeedback, isRetrying]);

  const handleSubmit = useCallback((): void => {
    if (isCorrect || currentInput === '' || !activeProblem) return;
    const num = Number(currentInput);
    const expected = (activeProblem as { answer?: number }).answer;

    if (expected !== undefined) {
      if (num === expected) {
        soundService.playCorrect(state.streak + 1);
      } else {
        soundService.playTryAgain();
      }
    }

    justTypedDigitRef.current = false;
    setIsRetrying(false);
    dispatch({ type: 'SUBMIT_ANSWER', answer: num });
  }, [isCorrect, currentInput, activeProblem, state.streak, dispatch]);

  const handleRetry = (): void => {
    soundService.playButtonClick();
    justTypedDigitRef.current = false;
    setIsRetrying(true);
    setCurrentInput('');
  };

  const handleNextProblem = (): void => {
    soundService.playCardFlip();
    justTypedDigitRef.current = false;
    setIsRetrying(false);
    setCurrentInput('');
    dispatch({ type: 'NEXT_PROBLEM' });
  };

  useEffect(() => {
    const handleFocusIn = (): void => {
      justTypedDigitRef.current = false;
    };

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (state.isCelebrating || isCorrect) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key >= '0' && e.key <= '9') {
        justTypedDigitRef.current = true;
        handleDigit(Number(e.key));
      } else if (e.key === 'Backspace') {
        justTypedDigitRef.current = true;
        handleDelete();
      } else if (e.key === 'Enter' && currentInput !== '') {
        const isInteractiveTarget =
          e.target instanceof HTMLElement &&
          e.target.closest('button, a[href], [role="tab"], dialog') !== null;
        if (justTypedDigitRef.current || !isInteractiveTarget) {
          e.preventDefault();
          handleSubmit();
        }
      }
    };

    document.addEventListener('focusin', handleFocusIn);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleDigit, handleDelete, handleSubmit, currentInput, isCorrect, state.isCelebrating]);

  return (
    <div
      data-testid="abstract-mode-view"
      className="w-full astryx-card-elevated overflow-hidden"
    >
      <ModeStationHeader
        mode="abstract"
        badgeText={headerCopy.badge}
        title={headerCopy.title}
        subtitle={headerCopy.subtitle}
      />

      {/* Symmetrically Centered, Constant-Height 2-Column Workspace (0px Bond<->Equation & Well<->Keypad delta) */}
      <div className="px-3.5 sm:px-6 py-2 sm:py-6">
        <div className="grid grid-cols-1 md:grid-cols-[340px_300px] justify-center justify-items-center md:justify-items-stretch gap-y-2.5 sm:gap-y-3.5 md:gap-x-10">
          {/* Row 1, Col 1: Compact Mascot with Speech Tail */}
          <div className="md:col-start-1 md:row-start-1 flex items-center justify-center gap-3">
            <KittenMascot
              coat="calico"
              emotion={mascot.emotion}
              pawState={mascot.pawState}
              size="sm"
              className="scale-[0.76] sm:scale-100 -my-3 sm:my-0 origin-center"
            />
            <div
              role="status"
              className="relative px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-2xl bg-[var(--color-background-subtle)] border border-[var(--color-border)] text-xs sm:text-sm font-semibold text-[var(--color-text-primary)] leading-snug"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[5px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-[var(--color-background-subtle)] border-l border-b border-[var(--color-border)]"
              />
              <span className="relative z-10">{mascot.speech}</span>
            </div>
          </div>

          {/* Row 2, Col 1: Bond / Equation Schematic Well (exact 314px lock on md+) */}
          <div className="w-full max-w-[340px] md:col-start-1 md:row-start-2 flex justify-center">
            {renderProblem(activeProblem, currentInput, isAnswered && !isRetrying, isCorrect)}
          </div>

          {/* Row 2, Col 2: Interactive Keypad Console (top & bottom flush with well on md+; full 340px width on mobile) */}
          <div className="w-full max-w-[340px] md:max-w-[300px] md:col-start-2 md:row-start-2 flex flex-col items-center justify-start gap-2.5">
            {isCorrect ? (
              <div className="flex flex-col items-center justify-center gap-4 animate-fade-in w-full min-h-[268px] md:h-[314px] astryx-well p-5 text-center">
                <div
                  role="status"
                  className="text-sm font-bold px-4 py-3 rounded-[10px] flex items-center justify-center gap-2 w-full border"
                  style={{
                    backgroundColor: 'var(--color-success-subtle)',
                    borderColor: 'var(--color-success-border)',
                    color: 'var(--color-success-text)',
                  }}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{headerCopy.success}</span>
                </div>

                <button
                  type="button"
                  data-testid="next-problem-btn"
                  onClick={handleNextProblem}
                  className="w-full min-h-[48px] py-3 px-5 rounded-full font-bold text-sm sm:text-base shadow-med inline-flex items-center justify-center gap-2 transition-opacity duration-150 hover:opacity-90 active:scale-[0.98]"
                  style={{
                    backgroundColor: 'var(--line-abstract-solid)',
                    color: 'var(--color-on-solid)',
                  }}
                >
                  <span>Next problem</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2.5 w-full">
                {/* Keypad stays pinned at exact well top & bottom Y — never shoved on wrong answer */}
                <VirtualKeypad
                  onDigit={handleDigit}
                  onDelete={handleDelete}
                  onSubmit={handleSubmit}
                  disabled={isCorrect}
                  className="md:h-[314px]"
                />

                {isWrongVisible && (
                  <div className="flex flex-col gap-2 w-full animate-fade-in">
                    <div
                      role="status"
                      className="px-3 py-2 rounded-[10px] flex flex-col gap-1 border"
                      style={{
                        backgroundColor: 'var(--color-error-subtle)',
                        borderColor: 'var(--color-error-border)',
                        color: 'var(--color-error-text)',
                      }}
                    >
                      <div className="text-xs font-bold flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{headerCopy.wrong}</span>
                      </div>
                      {state.scaffoldActive && (
                        <div className="text-xs font-semibold flex items-start gap-1.5 pt-1 border-t border-[var(--color-error-border)]">
                          <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{stageHint}</span>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 w-full">
                      <button
                        type="button"
                        onClick={handleRetry}
                        className="min-h-[44px] py-2 px-3 rounded-full font-bold text-xs shadow-low inline-flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90 active:scale-95"
                        style={{
                          backgroundColor: 'var(--line-express-solid)',
                          color: 'var(--color-on-solid)',
                        }}
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Try again</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleNextProblem}
                        className="min-h-[44px] py-2 px-3 rounded-full font-bold text-xs shadow-low inline-flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90 active:scale-95"
                        style={{
                          backgroundColor: 'var(--line-abstract-solid)',
                          color: 'var(--color-on-solid)',
                        }}
                      >
                        <span>Next problem</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
