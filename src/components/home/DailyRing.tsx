const R = 42;
const LENGTH = 2 * Math.PI * R;

export function DailyRing({ value }: { value: number }) {
  const percent = Math.round(Math.min(1, value) * 100);
  return (
    <div className="relative size-28 shrink-0" role="img" aria-label={`Đã đạt ${percent}% mục tiêu ngày`}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={R} fill="none" strokeWidth="11" className="stroke-slate-100" />
        <circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - percent / 100)}
          className={`transition-[stroke-dashoffset] duration-700 ${percent === 100 ? "stroke-emerald-500" : "stroke-brand"} ${percent === 0 ? "opacity-0" : ""}`}
        />
      </svg>
      <p className="absolute inset-0 flex items-center justify-center text-2xl font-extrabold">{percent === 100 ? "🏆" : `${percent}%`}</p>
    </div>
  );
}
