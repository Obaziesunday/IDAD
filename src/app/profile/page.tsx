"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { UserCircle2, HeartHandshake, ChevronRight, LogOut, Pencil, Building2, Flame, Car, Gauge } from "lucide-react";
import { useApp } from "@/components/Providers";
import { LanguageList } from "@/components/LanguagePicker";
import { NotConnected } from "@/components/NotConnected";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { readLocalSetup, hasAnyHomeDetail } from "@/lib/local";
import type { HomeDetails, Level } from "@/lib/types";

export default function ProfilePage() {
  const t = useTranslations("profile");
  const ta = useTranslations("auth");
  const to = useTranslations("onboarding");
  const tl = useTranslations("levels");
  const tc = useTranslations("common");
  const { authReady, user, profile, home, signOut } = useApp();

  // Guests: show what they saved on this phone
  const [localLevel, setLocalLevel] = useState<Level | null>(null);
  const [localHome, setLocalHome] = useState<HomeDetails | null>(null);
  useEffect(() => {
    const local = readLocalSetup();
    setLocalLevel(local.level);
    setLocalHome(hasAnyHomeDetail(local.home) ? local.home : null);
  }, []);

  const level = user ? profile?.level ?? null : localLevel;
  const shownHome = user ? home : localHome;

  const homeRows: { Icon: typeof Car; label: string; value: string }[] = [];
  if (shownHome) {
    const place = [shownHome.property_type ? to(shownHome.property_type) : null, shownHome.country].filter(Boolean).join(", ");
    if (place) homeRows.push({ Icon: Building2, label: t("home"), value: place });
    const boiler = [shownHome.boiler_make, shownHome.boiler_model].filter(Boolean).join(" ");
    if (boiler) homeRows.push({ Icon: Flame, label: t("boiler"), value: boiler });
    const car = [shownHome.car_make, shownHome.car_model, shownHome.car_year].filter(Boolean).join(" ");
    if (car) homeRows.push({ Icon: Car, label: t("car"), value: car });
  }

  return (
    <div>
      <h1 className="page-title">{t("title")}</h1>

      {/* Who you are */}
      <section className="card mt-5">
        {!authReady ? (
          <p className="text-lg text-gray-500">{tc("loading")}</p>
        ) : user ? (
          <div className="flex items-center gap-4">
            <UserCircle2 className="shrink-0 text-brand-600" size={56} strokeWidth={1.6} aria-hidden />
            <div className="min-w-0">
              <p className="truncate text-xl font-bold">{profile?.full_name || user.user_metadata?.full_name || user.email}</p>
              <p className="truncate text-base text-gray-600">{user.email}</p>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-xl font-bold">{t("guest")}</p>
            <p className="mt-1 text-base text-gray-600">{t("guestBody")}</p>
            {isSupabaseConfigured ? (
              <div className="mt-4 grid gap-3">
                <Link href="/signup" className="btn-primary">
                  {ta("goSignup")}
                </Link>
                <Link href="/login" className="btn-secondary">
                  {ta("goLogin")}
                </Link>
              </div>
            ) : (
              <div className="mt-4">
                <NotConnected />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Level + home */}
      <section className="card mt-4">
        <div className="flex items-center gap-3">
          <Gauge className="shrink-0 text-gray-500" size={24} aria-hidden />
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">{t("level")}</p>
            <p className="text-lg font-bold">{level ? tl(level) : t("noLevel")}</p>
          </div>
        </div>
        <hr className="my-4 border-gray-100" />
        {homeRows.length > 0 ? (
          <ul className="grid gap-3">
            {homeRows.map(({ Icon, label, value }) => (
              <li key={label} className="flex items-center gap-3">
                <Icon className="shrink-0 text-gray-500" size={24} aria-hidden />
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">{label}</p>
                  <p className="text-lg font-bold">{value}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-lg text-gray-600">{t("noHome")}</p>
        )}
        <Link href="/onboarding" className="btn-secondary mt-5">
          <Pencil size={20} aria-hidden />
          {t("editHome")}
        </Link>
      </section>

      {/* Language */}
      <section className="mt-6">
        <h2 className="mb-3 text-xl font-bold">{t("language")}</h2>
        <LanguageList />
      </section>

      {/* Volunteer */}
      <Link href="/volunteer" className="card mt-6 flex items-center gap-4 border-2 border-brand-100 bg-brand-50">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-brand-700">
          <HeartHandshake size={28} aria-hidden />
        </span>
        <span className="flex-1">
          <span className="block text-lg font-bold">{t("volunteerTitle")}</span>
          <span className="block text-base text-gray-600">{t("volunteerBody")}</span>
        </span>
        <ChevronRight className="text-brand-700" aria-hidden />
      </Link>

      {user && (
        <button type="button" onClick={signOut} className="btn-ghost mt-6 text-gray-600">
          <LogOut size={20} aria-hidden />
          {ta("logout")}
        </button>
      )}
    </div>
  );
}
