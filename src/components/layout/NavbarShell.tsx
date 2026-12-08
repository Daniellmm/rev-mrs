"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Fixed black bar that slides away while scrolling down and returns on scroll up. */
export function NavbarShell({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 80 && y > lastY);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 bg-ink text-paper transition-transform duration-300 ease-out ${
        hidden ? "-translate-y-full focus-within:translate-y-0" : ""
      }`}
    >
      {children}
    </header>
  );
}
