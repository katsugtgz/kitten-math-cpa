import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Landing } from './Landing';

function stubReducedMotion(reduce: boolean): void {
  vi.stubGlobal('matchMedia', () => ({ matches: reduce }));
}

describe('Landing page', () => {
  beforeEach(() => stubReducedMotion(true));
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('links to the game with a path that works under a Pages sub-folder', () => {
    render(<Landing />);
    for (const link of screen.getAllByRole('link', { name: /play now/i })) {
      expect(link).toHaveAttribute('href', './play/');
    }
  });

  it('keeps the ten-frame, the kitten and the three views on the same number', () => {
    render(<Landing />);
    expect(screen.getByRole('heading', { name: /the same 7, three ways/i })).toBeInTheDocument();
    expect(screen.getByText('7 is 5 and 2.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Slot 8: empty' }));
    expect(screen.getByRole('heading', { name: /the same 8, three ways/i })).toBeInTheDocument();
    expect(screen.getByText('8 is 5 and 3.')).toBeInTheDocument();
    expect(screen.getByLabelText('Whole circle: 8')).toBeInTheDocument();
    expect(screen.getByLabelText('Part A circle: 5')).toBeInTheDocument();
    expect(screen.getByLabelText('Part B circle: 3')).toBeInTheDocument();
  });

  it('steps the number between 1 and 10', () => {
    render(<Landing />);
    const more = screen.getByRole('button', { name: 'One more' });
    for (let i = 0; i < 3; i++) fireEvent.click(more);
    expect(more).toBeDisabled();
    expect(screen.getByText('Ten! The frame is full.')).toBeInTheDocument();

    const less = screen.getByRole('button', { name: 'One less' });
    for (let i = 0; i < 9; i++) fireEvent.click(less);
    expect(less).toBeDisabled();
    expect(screen.getByRole('heading', { name: /the same 1, three ways/i })).toBeInTheDocument();
  });

  it('fills to seven on load and stops as soon as the visitor taps', () => {
    stubReducedMotion(false);
    vi.useFakeTimers();
    render(<Landing />);
    expect(screen.getByText('Tap a square!')).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(700));
    fireEvent.click(screen.getByRole('button', { name: 'Slot 10: empty' }));
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByText('2 / 10')).toBeInTheDocument();
  });
});
