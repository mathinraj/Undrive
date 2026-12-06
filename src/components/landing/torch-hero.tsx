"use client";

import { useEffect, useRef } from "react";

interface TorchHeroProps {
  className?: string;
  children: React.ReactNode;
}

const START = { x: 0.68, y: 0.42 };
const END = { x: 0.22, y: 0.66 };

export function TorchHero({ className, children }: TorchHeroProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = ref.current;
    if (!hero) return;

    const target = { ...START };
    const current = { ...START };
    let frame = 0;

    const paint = () => {
      current.x += (target.x - current.x) * 0.14;
      current.y += (target.y - current.y) * 0.14;
      hero.style.setProperty("--torch-x", `${(current.x * 100).toFixed(2)}%`);
      hero.style.setProperty("--torch-y", `${(current.y * 100).toFixed(2)}%`);
      const moving =
        Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.0005;
      frame = moving ? requestAnimationFrame(paint) : 0;
    };

    const aim = (x: number, y: number) => {
      target.x = x;
      target.y = y;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const onPointer = (e: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      aim((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
    };

    // Touch screens have no hover, so the torch follows taps and sweeps with scroll.
    const onScroll = () => {
      const p = Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight));
      aim(START.x + (END.x - START.x) * p, START.y + (END.y - START.y) * p);
    };

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const pointerEvent = finePointer ? "pointermove" : "pointerdown";
    hero.addEventListener(pointerEvent, onPointer);
    if (!finePointer) window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      hero.removeEventListener(pointerEvent, onPointer);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header ref={ref} className={className}>
      {children}
    </header>
  );
}
