"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { tick } from "@/lib/scroll";

export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09, anchors: true });
    let id = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      tick();
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);
  return null;
}