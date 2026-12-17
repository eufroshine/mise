import { useEffect, useRef } from "react";
import { onFrame } from "./scroll";

// Mengisi CSS variable --p (0..1) = progres scroll di dalam section setinggi >100vh.
// Posisi section di-cache, jadi per frame tidak ada pembacaan layout.
export function usePin<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--p", "0");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let top = 0, span = 1, last = -1;
    const measure = () => {
      top = el.getBoundingClientRect().top + scrollY;
      span = Math.max(1, el.offsetHeight - innerHeight);
      last = -1;
    };
    const frame = () => {
      const p = Math.min(1, Math.max(0, (scrollY - top) / span));
      if (p === last) return;
      last = p;
      el.style.setProperty("--p", p.toFixed(4));
    };

    measure();
    frame();
    // ukuran halaman berubah (produk selesai dimuat, font, resize) -> ukur ulang
    const ro = new ResizeObserver(() => { measure(); frame(); });
    ro.observe(document.body);
    const off = onFrame(frame);
    return () => { ro.disconnect(); off(); };
  }, []);
  return ref;
}