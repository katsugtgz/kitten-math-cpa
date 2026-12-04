import { useState, useRef } from 'react';
import type React from 'react';
import type { CounterColor } from '../../state/types';

export interface TouchDragState {
  readonly color: CounterColor;
  readonly x: number;
  readonly y: number;
  readonly sourceIndex?: number;
}

export interface UseTouchCounterDragParams {
  readonly onDropCounter: (index: number, color: CounterColor) => void;
  readonly onMoveCounter: (fromIndex: number, toIndex: number) => void;
  readonly onRemoveFromTrayDrop: (sourceIndex: number) => void;
}

export interface UseTouchCounterDragResult {
  readonly touchDrag: TouchDragState | null;
  readonly touchHoverSlot: number | null;
  readonly handleTouchStart: (
    e: React.TouchEvent,
    color: CounterColor,
    sourceIndex?: number
  ) => void;
  readonly handleTouchMove: (
    e: React.TouchEvent,
    color: CounterColor,
    sourceIndex?: number
  ) => void;
  readonly handleTouchEnd: (
    e: React.TouchEvent,
    color: CounterColor,
    sourceIndex?: number
  ) => void;
  readonly handleTouchCancel: () => void;
}

export function useTouchCounterDrag({
  onDropCounter,
  onMoveCounter,
  onRemoveFromTrayDrop,
}: UseTouchCounterDragParams): UseTouchCounterDragResult {
  const [touchDrag, setTouchDrag] = useState<TouchDragState | null>(null);
  const [touchHoverSlot, setTouchHoverSlot] = useState<number | null>(null);
  const touchStartPos = useRef<{ x: number; y: number } | null>(null);
  const isTouchDragging = useRef<boolean>(false);

  const handleTouchStart = (
    e: React.TouchEvent,
    _color: CounterColor,
    _sourceIndex?: number
  ): void => {
    const touch = e.touches[0];
    touchStartPos.current = { x: touch.clientX, y: touch.clientY };
    isTouchDragging.current = false;
  };

  const handleTouchMove = (
    e: React.TouchEvent,
    color: CounterColor,
    sourceIndex?: number
  ): void => {
    if (!touchStartPos.current) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartPos.current.x;
    const dy = touch.clientY - touchStartPos.current.y;

    if (!isTouchDragging.current && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      isTouchDragging.current = true;
    }

    if (isTouchDragging.current) {
      setTouchDrag({
        color,
        x: touch.clientX,
        y: touch.clientY,
        sourceIndex,
      });

      const elem = document.elementFromPoint(touch.clientX, touch.clientY);
      const slotBtn = elem?.closest('[data-slot-index]');
      if (slotBtn) {
        const slotIdx = Number(slotBtn.getAttribute('data-slot-index'));
        setTouchHoverSlot(slotIdx);
      } else {
        setTouchHoverSlot(null);
      }
    }
  };

  const handleTouchEnd = (
    e: React.TouchEvent,
    color: CounterColor,
    sourceIndex?: number
  ): void => {
    if (isTouchDragging.current) {
      const touch = e.changedTouches[0];
      const elem = document.elementFromPoint(touch.clientX, touch.clientY);
      const slotBtn = elem?.closest('[data-slot-index]');

      if (slotBtn) {
        const targetSlot = Number(slotBtn.getAttribute('data-slot-index'));
        if (sourceIndex !== undefined && sourceIndex === targetSlot) {
          e.preventDefault();
        } else if (sourceIndex !== undefined && sourceIndex !== targetSlot) {
          e.preventDefault();
          onMoveCounter(sourceIndex, targetSlot);
        } else {
          e.preventDefault();
          onDropCounter(targetSlot, color);
        }
      } else if (elem?.closest('[data-paper-tray]') && sourceIndex !== undefined) {
        e.preventDefault();
        onRemoveFromTrayDrop(sourceIndex);
      }
    }

    setTouchDrag(null);
    setTouchHoverSlot(null);
    isTouchDragging.current = false;
    touchStartPos.current = null;
  };

  const handleTouchCancel = (): void => {
    setTouchDrag(null);
    setTouchHoverSlot(null);
    isTouchDragging.current = false;
    touchStartPos.current = null;
  };

  return {
    touchDrag,
    touchHoverSlot,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleTouchCancel,
  };
}
