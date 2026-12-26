import React from 'react';
import type { GameState, GameAction, CounterColor } from '../../state/types';
import { KittenMascot, type MascotEmotion, type MascotPawState } from '../common/KittenMascot';
import { ModeStationHeader } from '../common/ModeStationHeader';
import { TenFrameGrid } from './TenFrameGrid';
import { PaperTray } from './PaperTray';
import { CounterTallyBar } from './CounterTallyBar';
import { MobileChipBar } from './MobileChipBar';
import { TactileCounter } from '../common/TactileCounter';
import { soundService } from '../../services/sound-service';
import { useTouchCounterDrag } from './useTouchCounterDrag';

export interface ConcreteModeViewProps {
  readonly state: GameState;
  readonly dispatch: React.Dispatch<GameAction>;
  readonly selectedColor: CounterColor;
  readonly onSelectColor: (c: CounterColor) => void;
}

function getConcreteMascotState(
  totalCount: number,
  capacity: number
): { emotion: MascotEmotion; pawState: MascotPawState; speech: string } {
  if (totalCount === 0) {
    return {
      emotion: 'thinking',
      pawState: 'resting',
      speech: 'Tap a slot to place a counter!',
    };
  }
  if (totalCount >= capacity) {
    return {
      emotion: 'cheering',
      pawState: 'both-raised',
      speech: 'Ten-frame is full! Awesome!',
    };
  }
  return {
    emotion: 'peeking',
    pawState: 'waving',
    speech:
      totalCount === 5
        ? 'Nice! That fills one row of 5!'
        : 'Great pattern! Tap or drag chips.',
  };
}

function fillEmptySlots(
  cells: readonly ('empty' | CounterColor)[],
  limit: number,
  color: CounterColor,
  dispatch: React.Dispatch<GameAction>
): void {
  let added = false;
  for (let i = 0; i < limit; i++) {
    if (cells[i] === 'empty') {
      added = true;
      dispatch({ type: 'PLACE_COUNTER', slotIndex: i, color });
    }
  }
  if (added) {
    soundService.playCounterPlace(color === 'red');
  }
}

