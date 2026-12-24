const PATHS = {
  home: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  book: "M4 5a2 2 0 012-2h14v16H6a2 2 0 00-2 2V5zM4 21a2 2 0 002 2h14v-4",
  spark: "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z",
  calendar: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-4 4-6 8-6s7 2 8 6",
  mic: "M12 15a3 3 0 003-3V6a3 3 0 00-6 0v6a3 3 0 003 3zM5 11a7 7 0 0014 0M12 18v4",
  send: "M4 12l17-8-6 17-3-7-8-2z",
  speaker: "M4 9v6h4l6 5V4L8 9H4zM17 9a4 4 0 010 6M19.5 6.5a8 8 0 010 11",
  play: "M7 4l13 8-13 8V4z",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  check: "M5 13l4 4L19 7",
  close: "M6 6l12 12M18 6L6 18",
  refresh: "M20 11a8 8 0 10-2 6M20 5v6h-6",
  cards: "M8 8h12v13H8zM16 8V3H4v13h4",
  puzzle: "M4 8h4a2 2 0 114 0h4v4a2 2 0 110 4v4H4v-4a2 2 0 100-4V8z",
  chat: "M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5",
  headphones: "M4 14v-2a8 8 0 0116 0v2M4 14h4v6H6a2 2 0 01-2-2zM20 14h-4v6h2a2 2 0 002-2z",
  bot: "M5 9h14v10H5zM12 9V5M12 4h.01M9 13h.01M15 13h.01M9 16h6M2 13v3M22 13v3",
  target: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8zM12 12h.01",
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
  trophy: "M8 4h8v6a4 4 0 01-8 0zM8 6H4a4 4 0 004 5M16 6h4a4 4 0 01-4 5M12 14v4M8 21h8M9 18h6",
  lock: "M6 11h12v10H6zM8 11V8a4 4 0 018 0v3M12 15v2",
  flame: "M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-2 1-4 2-5 0 2 1 3 2 3 0-3 0-6 2-9z",
  moon: "M20 14A8 8 0 1110 4a7 7 0 0010 10z",
  sun: "M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19",
  arrow: "M5 12h14M13 6l6 6-6 6",
  chevron: "M6 9l6 6 6-6",
  sliders: "M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6",
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  );
}
