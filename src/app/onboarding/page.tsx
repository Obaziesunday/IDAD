"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Building2, Home as HomeIcon, Check, PartyPopper } from "lucide-react";
import { useApp } from "@/components/Providers";
import { LanguageList } from "@/components/LanguagePicker";
import { getSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { readLocalSetup, writeLocalSetup } from "@/lib/local";
import { EMPTY_HOME, LEVELS, type HomeDetails, type Level } from "@/lib/types";

const TOTAL_STEPS = 3;

export default function OnboardingPage() {
  const t = useTranslations("onboarding");
  const tc = useTranslations("common");
  const tl = useTranslations("levels");
  const router = useRouter();
  const { authReady, user, profile, home: savedHome, refreshAccount } = useApp();

  const [step, setStep] = useState(1);
  const [level, setLevel] = useState<Level | null>(null);
  const [home, setHome] = useState<HomeDetails>({ ...EMPTY_HOME });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [done, setDone] = useState(false);
  const prefilled = useRef(false);

  // Fill in answers we already know (from the account, or from this phone).
  useEffect(() => {
    if (!authReady || prefilled.current) return;
    prefilled.current = true;
    const local = readLocalSetup();
    setLevel(profile?.level ?? local.level);
    setHome(savedHome ? { ...EMPTY_HOME, ...savedHome } : local.home);
  }, [authReady, profile, savedHome]);

  function update<K extends keyof HomeDetails>(key: K, value: HomeDetails[K]) {
    setHome((h) => ({ ...h, [key]: value }));
  }

  function cleanHome(): HomeDetails {
    const trim = (v: string | null) => (v && v.trim() ? v.trim() : null);
    const year = home.car_year && home.car_year >= 1950 && home.car_year <= 2100 ? home.car_year : null;
    return {
      property_type: home.property_type,
      country: trim(home.country),
      boiler_make: trim(home.boiler_make),
      boiler_model: trim(home.boiler_model),
      car_make: trim(home.car_make),
      car_model: trim(home.car_model),
      car_year: year,
    };
  }

  // Save on the phone always. Also save to the account if logged in.
  async function save(goTo?: string) {
    setSaving(true);
    setError(false);
    const cleaned = cleanHome();
    const supabase = getSupabase();
    let synced = false;

    if (supabase && user) {
      const [p, h] = await Promise.all([
        supabase.from("profiles").update({ level, country: cleaned.country }).eq("id", user.id),
        supabase.from("home_profiles").upsert({ user_id: user.id, ...cleaned }, { onConflict: "user_id" }),
      ]);
      if (p.error || h.error) {
        setError(true);
      } else {
        synced = true;
        await refreshAccount();
      }
    }
    writeLocalSetup({ level, home: cleaned, needsSync: !synced });
    setSaving(false);
    if (goTo) router.push(goTo);
    else setDone(true);
  }

  // ---------------- Finished screen ----------------
  if (done) {
    return (
      <div className="flex min-h-[70dvh] flex-col justify-center text-center">
        <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-100 text-green-700">
          <PartyPopper size={48} aria-hidden />
        </span>
        <h1 className="page-title mt-5">{t("doneTitle")}</h1>
        {!user && (
          <>
            <p className="mt-3 text-lg text-gray-600">{t("savedLocally")}</p>
            {isSupabaseConfigured && (
              <Link href="/signup" className="btn-primary mt-6">
                {t("makeAccount")}
              </Link>
            )}
          </>
        )}
        <Link href="/" className={`${user ? "btn-primary mt-8" : "btn-secondary mt-3"}`}>
          {t("goHome")}
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Progress + skip */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <span className="text-base font-semibold text-gray-500">{t("stepOf", { step, total: TOTAL_STEPS })}</span>
        <button type="button" onClick={() => save("/")} className="min-h-[48px] rounded-full px-4 text-base font-semibold text-gray-600 underline">
          {tc("skip")}
        </button>
      </div>
      <div className="mb-6 flex gap-2" aria-hidden>
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <span key={i} className={`h-2 flex-1 rounded-full ${i < step ? "bg-brand-500" : "bg-gray-200"}`} />
        ))}
      </div>

      {/* Step 1: language */}
      {step === 1 && (
        <section>
          <h1 className="page-title">{t("languageTitle")}</h1>
          <p className="mb-5 mt-2 text-lg text-gray-600">{t("languageBody")}</p>
          <LanguageList />
        </section>
      )}

      {/* Step 2: level */}
      {step === 2 && (
        <section>
          <h1 className="page-title">{t("levelTitle")}</h1>
          <p className="mb-5 mt-2 text-lg text-gray-600">{t("levelBody")}</p>
          <ul className="grid gap-3" role="radiogroup">
            {LEVELS.map((l) => {
              const selected = level === l;
              return (
                <li key={l}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setLevel(l)}
                    className={`flex min-h-[76px] w-full items-center justify-between gap-3 rounded-2xl border-2 px-5 py-3 text-left ${
                      selected ? "border-brand-500 bg-brand-50" : "border-gray-200 bg-white"
                    }`}
                  >
                    <span>
                      <span className="block text-lg font-bold">{tl(l)}</span>
                      <span className="block text-base text-gray-600">{tl(`${l}_body`)}</span>
                    </span>
                    {selected && <Check className="shrink-0 text-brand-600" size={26} strokeWidth={3} aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Step 3: home */}
      {step === 3 && (
        <section>
          <h1 className="page-title">{t("homeTitle")}</h1>
          <p className="mb-5 mt-2 text-lg text-gray-600">{t("homeBody")}</p>

          <fieldset>
            <legend className="field-label">{t("propertyType")}</legend>
            <div className="grid grid-cols-2 gap-3">
              {(["flat", "house"] as const).map((type) => {
                const Icon = type === "flat" ? Building2 : HomeIcon;
                const selected = home.property_type === type;
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => update("property_type", selected ? null : type)}
                    className={`flex min-h-[88px] flex-col items-center justify-center gap-1 rounded-2xl border-2 text-lg font-bold ${
                      selected ? "border-brand-500 bg-brand-50 text-brand-700" : "border-gray-200 bg-white"
                    }`}
                  >
                    <Icon size={30} aria-hidden />
                    {t(type)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-5 grid gap-4">
            <TextField label={t("country")} placeholder={t("countryPlaceholder")} value={home.country} onChange={(v) => update("country", v)} autoComplete="country-name" />
            <TextField label={t("boilerMake")} placeholder={t("boilerMakePlaceholder")} value={home.boiler_make} onChange={(v) => update("boiler_make", v)} />
            <TextField label={t("boilerModel")} placeholder={t("boilerModelPlaceholder")} value={home.boiler_model} onChange={(v) => update("boiler_model", v)} />
            <TextField label={t("carMake")} placeholder={t("carMakePlaceholder")} value={home.car_make} onChange={(v) => update("car_make", v)} />
            <TextField label={t("carModel")} placeholder={t("carModelPlaceholder")} value={home.car_model} onChange={(v) => update("car_model", v)} />
            <label>
              <span className="field-label">{t("carYear")}</span>
              <input
                className="input"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                placeholder={t("carYearPlaceholder")}
                value={home.car_year ?? ""}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
                  update("car_year", digits ? Number(digits) : null);
                }}
              />
            </label>
          </div>
        </section>
      )}

      {error && (
        <p role="alert" className="mt-5 rounded-2xl bg-red-50 p-3 text-base font-semibold text-red-800">
          {tc("somethingWrong")}
        </p>
      )}

      {/* Bottom buttons */}
      <div className="mt-8 grid gap-3">
        {step < TOTAL_STEPS ? (
          <button type="button" className="btn-primary" onClick={() => setStep((s) => s + 1)}>
            {tc("next")}
          </button>
        ) : (
          <button type="button" className="btn-primary" disabled={saving} onClick={() => save()}>
            {saving ? tc("saving") : t("finish")}
          </button>
        )}
        {step > 1 && (
          <button type="button" className="btn-secondary" onClick={() => setStep((s) => s - 1)}>
            {tc("back")}
          </button>
        )}
      </div>
    </div>
  );
}

function TextField({
  label,
  placeholder,
  value,
  onChange,
  autoComplete,
}: {
  label: string;
  placeholder: string;
  value: string | null;
  onChange: (v: string) => void;
  autoComplete?: string;
}) {
  return (
    <label>
      <span className="field-label">{label}</span>
      <input className="input" placeholder={placeholder} value={value ?? ""} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} />
    </label>
  );
}
