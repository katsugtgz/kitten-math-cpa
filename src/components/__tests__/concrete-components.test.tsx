import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, renderHook, act } from '@testing-library/react';
import type React from 'react';
import { PaperTray } from '../concrete/PaperTray';
import { TenFrameGrid } from '../concrete/TenFrameGrid';
import { ConcreteModeView } from '../concrete/ConcreteModeView';
import { CounterTallyBar } from '../concrete/CounterTallyBar';
import { MobileChipBar } from '../concrete/MobileChipBar';
import { useTouchCounterDrag } from '../concrete/useTouchCounterDrag';
import { createInitialState } from '../../state/game-reducer';
import type { TenFrameGrid as DomainTenFrameGrid } from '../../domain/types';

describe('Concrete Manipulative Components', () => {
  describe('PaperTray', () => {
    it('renders with 1-10 number track and counter buttons', () => {
      const handleSelectColor = vi.fn();
      const handleClear = vi.fn();

      render(
        <PaperTray
          selectedColor="red"
          onSelectColor={handleSelectColor}
          currentCount={4}
          capacity={10}
          onClearFrame={handleClear}
        />
      );

      expect(screen.getByText('Counter tray')).toBeInTheDocument();
      expect(screen.getByText('1–10 number track')).toBeInTheDocument();

      // Number 4 should be marked as filled
      expect(screen.getByText('4')).toBeInTheDocument();

      // Click clear button
      const clearBtn = screen.getByRole('button', { name: /clear all/i });
      fireEvent.click(clearBtn);
      expect(handleClear).toHaveBeenCalledTimes(1);
    });

    it('renders 1-20 number track when capacity is 20', () => {
      render(
        <PaperTray
          selectedColor="black"
          onSelectColor={vi.fn()}
          currentCount={11}
          capacity={20}
          onClearFrame={vi.fn()}
        />
      );

      expect(screen.getByText('1–20 number track')).toBeInTheDocument();
      expect(screen.getAllByText('20').length).toBeGreaterThan(0);
    });
  });

  describe('TenFrameGrid', () => {
    it('renders 10 interactive slots for capacity 10', () => {
      const mockGrid: DomainTenFrameGrid = {
        capacity: 10,
        cells: ['red', 'empty', 'black', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty'],
        redCount: 1,
        blackCount: 1,
        totalCount: 2,
      };

      const handleSlotClick = vi.fn();
      render(<TenFrameGrid grid={mockGrid} onSlotClick={handleSlotClick} />);

      expect(screen.getByLabelText('Slot 1: red')).toBeInTheDocument();
      expect(screen.getByLabelText('Slot 2: empty')).toBeInTheDocument();
      expect(screen.getByLabelText('Slot 3: black')).toBeInTheDocument();

      fireEvent.click(screen.getByLabelText('Slot 2: empty'));
      expect(handleSlotClick).toHaveBeenCalledWith(1);
    });

    it('renders 20 slots for capacity 20', () => {
      const mockGrid: DomainTenFrameGrid = {
        capacity: 20,
        cells: Array(20).fill('empty'),
        redCount: 0,
        blackCount: 0,
        totalCount: 0,
      };

      render(<TenFrameGrid grid={mockGrid} />);
      expect(screen.getByText('Frame 1 (1–10)')).toBeInTheDocument();
      expect(screen.getByText('Frame 2 (11–20)')).toBeInTheDocument();
      expect(screen.getByLabelText('Slot 20: empty')).toBeInTheDocument();
    });
  });

  describe('ConcreteModeView', () => {
    it('renders full concrete manipulative workspace', () => {
      const initialState = createInitialState({ mode: 'concrete' });
      const mockDispatch = vi.fn();
      const mockSelectColor = vi.fn();

      render(
        <ConcreteModeView
          state={initialState}
          dispatch={mockDispatch}
          selectedColor="red"
          onSelectColor={mockSelectColor}
        />
      );

      expect(screen.getByTestId('concrete-mode-view')).toBeInTheDocument();
      expect(screen.getByTestId('kitten-mascot')).toBeInTheDocument();

      // Click slot 0
      const slot0 = screen.getByLabelText('Slot 1: empty');
      fireEvent.click(slot0);
      expect(mockDispatch).toHaveBeenCalledWith({
        type: 'PLACE_COUNTER',
        slotIndex: 0,
        color: 'red',
      });
    });

    it('supports moving counter from one slot to another via drag-and-drop', () => {
      const mockGrid: DomainTenFrameGrid = {
        capacity: 10,
        cells: ['red', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty'],
        redCount: 1,
        blackCount: 0,
        totalCount: 1,
      };

      const handleMove = vi.fn();
      render(<TenFrameGrid grid={mockGrid} onMoveCounter={handleMove} />);

      const slot2 = screen.getByLabelText('Slot 2: empty');
      fireEvent.drop(slot2, {
        dataTransfer: {
          getData: (key: string) => (key === 'source-index' ? '0' : 'red'),
        },
      });

      expect(handleMove).toHaveBeenCalledWith(0, 1);
    });

    it('removes counter when dropped into PaperTray basin', () => {
      const handleRemove = vi.fn();
      render(
        <PaperTray
          selectedColor="red"
          onSelectColor={vi.fn()}
          currentCount={1}
          capacity={10}
          onClearFrame={vi.fn()}
          onRemoveCounter={handleRemove}
        />
      );

      const basin = screen.getByTestId('paper-tray-basin');
      fireEvent.drop(basin, {
        dataTransfer: {
          getData: (key: string) => (key === 'source-index' ? '3' : ''),
        },
      });

      expect(handleRemove).toHaveBeenCalledWith(3);
    });

    it('keeps a visible data-paper-tray drop target below lg and avoids duplicate mobile Clear buttons', () => {
      const handleRemove = vi.fn();
      const { container } = render(
        <PaperTray
          selectedColor="red"
          onSelectColor={vi.fn()}
          currentCount={2}
          capacity={10}
          onFillFive={vi.fn()}
          onFillTen={vi.fn()}
          onClearFrame={vi.fn()}
          onRemoveCounter={handleRemove}
        />
      );

      const trayRegion = screen.getByRole('region', {
        name: /Origami Paper Tray Bank and Number Track/i,
      });
      expect(trayRegion).toHaveAttribute('data-paper-tray', 'true');
      expect(trayRegion).not.toHaveClass('hidden');

      fireEvent.drop(trayRegion, {
        dataTransfer: {
          getData: (key: string) => (key === 'source-index' ? '4' : ''),
        },
      });
      expect(handleRemove).toHaveBeenCalledWith(4);

      const clearBtn = screen.getByRole('button', { name: /clear all/i });
      expect(clearBtn).toHaveClass('hidden', 'lg:inline-flex');
      expect(container.querySelector('.grid-cols-2.lg\\:grid-cols-3')).not.toBeNull();

      const mobileBar = render(
        <MobileChipBar selectedColor="red" onSelectColor={vi.fn()} onClear={vi.fn()} />
      );
      expect(mobileBar.container.querySelector('[data-paper-tray="true"]')).not.toBeNull();
    });
  });

  describe('CounterTallyBar', () => {
    it('displays capacity denominator when provided and omits it when undefined', () => {
      const { rerender } = render(
        <CounterTallyBar redCount={3} blackCount={1} totalCount={4} capacity={10} />
      );
      const totalPill1 = screen.getByText(/Total:/i);
      expect(totalPill1.textContent).toContain('/ 10');
      expect(totalPill1.querySelector('[torph-sr]')?.textContent).toBe('4');

      rerender(<CounterTallyBar redCount={10} blackCount={4} totalCount={14} capacity={20} />);
      const totalPill2 = screen.getByText(/Total:/i);
      expect(totalPill2.textContent).toContain('/ 20');
      expect(totalPill2.querySelector('[torph-sr]')?.textContent).toBe('14');

      rerender(<CounterTallyBar redCount={2} blackCount={0} totalCount={2} />);
      const totalPill3 = screen.getByText(/Total:/i);
      expect(totalPill3.textContent).not.toContain('/');
      expect(totalPill3.querySelector('[torph-sr]')?.textContent).toBe('2');
    });
  });

  describe('TenFrameGrid Accessibility Cues', () => {
    it('exposes Five-group and 10 + more ones labels to screen readers while keeping lines decorative', () => {
      const mockGrid: DomainTenFrameGrid = {
        capacity: 20,
        cells: Array(20).fill('empty'),
        redCount: 0,
        blackCount: 0,
        totalCount: 0,
      };
      render(<TenFrameGrid grid={mockGrid} />);

      const fiveGroupLabels = screen.getAllByText('Five-group');
      expect(fiveGroupLabels).toHaveLength(2);
      fiveGroupLabels.forEach((label) => {
        expect(label.closest('[aria-hidden="true"]')).toBeNull();
        const wrapper = label.parentElement;
        expect(wrapper?.querySelectorAll('[aria-hidden="true"]').length).toBe(2);
      });

      const moreOnesLabel = screen.getByText('10 + more ones');
      expect(moreOnesLabel.closest('[aria-hidden="true"]')).toBeNull();
      expect(moreOnesLabel.parentElement?.querySelectorAll('[aria-hidden="true"]').length).toBe(2);
    });
  });

  describe('useTouchCounterDrag', () => {
    it('cancels follow-up click via preventDefault when a drag is released outside drop targets', () => {
      const onDropCounter = vi.fn();
      const onMoveCounter = vi.fn();
      const onRemoveFromTrayDrop = vi.fn();

      const { result } = renderHook(() =>
        useTouchCounterDrag({
          onDropCounter,
          onMoveCounter,
          onRemoveFromTrayDrop,
        })
      );

      const originalElementFromPoint = document.elementFromPoint;
      const outsideDiv = document.createElement('div');
      document.elementFromPoint = vi.fn().mockReturnValue(outsideDiv);

      try {
        const makeTouchEvent = (clientX: number, clientY: number) => {
          const preventDefault = vi.fn();
          return {
            event: {
              touches: [{ clientX, clientY }],
              changedTouches: [{ clientX, clientY }],
              preventDefault,
            } as unknown as React.TouchEvent,
            preventDefault,
          };
        };

        // 1. Non-drag tap should NOT call preventDefault
        const tapStart = makeTouchEvent(10, 10);
        const tapEnd = makeTouchEvent(12, 12);
        act(() => {
          result.current.handleTouchStart(tapStart.event, 'red', 0);
          result.current.handleTouchMove(tapEnd.event, 'red', 0);
          result.current.handleTouchEnd(tapEnd.event, 'red', 0);
        });
        expect(tapEnd.preventDefault).not.toHaveBeenCalled();

        // 2. Drag released outside any slot or tray MUST call preventDefault without dropping/removing
        const dragStart = makeTouchEvent(10, 10);
        const dragMove = makeTouchEvent(60, 60);
        const dragEnd = makeTouchEvent(60, 60);
        act(() => {
          result.current.handleTouchStart(dragStart.event, 'red', 0);
          result.current.handleTouchMove(dragMove.event, 'red', 0);
          result.current.handleTouchEnd(dragEnd.event, 'red', 0);
        });
        expect(dragEnd.preventDefault).toHaveBeenCalledTimes(1);
        expect(onDropCounter).not.toHaveBeenCalled();
        expect(onMoveCounter).not.toHaveBeenCalled();
        expect(onRemoveFromTrayDrop).not.toHaveBeenCalled();

        // 3. Drag released over [data-paper-tray] removes source counter
        const trayEl = document.createElement('div');
        trayEl.setAttribute('data-paper-tray', 'true');
        document.elementFromPoint = vi.fn().mockReturnValue(trayEl);
        const trayEnd = makeTouchEvent(120, 120);
        act(() => {
          result.current.handleTouchStart(dragStart.event, 'red', 2);
          result.current.handleTouchMove(dragMove.event, 'red', 2);
          result.current.handleTouchEnd(trayEnd.event, 'red', 2);
        });
        expect(trayEnd.preventDefault).toHaveBeenCalledTimes(1);
        expect(onRemoveFromTrayDrop).toHaveBeenCalledWith(2);
      } finally {
        document.elementFromPoint = originalElementFromPoint;
      }
    });
  });
});
