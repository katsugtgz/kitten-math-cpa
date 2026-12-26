import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import { clearFrame, createEmptyFrame, placeCounter, removeCounter } from '../domain/ten-frame';
import type { TenFrameGrid as Grid } from '../domain/types';
import { KittenMascot, type MascotEmotion, type MascotPawState } from '../components/common/KittenMascot';
import { TactileCounter } from '../components/common/TactileCounter';
import { TenFrameGrid } from '../components/concrete/TenFrameGrid';
import { KittenCard } from '../components/pictorial/KittenCard';
import { NumberBondTree } from '../components/abstract/NumberBondTree';

const REPO_URL = 'https://github.com/katsugtgz/kitten-math-cpa';
const PLAY_URL = './play/';
const OPENING_COUNT = 7;
const FRAME_SLOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const STAGES = [
  { range: '1 to 5', filled: 5, note: 'One row of the frame' },
  { range: '1 to 10', filled: 10, note: 'The whole frame' },
  { range: '11 to 19', filled: 15, note: 'Ten and some more' },
  { range: '1 to 20', filled: 20, note: 'Everything mixed' },
] as const;

const PARENT_NOTES = [
  {
    q: 'Do we need an account?',
    a: 'No. Open the page and play. There are no ads and nothing to buy.',
  },
  {
    q: 'What happens after a wrong answer?',
    a: 'The kitten asks for another try. After two misses in a row it gives a hint.',
  },
  {
    q: 'Does it work without internet?',
    a: 'Yes, after the first visit. You can also add it to the home screen.',
  },
  {
    q: 'Is progress saved?',
    a: 'No. The score and streak start again each time the page is opened.',
  },
] as const;

/** Red fills the first row, black starts at six, so 7 always reads as 5 and 2. */
function colorForSlot(index: number): 'red' | 'black' {
  return index < 5 ? 'red' : 'black';
}

