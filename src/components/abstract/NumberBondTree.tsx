import React from 'react';

export interface NumberBondTreeProps {
  readonly whole: number;
  readonly partA: number;
  readonly partB: number;
  readonly missing: 'whole' | 'partA' | 'partB';
  readonly currentInput: string;
  readonly isCorrect?: boolean | null;
  readonly className?: string;
}

export function NumberBondTree({
  whole,
  partA,
  partB,
  missing,
  currentInput,
  isCorrect = null,
  className = '',
}: NumberBondTreeProps): React.JSX.Element {
  const isWholeMissing = missing === 'whole';
  const isPartAMissing = missing === 'partA';
  const isPartBMissing = missing === 'partB';

  const getNodeContent = (isMissing: boolean, val: number): string => {
    if (!isMissing) return String(val);
    return currentInput !== '' ? currentInput : '?';
  };

  const getNodeStyle = (
    isMissing: boolean,
    isWhole: boolean
  ): { className: string; style?: React.CSSProperties } => {
    if (!isMissing) {
      return {
        className:
          'bg-[var(--color-background-surface)] text-[var(--color-text-primary)] shadow-low',
        style: {
          borderColor: isWhole ? 'var(--line-abstract-solid)' : 'var(--color-border-strong)',
        },
      };
    }
    if (isCorrect === true) {
      return {
        className: 'shadow-med',
        style: {
          backgroundColor: 'var(--color-success-subtle)',
          borderColor: 'var(--color-success-solid)',
          color: 'var(--color-success-text)',
          boxShadow: '0 0 0 4px var(--color-success-border)',
        },
      };
    }
    if (isCorrect === false) {
      return {
        className: 'shadow-med',
        style: {
          backgroundColor: 'var(--color-error-subtle)',
          borderColor: 'var(--color-error-solid)',
          color: 'var(--color-error-text)',
          boxShadow: '0 0 0 4px var(--color-error-border)',
        },
      };
    }
    return {
      className: 'animate-station-pulse shadow-med',
      style: {
        backgroundColor: 'var(--line-abstract-subtle)',
        borderColor: 'var(--line-abstract-solid)',
        color: 'var(--line-abstract-text)',
      },
    };
  };

  const wholeStyle = getNodeStyle(isWholeMissing, true);
  const partAStyle = getNodeStyle(isPartAMissing, false);
  const partBStyle = getNodeStyle(isPartBMissing, false);

  return (
    <div
      role="region"
      aria-label="Singapore Number Bond Tree"
      data-testid="number-bond-tree"
      className={`astryx-well relative flex flex-col items-center justify-center select-none w-full max-w-[340px] md:h-[314px] mx-auto py-2 sm:py-5 px-3 sm:px-4 ${className}`}
    >
      {/* Whole Hub Station */}
      <div className="flex flex-col items-center z-10">
        <span
          className="text-xs font-bold px-2.5 py-0.5 rounded-full border mb-1 sm:mb-2"
          style={{
            backgroundColor: 'var(--line-abstract-subtle)',
            borderColor: 'var(--line-abstract-border)',
            color: 'var(--line-abstract-text)',
          }}
        >
          Whole
        </span>
        <div
          role={isWholeMissing ? 'status' : 'group'}
          aria-live={isWholeMissing ? 'polite' : undefined}
          aria-label={`Whole circle: ${getNodeContent(isWholeMissing, whole)}`}
          className={`w-[64px] h-[64px] sm:w-[84px] sm:h-[84px] rounded-full border-[3px] flex items-center justify-center num-tabular font-extrabold text-2xl sm:text-3xl transition-[color,background-color,border-color,box-shadow] duration-150 ${wholeStyle.className}`}
          style={wholeStyle.style}
        >
          {getNodeContent(isWholeMissing, whole)}
        </div>
      </div>

      {/* Vignelli Octilinear 45-degree/90-degree Unified Line-A Transit Rails (exact 1/6 & 5/6 lock on all widths) */}
      <svg
        className="w-[228px] sm:w-[264px] h-[30px] sm:h-[48px] pointer-events-none z-0 overflow-visible"
        viewBox="0 0 264 48"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M 132 0 L 132 16 L 62 16 L 44 34 L 44 48"
          fill="none"
          stroke="var(--line-abstract-solid)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 132 0 L 132 16 L 202 16 L 220 34 L 220 48"
          fill="none"
          stroke="var(--line-abstract-solid)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Part A & Part B Stations (Pure Singapore Number-Bond Notation) */}
      <div className="flex items-start justify-between w-[228px] sm:w-[264px] z-10">
        <div className="w-[76px] sm:w-[88px] flex flex-col items-center gap-1 sm:gap-2">
          <div
            role={isPartAMissing ? 'status' : 'group'}
            aria-live={isPartAMissing ? 'polite' : undefined}
            aria-label={`Part A circle: ${getNodeContent(isPartAMissing, partA)}`}
            className={`w-[58px] h-[58px] sm:w-[76px] sm:h-[76px] rounded-full border-[2.5px] flex items-center justify-center num-tabular font-extrabold text-xl sm:text-2xl transition-[color,background-color,border-color,box-shadow] duration-150 ${partAStyle.className}`}
            style={partAStyle.style}
          >
            {getNodeContent(isPartAMissing, partA)}
          </div>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--color-background-surface)] border border-[var(--color-hairline)] text-[var(--color-text-secondary)]">
            Part A
          </span>
        </div>

        <div className="w-[76px] sm:w-[88px] flex flex-col items-center gap-1 sm:gap-2">
          <div
            role={isPartBMissing ? 'status' : 'group'}
            aria-live={isPartBMissing ? 'polite' : undefined}
            aria-label={`Part B circle: ${getNodeContent(isPartBMissing, partB)}`}
            className={`w-[58px] h-[58px] sm:w-[76px] sm:h-[76px] rounded-full border-[2.5px] flex items-center justify-center num-tabular font-extrabold text-xl sm:text-2xl transition-[color,background-color,border-color,box-shadow] duration-150 ${partBStyle.className}`}
            style={partBStyle.style}
          >
            {getNodeContent(isPartBMissing, partB)}
          </div>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--color-background-surface)] border border-[var(--color-hairline)] text-[var(--color-text-secondary)]">
            Part B
          </span>
        </div>
      </div>
    </div>
  );
}
