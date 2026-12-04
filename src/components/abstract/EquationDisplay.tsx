import React from 'react';
import type { EquationProblem } from '../../domain/types';

export interface EquationDisplayProps {
  readonly problem: EquationProblem;
  readonly currentInput: string;
  readonly isCorrect?: boolean | null;
  readonly className?: string;
}

export function EquationDisplay({
  problem,
  currentInput,
  isCorrect = null,
  className = '',
}: EquationDisplayProps): React.JSX.Element {
  const isOp1Missing = problem.missing === 'operand1';
  const isOp2Missing = problem.missing === 'operand2';
  const isResMissing = problem.missing === 'result';

  const displayOperator = problem.operator === '-' ? '−' : problem.operator;
  const operatorAriaLabel = problem.operator === '-' ? 'minus' : 'plus';

  const renderSlot = (isMissing: boolean, value: number, slotName: string): React.JSX.Element => {
    if (!isMissing) {
      return (
        <span
          role="group"
          aria-label={`${slotName}: ${value}`}
          className="relative z-10 w-12 h-12 sm:w-[70px] sm:h-[70px] bg-[var(--color-background-surface)] border border-[var(--color-border-strong)] rounded-[12px] flex items-center justify-center num-tabular font-extrabold text-xl sm:text-3xl text-[var(--color-text-primary)] shadow-low"
        >
          {value}
        </span>
      );
    }

    let slotStyle: React.CSSProperties = {
      backgroundColor: 'var(--line-abstract-subtle)',
      borderColor: 'var(--line-abstract-solid)',
      color: 'var(--line-abstract-text)',
    };
    let extraClass = 'animate-station-pulse';

    if (isCorrect === true) {
      slotStyle = {
        backgroundColor: 'var(--color-success-subtle)',
        borderColor: 'var(--color-success-solid)',
        color: 'var(--color-success-text)',
        boxShadow: '0 0 0 4px var(--color-success-border)',
      };
      extraClass = '';
    } else if (isCorrect === false) {
      slotStyle = {
        backgroundColor: 'var(--color-error-subtle)',
        borderColor: 'var(--color-error-solid)',
        color: 'var(--color-error-text)',
        boxShadow: '0 0 0 4px var(--color-error-border)',
      };
      extraClass = '';
    }

    const displayValue = currentInput !== '' ? currentInput : '?';

    return (
      <span
        role="status"
        aria-live="polite"
        aria-label={`Missing ${slotName}: ${displayValue}`}
        className={`relative z-10 w-12 h-12 sm:w-[70px] sm:h-[70px] border-2 rounded-[12px] flex items-center justify-center num-tabular font-extrabold text-xl sm:text-3xl shadow-med transition-[color,background-color,border-color,box-shadow] duration-150 ${extraClass}`}
        style={slotStyle}
      >
        {displayValue}
      </span>
    );
  };

  return (
    <div
      role="region"
      aria-label="Equation Display"
      data-testid="equation-display"
      className={`astryx-well w-full max-w-[340px] md:h-[314px] px-3 py-6 sm:px-5 sm:py-8 flex flex-col items-center justify-center gap-5 ${className}`}
    >
      <span
        className="text-xs font-bold px-2.5 py-0.5 rounded-full border"
        style={{
          backgroundColor: 'var(--line-abstract-subtle)',
          borderColor: 'var(--line-abstract-border)',
          color: 'var(--line-abstract-text)',
        }}
      >
        {problem.operator === '-' ? 'Bridging subtraction' : 'Bridging addition'}
      </span>

      <div className="relative flex items-center justify-center gap-1.5 sm:gap-2.5 w-full">
        {/* Transit Equation Rail cleanly anchored strictly between outer tile centers */}
        <div
          aria-hidden="true"
          className="absolute left-10 right-10 sm:left-10 sm:right-10 top-1/2 -translate-y-1/2 h-[3px] rounded-full opacity-55"
          style={{ backgroundColor: 'var(--line-abstract-solid)' }}
        />

        {renderSlot(isOp1Missing, problem.operand1, 'first operand')}
        <span
          role="img"
          aria-label={operatorAriaLabel}
          className="relative z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[var(--color-background-surface)] border border-[var(--color-border-strong)] flex items-center justify-center text-xl sm:text-2xl font-bold leading-none text-[var(--color-text-primary)] select-none shadow-low"
        >
          {displayOperator}
        </span>
        {renderSlot(isOp2Missing, problem.operand2, 'second operand')}
        <span
          role="img"
          aria-label="equals"
          className="relative z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[var(--color-background-surface)] border border-[var(--color-border-strong)] flex items-center justify-center text-xl sm:text-2xl font-bold leading-none text-[var(--color-text-primary)] select-none shadow-low"
        >
          =
        </span>
        {renderSlot(isResMissing, problem.result, 'result')}
      </div>

      <p className="text-xs font-medium text-[var(--color-text-secondary)]">
        Use 10 as your stepping stone
      </p>
    </div>
  );
}
