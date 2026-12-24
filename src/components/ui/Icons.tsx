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
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  );
}
