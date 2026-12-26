import type { GameMode, StageLevel } from '../../state/types';

export interface TransitLineSpec {
  readonly id: GameMode;
  readonly code: 'C' | 'P' | 'A';
  readonly lineName: string;
  readonly label: string;
  readonly verb: string;
  readonly subtitle: string;
  readonly colorVar: string;
  readonly solidVar: string;
  readonly onSolidVar: string;
  readonly subtleVar: string;
  readonly borderVar: string;
  readonly textVar: string;
}

export const TRANSIT_LINES: readonly TransitLineSpec[] = [
  {
    id: 'concrete',
    code: 'C',
    lineName: 'Line C',
    label: 'Concrete',
    verb: 'Build',
    subtitle: 'Manipulatives',
    colorVar: 'var(--line-concrete)',
    solidVar: 'var(--line-concrete-solid)',
    onSolidVar: 'var(--color-on-solid)',
    subtleVar: 'var(--line-concrete-subtle)',
    borderVar: 'var(--line-concrete-border)',
    textVar: 'var(--line-concrete-text)',
  },
  {
    id: 'pictorial',
    code: 'P',
    lineName: 'Line P',
    label: 'Pictorial',
    verb: 'See',
    subtitle: 'Flash Cards',
    colorVar: 'var(--line-pictorial)',
    solidVar: 'var(--line-pictorial-solid)',
    onSolidVar: 'var(--color-on-solid)',
    subtleVar: 'var(--line-pictorial-subtle)',
    borderVar: 'var(--line-pictorial-border)',
    textVar: 'var(--line-pictorial-text)',
  },
  {
    id: 'abstract',
    code: 'A',
    lineName: 'Line A',
    label: 'Abstract',
    verb: 'Solve',
    subtitle: 'Equations',
    colorVar: 'var(--line-abstract)',
    solidVar: 'var(--line-abstract-solid)',
    onSolidVar: 'var(--color-on-solid)',
    subtleVar: 'var(--line-abstract-subtle)',
    borderVar: 'var(--line-abstract-border)',
    textVar: 'var(--line-abstract-text)',
  },
] as const;

export const TRANSIT_LINE_BY_MODE: Readonly<Record<GameMode, TransitLineSpec>> = {
  concrete: TRANSIT_LINES[0],
  pictorial: TRANSIT_LINES[1],
  abstract: TRANSIT_LINES[2],
};

export interface TransitStationSpec {
  readonly level: StageLevel;
  readonly label: string;
  readonly desc: string;
  readonly range: string;
}

export const TRANSIT_STATIONS: readonly TransitStationSpec[] = [
  { level: 1, label: '1', desc: 'Numbers 1-5', range: '1–5' },
  { level: 2, label: '2', desc: 'Numbers 1-10', range: '1–10' },
  { level: 3, label: '3', desc: 'Teens 11-19', range: '11–19' },
  { level: 4, label: '4', desc: 'Mastery 1-20', range: '1–20' },
] as const;
