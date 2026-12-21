"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Download, X } from "lucide-react";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<unknown> };

// Registers the offline helper and shows an "Install" banner on Android/Chrome.
// (On iPhone people use Share > Add to Home Screen. See the README.)
export function PwaSetup() {
  const t = useTranslations("install");
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      if (localStorage.getItem("askdad_install_dismissed")) return;
      setInstallEvent(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!installEvent) return null;

  return (
    <div className="fixed inset-x-0 bottom-[76px] z-30 px-4" style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
      <div className="mx-auto flex max-w-[448px] items-center gap-3 rounded-2xl bg-ink p-3 pl-4 text-white shadow-lg">
        <Download size={24} aria-hidden className="shrink-0" />
        <p className="flex-1 text-base font-semibold">{t("title")}</p>
        <button
          className="min-h-[48px] rounded-xl bg-brand-500 px-4 font-bold"
          onClick={async () => {
            await installEvent.prompt();
            setInstallEvent(null);
          }}
        >
          {t("button")}
        </button>
        <button
          aria-label={t("dismiss")}
          className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl"
          onClick={() => {
            localStorage.setItem("askdad_install_dismissed", "1");
            setInstallEvent(null);
          }}
        >
          <X size={22} aria-hidden />
        </button>
      </div>
    </div>
  );
}
