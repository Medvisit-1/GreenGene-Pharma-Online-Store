"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Horizontal, swipeable scroller for the "Meet our new range" section. The
 * cards themselves are rendered on the server and passed as children; this only
 * provides the touch-scroll row and the desktop arrow buttons.
 */
export function MeetRangeScroller({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const scroll = (dir: -1 | 1) => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const amount = card ? card.offsetWidth + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * amount, behavior: "smooth" });
  };

  const words = heading.trim().split(/\s+/);
  const last = words.pop() ?? "";
  const rest = words.join(" ");

  return (
    <section className="sec amb-host" id="new-range">
      <div className="wrap">
        <header className="sec-head rv range-head">
          <p className="eyebrow">Just in</p>
          <h2>{rest ? <>{rest} <em>{last}</em></> : <em>{last}</em>}</h2>
          <div className="range-nav" aria-hidden="true">
            <button type="button" aria-label="Previous" onClick={() => scroll(-1)}>
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Next" onClick={() => scroll(1)}>
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </header>
        <div className="range-row" ref={ref}>
          {children}
        </div>
      </div>
    </section>
  );
}
