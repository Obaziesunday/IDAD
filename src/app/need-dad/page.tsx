"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { PhoneCall, AlertTriangle } from "lucide-react";

export default function NeedDadPage() {
  const t = useTranslations("needDad");
  const tNav = useTranslations("nav");

  return (
    <div>
      <div className="flex flex-col items-center pt-6 text-center">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <PhoneCall size={48} aria-hidden />
        </span>
        <span className="mt-5 rounded-full bg-ink px-4 py-1 text-sm font-bold uppercase tracking-wide text-white">
          {t("soonBadge")}
        </span>
        <h1 className="page-title mt-3">{t("title")}</h1>
        <p className="mt-3 text-lg text-gray-600">{t("body")}</p>
        <p className="mt-2 text-lg text-gray-600">{t("meanwhile")}</p>
      </div>

      <Link href="/" className="btn-primary mt-8">
        {tNav("home")}
      </Link>

      <div className="mt-8 flex gap-3 rounded-2xl border-2 border-red-200 bg-red-50 p-4 text-red-900">
        <AlertTriangle className="mt-0.5 shrink-0" size={26} aria-hidden />
        <div>
          <p className="text-lg font-bold">{t("safetyTitle")}</p>
          <p className="text-base">{t("safetyBody")}</p>
        </div>
      </div>
    </div>
  );
}
