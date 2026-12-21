"use client";

import { useTranslations } from "next-intl";
import { Info } from "lucide-react";

// Shown on login pages when Supabase keys have not been added yet.
export function NotConnected() {
  const t = useTranslations("auth");
  return (
    <div className="flex gap-3 rounded-2xl border-2 border-amber-200 bg-amber-50 p-4 text-amber-900">
      <Info className="mt-0.5 shrink-0" size={22} aria-hidden />
      <div>
        <p className="font-bold">{t("notConnectedTitle")}</p>
        <p className="text-base">{t("notConnectedBody")}</p>
      </div>
    </div>
  );
}
