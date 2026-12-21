"use client";

import { useTranslations } from "next-intl";
import { HeartHandshake, LayoutGrid, Languages, Award } from "lucide-react";
import { BackLink } from "@/components/BackLink";

export default function VolunteerPage() {
  const t = useTranslations("volunteer");
  const tCat = useTranslations("category");

  const points = [
    { Icon: LayoutGrid, text: t("what1") },
    { Icon: Languages, text: t("what2") },
    { Icon: Award, text: t("what3") },
  ];

  return (
    <div>
      <BackLink label={tCat("backHome")} />
      <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-100 text-brand-700">
        <HeartHandshake size={44} aria-hidden />
      </span>
      <h1 className="page-title mt-4">{t("title")}</h1>
      <p className="mt-3 text-lg text-gray-600">{t("body")}</p>

      <ul className="mt-6 grid gap-3">
        {points.map(({ Icon, text }) => (
          <li key={text} className="card flex items-center gap-4">
            <Icon className="shrink-0 text-brand-600" size={28} aria-hidden />
            <span className="text-lg font-semibold">{text}</span>
          </li>
        ))}
      </ul>

      <p className="mt-6 rounded-2xl bg-gray-100 p-4 text-center text-lg font-semibold">{t("soon")}</p>
    </div>
  );
}
