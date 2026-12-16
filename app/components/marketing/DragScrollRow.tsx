"use client";

import { useRef, type HTMLAttributes } from "react";

/** Horizontal scroll container supporting touch swiping and mouse click-and-drag. */
export function DragScrollRow({
  children,
  className = "",
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onDragStart,
  onClickCapture,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  const dragRef = useRef<{ startX: number; startScroll: number; moved: boolean } | null>(null);
  const suppressClickRef = useRef(false);

  return (
    <div
      {...rest}
      className={`overflow-x-auto touch-pan-x overscroll-x-contain cursor-grab active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        dragRef.current = { startX: e.clientX, startScroll: e.currentTarget.scrollLeft, moved: false };
        suppressClickRef.current = false;
      }}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        const drag = dragRef.current;
        if (!drag || e.pointerType !== "mouse") return;
        if ((e.buttons & 1) === 0) {
          dragRef.current = null;
          return;
        }
        const dx = e.clientX - drag.startX;
        if (!drag.moved && Math.abs(dx) > 4) {
          drag.moved = true;
          suppressClickRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        if (drag.moved) e.currentTarget.scrollLeft = drag.startScroll - dx;
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e);
        const drag = dragRef.current;
        if (drag?.moved && e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
        dragRef.current = null;
        if (suppressClickRef.current) {
          requestAnimationFrame(() => {
            suppressClickRef.current = false;
          });
        }
      }}
      onPointerCancel={(e) => {
        onPointerCancel?.(e);
        dragRef.current = null;
        suppressClickRef.current = false;
      }}
      onDragStart={(e) => {
        onDragStart?.(e);
        if (dragRef.current) e.preventDefault();
      }}
      onClickCapture={(e) => {
        onClickCapture?.(e);
        if (suppressClickRef.current) {
          e.preventDefault();
          e.stopPropagation();
          suppressClickRef.current = false;
        }
      }}
    >
      {children}
    </div>
  );
}
