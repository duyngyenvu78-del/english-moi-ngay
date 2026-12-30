"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { ensureCourse } from "@/lib/course";
import { checkReminder } from "@/lib/reminder";
import { track, useAppState, useSaveFailed } from "@/lib/storage";
import { Celebration } from "./Celebration";
import { Icon, type IconName } from "./Icons";
import { Splash } from "./Splash";
import { StatusBanners } from "./StatusBanners";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Trang chủ", icon: "home" },
  { href: "/plan", label: "Lộ trình", icon: "calendar" },
  { href: "/learn", label: "Học tập", icon: "book" },
  { href: "/tutor", label: "AI Tutor", icon: "spark" },
  { href: "/profile", label: "Cá nhân", icon: "user" },
];

const noop = () => () => {};

/** Counts study minutes while a learning screen is visible and recently touched. */
function useStudyTimer(active: boolean) {
  useEffect(() => {
    if (!active) return;
    let last = Date.now();
    const touch = () => (last = Date.now());
    const events = ["pointerdown", "keydown", "scroll"] as const;
    events.forEach((e) => window.addEventListener(e, touch, { passive: true, capture: true }));
    const id = setInterval(() => {
      const busy = window.speechSynthesis?.speaking;
      if (document.visibilityState === "visible" && (busy || Date.now() - last < 90_000)) track({ minutes: 0.25 });
    }, 15_000);
    return () => {
      clearInterval(id);
      events.forEach((e) => window.removeEventListener(e, touch, { capture: true }));
    };
  }, [active]);
}

/** Keeps the .dark class on <html> in step with the setting and, for "system", the OS. */
function useTheme() {
  const { theme } = useAppState().settings;
  const ready = useSyncExternalStore(noop, () => true, () => false);
  useEffect(() => {
    if (!ready) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#131120" : "#6c44ee");
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme, ready]);
}

/** Checks for a due reminder while the app is open and whenever it comes back to the foreground. */
function useReminder() {
  useEffect(() => {
    if (!("Notification" in window)) return;
    const check = () => void checkReminder();
    check();
    const id = setInterval(check, 30_000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  // Everything below depends on localStorage and today's date, so render it on the client only.
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const saveFailed = useSaveFailed();
  const hasCourse = !!useAppState().course;
  useEffect(() => {
    if (ready && !hasCourse) ensureCourse();
  }, [ready, hasCourse]);
  useTheme();
  useReminder();
  useStudyTimer(["/learn", "/tutor", "/plan"].includes(path));

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return (
    <div className="min-h-dvh lg:pl-64">
      <main className="relative mx-auto min-h-dvh w-full max-w-xl pt-[env(safe-area-inset-top)] pb-[var(--nav-h)] lg:max-w-4xl lg:px-4">
        {saveFailed && (
          <p role="alert" className="bg-[#e11d48] px-4 py-2 text-sm text-white">
            Bộ nhớ trình duyệt đầy hoặc bị chặn: tiến độ chưa được lưu.
          </p>
        )}
        {ready ? (
          <div key={path} className="page-in">
            {children}
          </div>
        ) : (
          <p className="p-10 text-center text-slate-400">English Studio…</p>
        )}
      </main>
      <nav
        aria-label="Điều hướng chính"
        className="fixed inset-x-0 bottom-0 z-40 h-[var(--nav-h)] border-t border-slate-200 bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur max-lg:h-[var(--nav-h)] lg:inset-y-0 lg:right-auto lg:h-auto lg:w-64 lg:border-t-0 lg:border-r lg:p-4"
      >
        <p className="mb-6 hidden items-center gap-3 px-2 text-lg font-extrabold lg:flex">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon.svg" alt="" width={36} height={36} className="rounded-xl" />
          English Studio
        </p>
        <ul className="mx-auto grid h-full max-w-xl grid-cols-5 lg:flex lg:h-auto lg:flex-col lg:gap-1">
          {TABS.map((tab) => {
            const on = tab.href === "/" ? path === "/" : path.startsWith(tab.href);
            const center = tab.href === "/tutor";
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={on ? "page" : undefined}
                  className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] font-semibold transition active:scale-95 lg:h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:text-sm ${
                    on ? "text-indigo-700 lg:bg-indigo-50" : "text-slate-500 hover:text-indigo-700 lg:hover:bg-slate-100"
                  }`}
                >
                  <span
                    className={`flex h-7 w-12 items-center justify-center rounded-full transition lg:h-auto lg:w-auto lg:bg-transparent lg:bg-none lg:text-inherit lg:shadow-none ${
                      center ? "bg-gradient-to-br from-[#7c5cff] to-[#4f37dd] text-white shadow-glow" : on ? "bg-indigo-100" : ""
                    }`}
                  >
                    <Icon name={tab.icon} className="size-5.5" />
                  </span>
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {ready && <Celebration />}
      {ready && <StatusBanners />}
      <Splash />
    </div>
  );
}
