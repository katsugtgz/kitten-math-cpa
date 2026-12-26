import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
// @ts-expect-error Node fs built-in available in Vitest runner
import { readFileSync } from 'node:fs';
import App from '../../App';
import { applyTheme, getInitialTheme, THEME_COLORS } from '../../services/theme-service';
import landingHtmlRaw from '../../../index.html?raw';
import playHtmlRaw from '../../../play/index.html?raw';

function relativeLuminance(hex: string): number {
  const parts = hex.replace('#', '').match(/\w\w/g);
  if (!parts || parts.length !== 3) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const [r, g, b] = parts.map((channel) => {
    const v = parseInt(channel, 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  return (Math.max(lumA, lumB) + 0.05) / (Math.min(lumA, lumB) + 0.05);
}

describe('AstryX Theme Service & Transit UI Accessibility', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.querySelectorAll('meta[name="theme-color"]').forEach((el) => el.remove());
  });

  it('defaults to light theme and persists dark/light toggle in App while syncing meta theme-color', () => {
    expect(getInitialTheme()).toBe('light');

    const mediaLight = document.createElement('meta');
    mediaLight.setAttribute('name', 'theme-color');
    mediaLight.setAttribute('media', '(prefers-color-scheme: light)');
    mediaLight.setAttribute('content', '#ffffff');
    document.head.appendChild(mediaLight);

    render(<App />);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      THEME_COLORS.light
    );
    expect(document.querySelector('meta[name="theme-color"]')).not.toHaveAttribute('media');

    const darkToggle = screen.getByRole('button', { name: /switch to dark mode/i });
    fireEvent.click(darkToggle);

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('kitten_math_theme')).toBe('dark');
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      THEME_COLORS.dark
    );
    expect(screen.getByRole('button', { name: /switch to light mode/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /switch to light mode/i }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('kitten_math_theme')).toBe('light');
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      THEME_COLORS.light
    );
  });

  it('restores saved dark theme on mount', () => {
    applyTheme('dark');
    expect(getInitialTheme()).toBe('dark');

    render(<App />);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      THEME_COLORS.dark
    );
    expect(screen.getByRole('button', { name: /switch to light mode/i })).toBeInTheDocument();
  });

  it.each([
    ['landing', landingHtmlRaw],
    ['play', playHtmlRaw],
  ])('includes a synchronous pre-mount theme bootstrap and theme-color in the %s page', (_name, indexHtmlRaw) => {
    expect(indexHtmlRaw).toContain('<meta name="theme-color" content="#fff6dc" />');
    expect(indexHtmlRaw).not.toContain('media="(prefers-color-scheme: light)"');
    expect(indexHtmlRaw).toContain("window.localStorage.getItem('kitten_math_theme')");
    expect(indexHtmlRaw).toContain("document.documentElement.setAttribute('data-theme', initialTheme)");
  });

  it('maintains >= 3:1 WCAG 1.4.11 contrast for border tokens and preserves shadow-med in station-pulse', () => {
    const tokensCssRaw: string = readFileSync('src/styles/tokens.css', 'utf8');
    const indexCssRaw: string = readFileSync('src/styles/index.css', 'utf8');
    const lightBlock = tokensCssRaw.split("[data-theme='dark']")[0];
    const darkBlock = tokensCssRaw.split("[data-theme='dark']")[1];

    const extractToken = (block: string, name: string): string => {
      const match = block.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
      if (!match) {
        throw new Error(`Missing hex token ${name}`);
      }
      return match[1];
    };

    const lightBorder = extractToken(lightBlock, '--color-border');
    const lightBorderStrong = extractToken(lightBlock, '--color-border-strong');
    for (const surface of ['#ffffff', '#fffaec', '#fff6dc', '#ffedb8']) {
      expect(contrastRatio(lightBorder, surface)).toBeGreaterThanOrEqual(3.0);
      expect(contrastRatio(lightBorderStrong, surface)).toBeGreaterThanOrEqual(3.0);
    }

    const darkBorder = extractToken(darkBlock, '--color-border');
    const darkBorderStrong = extractToken(darkBlock, '--color-border-strong');
    for (const surface of ['#0f1216', '#14181f', '#171b23', '#1c212b', '#242b38', '#2d3544']) {
      expect(contrastRatio(darkBorder, surface)).toBeGreaterThanOrEqual(3.0);
      expect(contrastRatio(darkBorderStrong, surface)).toBeGreaterThanOrEqual(3.0);
    }

    const pulseMatch = indexCssRaw.match(/@keyframes station-pulse\s*\{[\s\S]*?\n\}/);
    expect(pulseMatch).not.toBeNull();
    const pulseBody = pulseMatch?.[0] ?? '';
    expect(pulseBody.match(/var\(--shadow-med\)/g)).toHaveLength(2);
  });

  it('keeps header sticky, main focusable for skip link, and aria-controls only on the active tab', () => {
    render(<App />);

    const header = document.querySelector('header');
    expect(header).toHaveClass('sticky', 'top-0');

    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'main-workspace');
    expect(main).toHaveAttribute('tabindex', '-1');
    main.focus();
    expect(main).toHaveFocus();

    const concreteTab = screen.getByRole('tab', { name: /concrete/i });
    const pictorialTab = screen.getByRole('tab', { name: /pictorial/i });
    const abstractTab = screen.getByRole('tab', { name: /abstract/i });

    expect(concreteTab).toHaveAttribute('aria-controls', 'panel-concrete');
    expect(pictorialTab).not.toHaveAttribute('aria-controls');
    expect(abstractTab).not.toHaveAttribute('aria-controls');

    fireEvent.click(pictorialTab);
    expect(pictorialTab).toHaveAttribute('aria-controls', 'panel-pictorial');
    expect(concreteTab).not.toHaveAttribute('aria-controls');
    expect(abstractTab).not.toHaveAttribute('aria-controls');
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
