import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DEFAULT_MESSAGES = ['Cash on Delivery Available'];

// Accepts strings or { id, text } objects
const toText = (m) => (typeof m === 'string' ? m : m?.text ?? '');

export default function AnnouncementBar({ messages }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const source =
    Array.isArray(messages) && messages.length > 0 ? messages : DEFAULT_MESSAGES;
  const items = source.map(toText).filter(Boolean);
  const count = items.length;

  const go = (step) => setIndex((i) => (i + step + count) % count);

  useEffect(() => {
    if (count < 2 || paused) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 4000);
    return () => clearInterval(id);
  }, [count, paused]);

  if (count === 0) return null;

  return (
    <div
      className="relative flex h-12 items-center justify-center bg-[#59320E] px-12 text-[#F2EFE6]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="region"
      aria-label="Announcements"
    >
      {count > 1 && (
        <button
          type="button"
          aria-label="Previous announcement"
          onClick={() => go(-1)}
          className="absolute left-3 p-1.5 text-[#F2EFE6] hover:opacity-70 sm:left-5"
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
      )}

      <p
        className="truncate text-sm font-medium tracking-wide text-[#F2EFE6]"
        aria-live="polite"
      >
        {items[index % count]}
      </p>

      {count > 1 && (
        <button
          type="button"
          aria-label="Next announcement"
          onClick={() => go(1)}
          className="absolute right-3 p-1.5 text-[#F2EFE6] hover:opacity-70 sm:right-5"
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}