export function ConcreteModeView({
  state,
  dispatch,
  selectedColor,
  onSelectColor,
}: ConcreteModeViewProps): React.JSX.Element {
  const handleSlotClick = (index: number): void => {
    const isOccupied = state.grid.cells[index] !== 'empty';
    if (isOccupied) {
      soundService.playCounterRemove();
      dispatch({ type: 'REMOVE_COUNTER', slotIndex: index });
    } else {
      soundService.playCounterPlace(selectedColor === 'red');
      dispatch({ type: 'PLACE_COUNTER', slotIndex: index, color: selectedColor });
    }
  };

  const handleDropCounter = (index: number, color: CounterColor): void => {
    soundService.playCounterPlace(color === 'red');
    dispatch({ type: 'PLACE_COUNTER', slotIndex: index, color });
  };

  const handleMoveCounter = (fromIndex: number, toIndex: number): void => {
    const sourceCell = state.grid.cells[fromIndex];
    if (sourceCell === 'empty') return;
    soundService.playCounterPlace(sourceCell === 'red');
    dispatch({ type: 'MOVE_COUNTER', fromIndex, toIndex });
  };

  const {
    touchDrag,
    touchHoverSlot,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleTouchCancel,
  } = useTouchCounterDrag({
    onDropCounter: handleDropCounter,
    onMoveCounter: handleMoveCounter,
    onRemoveFromTrayDrop: handleSlotClick,
  });

  const handleClear = (): void => {
    soundService.playCounterRemove();
    dispatch({ type: 'CLEAR_FRAME' });
  };

  const handleToggleCapacity = (): void => {
    soundService.playButtonClick();
    dispatch({
      type: 'SET_CAPACITY',
      capacity: state.grid.capacity === 10 ? 20 : 10,
    });
  };

  const handleFillFive = (): void => {
    fillEmptySlots(state.grid.cells, 5, selectedColor, dispatch);
  };

  const handleFillTen = (): void => {
    fillEmptySlots(state.grid.cells, 10, selectedColor, dispatch);
  };

  const mascot = getConcreteMascotState(state.grid.totalCount, state.grid.capacity);
  const remainingToFull = state.grid.capacity - state.grid.totalCount;

  return (
    <div
      data-testid="concrete-mode-view"
      className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch"
    >
      {/* Left Column: Ten-Frame Transit Platform Card */}
      <section
        aria-label="Concrete Ten-Frame Station"
        className="lg:col-span-7 astryx-card-elevated overflow-hidden flex flex-col justify-between"
      >
        <ModeStationHeader
          mode="concrete"
          badgeText="Build · Concrete"
          title="Build with ten-frames"
          rightSlot={
            <CounterTallyBar
              redCount={state.grid.redCount}
              blackCount={state.grid.blackCount}
              totalCount={state.grid.totalCount}
              capacity={state.grid.capacity}
            />
          }
        />

        {/* Tightly Coupled Mascot Companion + Mobile Chip Bar + Ten-Frame Grid */}
        <div className="flex-1 px-4 sm:px-6 py-4 flex flex-col items-center justify-center gap-3.5">
          <div className="w-full flex flex-col gap-2.5">
            <div className="flex items-center justify-center gap-3.5">
              <KittenMascot
                emotion={mascot.emotion}
                pawState={mascot.pawState}
                coat="calico"
                size="md"
                interactive
                onMascotClick={() => soundService.playButtonClick()}
              />
              <div
                role="status"
                className="relative px-4 py-2.5 rounded-2xl bg-[var(--color-background-subtle)] border-2 border-[var(--color-ink-line)] text-sm sm:text-base font-semibold text-[var(--color-text-primary)] leading-snug"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[7px] top-1/2 -translate-y-1/2 w-3 h-3 rotate-45 bg-[var(--color-background-subtle)] border-l-2 border-b-2 border-[var(--color-ink-line)]"
                />
                <span className="relative z-10">{mascot.speech}</span>
              </div>
            </div>

            {/* Mobile Quick Chip Switcher (keeps Red/Black selector immediately above Ten-Frame) */}
            <MobileChipBar
              selectedColor={selectedColor}
              onSelectColor={onSelectColor}
              onClear={handleClear}
            />
          </div>

          <TenFrameGrid
            grid={state.grid}
            selectedColor={selectedColor}
            onSlotClick={handleSlotClick}
            onDropCounter={handleDropCounter}
            onMoveCounter={handleMoveCounter}
            externalDragOverIndex={touchHoverSlot}
            onTouchStartCounter={handleTouchStart}
            onTouchMoveCounter={handleTouchMove}
            onTouchEndCounter={handleTouchEnd}
            onTouchCancelCounter={handleTouchCancel}
          />
        </div>

        {/* Live Singapore CPA Decomposition Footer Strip */}
        <div className="px-4 sm:px-6 py-3 bg-[var(--color-background-subtle)] border-t border-[var(--color-hairline)] flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-[var(--color-text-secondary)]">
          <div className="inline-flex items-center gap-1.5 num-tabular text-base sm:text-lg">
            <span className="text-[var(--color-error-text)] font-bold">
              {state.grid.redCount} red
            </span>
            <span>+</span>
            <span className="text-[var(--color-text-primary)] font-bold">
              {state.grid.blackCount} black
            </span>
            <span>=</span>
            <span
              className="font-extrabold px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: 'var(--line-concrete-subtle)',
                color: 'var(--line-concrete-text)',
              }}
            >
              {state.grid.totalCount}
            </span>
          </div>
          <span className="num-tabular text-[var(--color-text-secondary)]">
            {remainingToFull === 0
              ? `Full ${state.grid.capacity}-frame reached!`
              : `${remainingToFull} more to make ${state.grid.capacity}`}
          </span>
        </div>
      </section>

      {/* Right Column: Equal-Height Counter Tray & Number Track */}
      <div className="lg:col-span-5 w-full flex flex-col">
        <PaperTray
          selectedColor={selectedColor}
          onSelectColor={onSelectColor}
          currentCount={state.grid.totalCount}
          capacity={state.grid.capacity}
          onAddCounter={(color) => {
            const firstEmpty = state.grid.cells.findIndex((c) => c === 'empty');
            if (firstEmpty !== -1) {
              soundService.playCounterPlace(color === 'red');
              dispatch({ type: 'PLACE_COUNTER', slotIndex: firstEmpty, color });
            }
          }}
          onRemoveCounter={(slotIndex) => {
            soundService.playCounterRemove();
            dispatch({ type: 'REMOVE_COUNTER', slotIndex });
          }}
          onClearFrame={handleClear}
          onFillFive={handleFillFive}
          onFillTen={handleFillTen}
          onToggleCapacity={handleToggleCapacity}
          onTouchStartCounter={handleTouchStart}
          onTouchMoveCounter={handleTouchMove}
          onTouchEndCounter={handleTouchEnd}
          onTouchCancelCounter={handleTouchCancel}
        />
      </div>

      {/* Touch Drag Floating Counter Preview */}
      {touchDrag && (
        <div
          data-testid="floating-touch-chip"
          className="fixed pointer-events-none -translate-x-1/2 -translate-y-1/2 z-50 scale-110 drop-shadow-xl"
          style={{
            left: `${touchDrag.x}px`,
            top: `${touchDrag.y}px`,
          }}
        >
          <TactileCounter color={touchDrag.color} size="md" animated={false} />
        </div>
      )}
    </div>
  );
}
