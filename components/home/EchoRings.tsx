"use client";

import { useEffect, useRef } from "react";
import { onRingMove } from "@/components/motion/ringBus";

/** The pale rings behind the hero and the results. They stay around the wheel when it rolls out of its corner. */
export function EchoRings() {
  const rings = useRef<HTMLDivElement>(null);

  useEffect(
    () =>
      onRingMove(({ x, y, held }) => {
        const style = rings.current?.style;
        if (held > 0) {
          style?.setProperty("--wheel-x", `${x.toFixed(1)}px`);
          style?.setProperty("--wheel-y", `${y.toFixed(1)}px`);
        } else {
          style?.removeProperty("--wheel-x");
          style?.removeProperty("--wheel-y");
        }
      }),
    [],
  );

  return <div ref={rings} className="echo-rings sticky top-0 h-screen" />;
}
