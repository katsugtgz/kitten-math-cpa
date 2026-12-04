import React, { useCallback, useEffect, useReducer, useState } from 'react';
import { createInitialState, gameReducer } from './state/game-reducer';
import type { CounterColor, GameMode, StageLevel } from './state/types';
import { soundService } from './services/sound-service';
import { applyTheme, getInitialTheme, type ThemeMode } from './services/theme-service';
import { Header } from './components/hud/Header';
import { StageSelector } from './components/hud/StageSelector';
import { ScoreBar } from './components/hud/ScoreBar';
import { CelebrationModal } from './components/hud/CelebrationModal';
import { InstallBanner } from './components/pwa/InstallBanner';
import { ConcreteModeView } from './components/concrete/ConcreteModeView';
import { PictorialModeView } from './components/pictorial/PictorialModeView';
import { AbstractModeView } from './components/abstract/AbstractModeView';

export default function App(): React.JSX.Element {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);
  const [selectedColor, setSelectedColor] = useState<CounterColor>('red');
  const [isMuted, setIsMuted] = useState<boolean>(() => soundService.getMuted());
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const handleToggleMute = (): void => {
    const next = !isMuted;
    soundService.setMuted(next);
    setIsMuted(next);
  };

  const handleToggleTheme = (): void => {
    soundService.playButtonClick();
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleModeChange = (mode: GameMode): void => {
    dispatch({ type: 'SET_MODE', mode });
  };

  const handleStageChange = (stage: StageLevel): void => {
    dispatch({ type: 'SET_STAGE', stage });
  };

  const handleDismissCelebration = useCallback((): void => {
    dispatch({ type: 'DISMISS_CELEBRATION' });
  }, []);

  return (
    <div
      data-testid="app-root"
      className="min-h-screen transit-map-canvas text-[var(--color-text-primary)] flex flex-col font-sans"
    >
      <a
        href="#main-workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-[10px] focus:bg-[var(--color-background-inverted)] focus:text-[var(--color-text-on-inverted)] focus:font-semibold focus:text-sm focus:shadow-med"
      >
        Skip to math workspace
      </a>

      {/* Compact AstryX Top Bar */}
      <Header
        score={state.score}
        streak={state.streak}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main
        id="main-workspace"
        className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-2 sm:py-4 flex flex-col gap-2 sm:gap-3"
      >
        <InstallBanner />

        {/* Connected Transit Map Wayfinding & Express Streak Strip */}
        <div className="flex flex-col gap-2">
          <StageSelector
            mode={state.mode}
            stage={state.stage}
            capacity={state.grid.capacity}
            counterCount={state.grid.totalCount}
            onModeChange={handleModeChange}
            onStageChange={handleStageChange}
          />

          {state.mode !== 'concrete' && (
            <ScoreBar
              score={state.score}
              streak={state.streak}
              bestStreak={state.bestStreak}
              mode={state.mode}
              isCelebrating={state.isCelebrating}
              celebrationMilestone={state.celebrationMilestone}
            />
          )}
        </div>

        {/* Active CPA Mode Panel */}
        <div
          role="tabpanel"
          id={`panel-${state.mode}`}
          aria-labelledby={`tab-${state.mode}`}
          tabIndex={-1}
          className="flex-1 flex flex-col items-center justify-start pt-0.5 focus:outline-none"
        >
          {state.mode === 'concrete' && (
            <ConcreteModeView
              state={state}
              dispatch={dispatch}
              selectedColor={selectedColor}
              onSelectColor={setSelectedColor}
            />
          )}

          {state.mode === 'pictorial' && (
            <PictorialModeView
              key={`pictorial-${state.stage}-${state.activeProblem?.id ?? 'none'}`}
              state={state}
              dispatch={dispatch}
            />
          )}

          {state.mode === 'abstract' && (
            <AbstractModeView
              key={`abstract-${state.stage}-${state.activeProblem?.id ?? 'none'}`}
              state={state}
              dispatch={dispatch}
            />
          )}
        </div>
      </main>

      <CelebrationModal
        isOpen={state.isCelebrating}
        streak={state.streak}
        milestone={state.celebrationMilestone}
        mode={state.mode}
        onDismiss={handleDismissCelebration}
      />

      <footer className="border-t border-[var(--color-border)] bg-[var(--color-background-surface)] mt-3">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 py-2.5 text-center text-xs font-medium text-[var(--color-text-secondary)]">
          <p>Singapore Concrete–Pictorial–Abstract (CPA) Early Mathematics</p>
        </div>
      </footer>
    </div>
  );
}
