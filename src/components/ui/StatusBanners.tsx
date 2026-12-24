"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

const SEEN = "english-studio:install-hint";

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
}

function subscribeOnline(listener: () => void) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

function OfflineBadge() {
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  if (online) return null;
  return (
    <p role="status" className="pointer-events-none fixed top-[calc(0.25rem+env(safe-area-inset-top))] left-1/2 z-[45] -translate-x-1/2 rounded-full bg-[#171533] px-3 py-1 text-xs font-semibold whitespace-nowrap text-white shadow-lift">
      📴 Đang học offline
    </p>
  );
}

let eligible: boolean | null = null;

/** Mobile browser, not installed, never shown before. Decided once per page load. */
function canSuggestInstall() {
  eligible ??=
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) &&
    !window.matchMedia("(display-mode: standalone)").matches &&
    !(navigator as Navigator & { standalone?: boolean }).standalone &&
    !window.localStorage.getItem(SEEN);
  return eligible;
}

function InstallBanner() {
  const show = useSyncExternalStore(() => () => {}, canSuggestInstall, () => false);
  const [closed, setClosed] = useState(false);
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const path = usePathname();
  // The tutor keeps its input at the bottom, so wait for another screen there.
  const visible = show && !closed && path !== "/tutor";

  useEffect(() => {
    if (visible) window.localStorage.setItem(SEEN, "1");
  }, [visible]);

  useEffect(() => {
    const save = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallEvent);
    };
    const done = () => setClosed(true);
    window.addEventListener("beforeinstallprompt", save);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", save);
      window.removeEventListener("appinstalled", done);
    };
  }, []);

  if (!visible) return null;
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);

  return (
    <aside aria-label="Cài ứng dụng" className="fixed inset-x-3 bottom-[calc(var(--nav-h)+0.5rem)] z-40 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-indigo-200 bg-surface p-3 text-sm shadow-lift">
      <p className="min-w-0 flex-1">
        <b className="block">Cài English Studio ra màn hình chính</b>
        {ios ? "Safari: nút Chia sẻ → Thêm vào MH chính." : "Menu ⋮ của trình duyệt → Cài đặt ứng dụng."}
      </p>
      {install && (
        <button
          type="button"
          onClick={() => {
            void install.prompt();
            setClosed(true);
          }}
          className="min-h-10 shrink-0 rounded-xl bg-brand px-3 font-semibold text-white"
        >
          Cài đặt
        </button>
      )}
      <button type="button" aria-label="Đóng" onClick={() => setClosed(true)} className="size-10 shrink-0 rounded-full bg-slate-100">
        ✕
      </button>
    </aside>
  );
}

export function StatusBanners() {
  return (
    <>
      <OfflineBadge />
      <InstallBanner />
    </>
  );
}
