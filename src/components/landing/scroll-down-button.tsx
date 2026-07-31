"use client";

import { ChevronDown } from "lucide-react";

export function ScrollDownButton() {
  return (
    <button
      type="button"
      onClick={() => {
        document
          .getElementById("hero")
          ?.nextElementSibling?.scrollIntoView({ behavior: "smooth" });
      }}
      aria-label="Scroll down to learn more"
      className="group flex size-11 items-center justify-center rounded-full border-2 border-primary-foreground/25 text-primary-foreground/60 transition-colors hover:border-primary-foreground/60 hover:text-primary-foreground focus-visible:border-primary-foreground/60 focus-visible:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary-foreground/50 focus-visible:ring-offset-2 focus-visible:ring-offset-primary focus-visible:outline-none"
    >
      <ChevronDown className="size-5 animate-scroll-hint" />
    </button>
  );
}