function frameWithCount(count: number): Grid {
  let grid = clearFrame(createEmptyFrame(10));
  for (let i = 0; i < count; i++) {
    grid = placeCounter(grid, i, colorForSlot(i));
  }
  return grid;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function kittenFor(count: number): { emotion: MascotEmotion; pawState: MascotPawState; says: string } {
  if (count === 0) return { emotion: 'thinking', pawState: 'resting', says: 'Tap a square!' };
  if (count === 10) return { emotion: 'cheering', pawState: 'both-raised', says: 'Ten! The frame is full.' };
  if (count === 5) return { emotion: 'cheering', pawState: 'waving', says: 'Five fills one row.' };
  if (count < 5) return { emotion: 'peeking', pawState: 'waving', says: `${count}. How many more to 5?` };
  return { emotion: 'peeking', pawState: 'waving', says: `${count} is 5 and ${count - 5}.` };
}

function MiniFrames({ filled }: { readonly filled: number }): React.JSX.Element {
  const frames = filled > 10 ? [0, 10] : [0];
  return (
    <div className="mini-frames" aria-hidden="true">
      {frames.map((start) => (
        <div key={`mini-${start}`} className="mini-frame">
          {Array.from({ length: 10 }, (_, i) => start + i).map((slot) => (
            <span
              key={`mini-slot-${slot}`}
              className={slot < filled ? (slot % 10 < 5 ? 'is-red' : 'is-black') : undefined}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function Landing(): React.JSX.Element {
  const [grid, setGrid] = useState<Grid>(() =>
    prefersReducedMotion() ? frameWithCount(OPENING_COUNT) : createEmptyFrame(10)
  );
  const [isOpening, setIsOpening] = useState<boolean>(() => !prefersReducedMotion());

  // Opening beat: counters land one at a time until the visitor takes over
  useEffect(() => {
    if (!isOpening) return undefined;
    if (grid.totalCount >= OPENING_COUNT) return undefined;
    const timer = window.setTimeout(
      () => setGrid(frameWithCount(grid.totalCount + 1)),
      grid.totalCount === 0 ? 650 : 210
    );
    return () => window.clearTimeout(timer);
  }, [isOpening, grid]);

  const setCount = (next: number): void => {
    setIsOpening(false);
    setGrid(frameWithCount(Math.min(10, Math.max(1, next))));
  };

  const toggleSlot = (index: number): void => {
    setIsOpening(false);
    setGrid((current) =>
      current.cells[index] === 'empty'
        ? placeCounter(current, index, colorForSlot(index))
        : removeCounter(current, index)
    );
  };

  const count = grid.totalCount;
  const kitten = kittenFor(count);
  // The lower section keeps a stable number while the hero is still filling
  const shown = isOpening ? OPENING_COUNT : count;
  const shownGrid = useMemo(() => (isOpening ? frameWithCount(OPENING_COUNT) : grid), [isOpening, grid]);

  return (
    <div className="landing">
      <a href="#main" className="landing-skip">
        Skip to content
      </a>

      <header className="landing-hero">
        <nav aria-label="Main" className="landing-nav">
          <span className="font-display landing-logo">Kitten Math</span>
          <a href={REPO_URL}>GitHub</a>
        </nav>

        <div className="landing-hero-grid">
          <div className="landing-pitch">
            <h1 className="font-display">
              <span>Count it, </span>
              <span>see it, </span>
              <span>solve it.</span>
            </h1>
            <p>
              A free game for learning numbers 1 to 20. Children move counters first, then read
              pictures, then write sums.
            </p>
            <a href={PLAY_URL} className="btn-chunky landing-cta font-display">
              Play now
              <ArrowRight aria-hidden="true" />
            </a>
          </div>

          <div className="landing-demo">
            <div className="landing-kitten">
              <KittenMascot size="xl" emotion={kitten.emotion} pawState={kitten.pawState} />
              <p role="status" className="landing-bubble font-display">
                {kitten.says}
              </p>
            </div>
            <div className="landing-frame">
              <TenFrameGrid grid={grid} onSlotClick={toggleSlot} />
            </div>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="landing-section" aria-labelledby="three-ways">
          <div className="landing-section-head">
            <h2 id="three-ways" className="font-display">
              The same {shown}, three ways
            </h2>
            <div className="landing-stepper" role="group" aria-label="Change the number">
              <button
                type="button"
                className="btn-chunky"
                aria-label="One less"
                disabled={shown <= 1}
                onClick={() => setCount(shown - 1)}
              >
                <Minus aria-hidden="true" />
              </button>
              <output className="num-tabular">{shown}</output>
              <button
                type="button"
                className="btn-chunky"
                aria-label="One more"
                disabled={shown >= 10}
                onClick={() => setCount(shown + 1)}
              >
                <Plus aria-hidden="true" />
              </button>
            </div>
          </div>
          <p className="landing-lead">
            Singapore classrooms call this Concrete, Pictorial, Abstract. A child who has built a
            number and seen it has something to hold on to when it turns into a sum.
          </p>

          <ol className="landing-ways">
            <li>
              <h3 className="font-display">Build it with counters</h3>
              <div className="landing-stage">
                <div className="landing-chips">
                  {FRAME_SLOTS.map((slot) => {
                    const cell = shownGrid.cells[slot];
                    return cell === 'empty' ? null : (
                      <span key={`chip-slot-${slot}`} className="landing-chip">
                        <TactileCounter color={cell} size="lg" />
                      </span>
                    );
                  })}
                </div>
              </div>
              <p>Drag or tap counters into the frame. Take them out again.</p>
            </li>
            <li>
              <h3 className="font-display">See it on a card</h3>
              <div className="landing-stage">
                <KittenCard grid={shownGrid} emotion="peeking" pawState="resting" />
              </div>
              <p>Spot how many without counting one by one.</p>
            </li>
            <li>
              <h3 className="font-display">Solve it with numbers</h3>
              <div className="landing-stage">
                <NumberBondTree
                  whole={shown}
                  partA={shownGrid.redCount}
                  partB={shownGrid.blackCount}
                  missing="whole"
                  currentInput={String(shown)}
                  isCorrect
                />
              </div>
              <p>Find the missing part, then move on to sums.</p>
            </li>
          </ol>
        </section>

        <section className="landing-section" aria-labelledby="stages">
          <h2 id="stages" className="font-display">
            Four stages, up to twenty
          </h2>
          <ol className="landing-stages">
            {STAGES.map((stage) => (
              <li key={stage.range}>
                <MiniFrames filled={stage.filled} />
                <strong className="font-display">{stage.range}</strong>
                <span>{stage.note}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="landing-section" aria-labelledby="grown-ups">
          <h2 id="grown-ups" className="font-display">
            For the grown-up
          </h2>
          <dl className="landing-notes">
            {PARENT_NOTES.map((note) => (
              <div key={note.q}>
                <dt>{note.q}</dt>
                <dd>{note.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className="landing-footer">
        <KittenMascot size="lg" emotion="cheering" pawState="both-raised" />
        <a href={PLAY_URL} className="btn-chunky landing-cta font-display">
          Play now
          <ArrowRight aria-hidden="true" />
        </a>
        <p>
          Open source under the MIT License. <a href={REPO_URL}>Read the code on GitHub</a>.
        </p>
      </footer>
    </div>
  );
}
