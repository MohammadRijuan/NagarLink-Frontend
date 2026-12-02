"use client";

import AOS from "aos";
import "aos/dist/aos.css";
import { type ReactNode, useEffect } from "react";

export function AosProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      AOS.init({
        duration: 550,
        easing: "ease-out-cubic",
        once: true,
        offset: 32,
        disable: () =>
          window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
    }, 250);

    return () => window.clearTimeout(timer);
  }, []);

  return children;
}
