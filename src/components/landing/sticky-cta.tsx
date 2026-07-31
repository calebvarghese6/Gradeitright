"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "~/components/ui/button";

export function StickyCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!(entry?.isIntersecting ?? true)),
      { rootMargin: "-10% 0px 0px 0px" },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-4 z-40 flex animate-in justify-center px-4 fade-in slide-in-from-bottom-2 duration-300 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:justify-end">
      <Button
        asChild
        size="lg"
        className="h-12 rounded-full border-2 border-foreground/10 bg-primary px-6 font-display font-bold text-primary-foreground shadow-[6px_6px_0_0_var(--success)] transition-all hover:-translate-y-0.5"
      >
        <Link href="/signup">Try It Free →</Link>
      </Button>
    </div>
  );
}
