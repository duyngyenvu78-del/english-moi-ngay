"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { checkReminder } from "@/lib/reminder";
import { track, useAppState, useSaveFailed } from "@/lib/storage";
import { Celebration } from "./Celebration";
import { Icon, type IconName } from "./Icons";
import { Splash } from "./Splash";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Trang chủ", icon: "home" },
  { href: "/learn", label: "Học", icon: "book" },
  { href: "/tutor", label: "AI Agent", icon: "spark" },
  { href: "/plan", label: "Lộ trình", icon: "calendar" },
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
  useTheme();
  useReminder();
  useStudyTimer(["/learn", "/tutor", "/plan"].includes(path));

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return (
    <div className="relative mx-auto min-h-dvh max-w-md bg-slate-50 sm:shadow-2xl lg:max-w-xl">
      <main className="pt-[env(safe-area-inset-top)] pb-[var(--nav-h)]">
        {saveFailed && (
          <p role="alert" className="bg-[#e11d48] px-4 py-2 text-sm text-white">
            Bộ nhớ trình duyệt đầy hoặc bị chặn: tiến độ chưa được lưu.
          </p>
        )}
        {ready ? children : <p className="p-10 text-center text-slate-400">English Studio…</p>}
      </main>
      <nav aria-label="Điều hướng chính" className="fixed inset-x-0 bottom-0 z-40 mx-auto h-[var(--nav-h)] max-w-md border-t border-slate-200 bg-surface pb-[env(safe-area-inset-bottom)] lg:max-w-xl">
        <ul className="grid h-full grid-cols-5">
          {TABS.map((tab) => {
            const on = tab.href === "/" ? path === "/" : path.startsWith(tab.href);
            const center = tab.href === "/tutor";
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={on ? "page" : undefined}
                  className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition active:scale-90 ${on ? "text-indigo-600" : "text-slate-400"}`}
                >
                  {center ? (
                    <span className={`-mt-6 flex size-13 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8b6cff] to-[#5a2fe0] text-white shadow-lg ring-4 ring-surface ${on ? "scale-110" : ""}`}>
                      <Icon name={tab.icon} className="size-7" />
                    </span>
                  ) : (
                    <span className={`flex h-8 w-12 items-center justify-center rounded-full transition-colors ${on ? "bg-indigo-100" : ""}`}>
                      <Icon name={tab.icon} className="size-6" />
                    </span>
                  )}
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {ready && <Celebration />}
      <Splash />
    </div>
  );
}
