import { useEffect, useState } from "react";
import { Baby, Feather, HeartHandshake, Minimize2, Shirt } from "lucide-react";

// Edit these to change the highlights
const HIGHLIGHTS = [
  { icon: Feather, label: "Ultra Soft Fabric" },
  { icon: Shirt, label: "Bra-Free Friendly" },
  { icon: HeartHandshake, label: "Loved by 5K+ Women" },
  { icon: Baby, label: "Pregnancy Friendly" },
  { icon: Minimize2, label: "Low Shrinkage" },
];

const HOLD_MS = 3000; // how long each position stays before sliding
const SLIDE_MS = 700; // slide animation duration

function getPerView() {
  if (typeof window === "undefined") return 5;
  const w = window.innerWidth;
  if (w < 1024) return 3;
  if (w < 1280) return 4;
  return 5;
}

export default function HighlightsMarquee() {
  const total = HIGHLIGHTS.length;
  const [perView, setPerView] = useState(getPerView);
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const onResize = () => setPerView(getPerView());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Restart from the first slide whenever the layout changes
  useEffect(() => {
    setAnimate(false);
    setIndex(0);
    const id = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(id);
  }, [perView]);

  const slidable = perView < total; // false when everything already fits
  const sliding = slidable && !reducedMotion;
  const stacked = perView === 3; // mobile / tablet layout

  // Auto-advance one item at a time
  useEffect(() => {
    if (!sliding || paused) return undefined;
    const id = setInterval(() => {
      setIndex((i) => (i >= total ? i : i + 1));
    }, HOLD_MS);
    return () => clearInterval(id);
  }, [sliding, paused, total]);

  // After sliding onto the cloned first items, jump back to the real start (invisible)
  function handleTransitionEnd(event) {
    if (event.target !== event.currentTarget) return;
    if (index >= total) {
      setAnimate(false);
      setIndex(0);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => setAnimate(true))
      );
    }
  }

  // Clone the first items at the end so the loop is seamless
  const list = sliding
    ? [...HIGHLIGHTS, ...HIGHLIGHTS.slice(0, perView)]
    : HIGHLIGHTS;

  const cellWidth = `${100 / perView}%`;

  return (
    <div className="mx-auto w-full max-w-[1920px] px-3 sm:px-6 lg:px-[2.6%]">
      <section
        aria-label="Product highlights"
        className="my-4 rounded-2xl bg-[#59320E] px-3 py-6 sm:my-6 sm:px-6 lg:px-8 lg:py-7"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className={
            slidable && reducedMotion ? "overflow-x-auto" : "overflow-hidden"
          }
        >
          <ul
            className="flex"
            onTransitionEnd={handleTransitionEnd}
            style={
              sliding
                ? {
                    transform: `translateX(-${(index * 100) / perView}%)`,
                    transition: animate
                      ? `transform ${SLIDE_MS}ms ease-in-out`
                      : "none",
                  }
                : undefined
            }
          >
            {list.map(({ icon: Icon, label }, i) => (
              <li
                key={`${label}-${i}`}
                aria-hidden={i >= total || undefined}
                style={{ width: cellWidth }}
                className={`flex shrink-0 ${
                  stacked
                    ? "flex-col items-center gap-2 px-1 text-center"
                    : "items-center gap-4 pr-3"
                }`}
              >
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#F2EFE6] text-[#59320E] 2xl:h-[72px] 2xl:w-[72px]">
                  <Icon
                    className="h-7 w-7 2xl:h-8 2xl:w-8"
                    strokeWidth={1.4}
                    aria-hidden="true"
                  />
                </span>
                <span
                  className={`font-medium leading-tight text-[#F2EFE6] ${
                    stacked ? "text-xs sm:text-sm" : "text-base 2xl:text-lg"
                  }`}
                >
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}