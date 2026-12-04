import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../App';
import { applyTheme, getInitialTheme } from '../../services/theme-service';

describe('AstryX Theme Service & Transit UI Accessibility', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('defaults to light theme and persists dark/light toggle in App', () => {
    expect(getInitialTheme()).toBe('light');

    render(<App />);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    const darkToggle = screen.getByRole('button', { name: /switch to dark mode/i });
    fireEvent.click(darkToggle);

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('kitten_math_theme')).toBe('dark');
    expect(screen.getByRole('button', { name: /switch to light mode/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /switch to light mode/i }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('kitten_math_theme')).toBe('light');
  });

  it('restores saved dark theme on mount', () => {
    applyTheme('dark');
    expect(getInitialTheme()).toBe('dark');

    render(<App />);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(screen.getByRole('button', { name: /switch to light mode/i })).toBeInTheDocument();
  });

  it('exposes accessible progressbar in scored modes, skip link, and complete 1–10 transit number track', () => {
    render(<App />);

    expect(screen.getByRole('link', { name: /skip to math workspace/i })).toBeInTheDocument();

    const track = screen.getByRole('group', { name: 'Number Track Strip' });
    for (let n = 1; n <= 10; n++) {
      expect(track.textContent).toContain(String(n));
    }

    // ScoreBar appears in scored Pictorial & Abstract modes (hidden in Concrete sandbox)
    expect(screen.queryByRole('progressbar', { name: /streak goal progress/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /pictorial/i }));

    const progressbar = screen.getByRole('progressbar', { name: /streak goal progress/i });
    expect(progressbar).toHaveAttribute('aria-valuemin', '0');
    expect(progressbar).toHaveAttribute('aria-valuemax', '100');
    expect(progressbar).toHaveAttribute('aria-valuenow', '0');
  });

  it('supports keyboard ArrowRight, Home, and End roving navigation across CPA transit tabs', () => {
    render(<App />);
    const concreteTab = screen.getByRole('tab', { name: /concrete/i });
    concreteTab.focus();
    fireEvent.keyDown(concreteTab, { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: /pictorial/i })).toHaveAttribute('aria-selected', 'true');

    const pictorialTab = screen.getByRole('tab', { name: /pictorial/i });
    fireEvent.keyDown(pictorialTab, { key: 'End' });
    expect(screen.getByRole('tab', { name: /abstract/i })).toHaveAttribute('aria-selected', 'true');

    const abstractTab = screen.getByRole('tab', { name: /abstract/i });
    fireEvent.keyDown(abstractTab, { key: 'Home' });
    expect(screen.getByRole('tab', { name: /concrete/i })).toHaveAttribute('aria-selected', 'true');
  });
});
