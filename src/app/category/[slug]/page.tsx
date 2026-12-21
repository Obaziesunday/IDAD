"use client";

import { useTranslations } from "next-intl";
import { Clock, CheckCircle2 } from "lucide-react";
import { getCategory } from "@/lib/categories";
import { BackLink } from "@/components/BackLink";

export default function CategoryPage({ params }: { params: { slug: string } }) {
  const t = useTranslations("category");
  const tc = useTranslations("categories");
  const category = getCategory(params.slug);

  if (!category) {
    return (
      <div>
        <BackLink label={t("backHome")} />
        <p className="card text-lg">{t("notFound")}</p>
      </div>
    );
  }

  const { Icon } = category;
  const examples = tc.raw(`${category.slug}.examples`) as string[];

  return (
    <div>
      <BackLink label={t("backHome")} />

      <div className={`flex items-center gap-4 rounded-3xl border-2 p-5 ${category.tile}`}>
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm">
          <Icon size={36} strokeWidth={2.2} aria-hidden />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold leading-tight text-ink">{tc(`${category.slug}.name`)}</h1>
          <p className="text-base text-gray-700">{tc(`${category.slug}.blurb`)}</p>
        </div>
      </div>

      <h2 className="mb-3 mt-7 text-xl font-bold">{t("examplesTitle")}</h2>
      <ul className="grid gap-2">
        {examples.map((title) => (
          <li key={title} className="flex min-h-[56px] items-center gap-3 rounded-2xl border-2 border-gray-100 bg-gray-50 px-4 text-lg font-semibold text-gray-700">
            <CheckCircle2 className="shrink-0 text-gray-300" size={24} aria-hidden />
            {title}
          </li>
        ))}
      </ul>

      <div className="card mt-6 flex gap-4 border-2 border-brand-100 bg-brand-50">
        <Clock className="mt-1 shrink-0 text-brand-700" size={28} aria-hidden />
        <div>
          <p className="text-xl font-bold">{t("comingSoonTitle")}</p>
          <p className="mt-1 text-base text-gray-700">{t("comingSoonBody")}</p>
        </div>
      </div>
    </div>
  );
}
