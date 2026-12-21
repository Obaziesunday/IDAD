"use client";

import { NextIntlClientProvider } from "next-intl";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
  LOCALE_COOKIE,
  LOCALE_STORAGE_KEY,
  getMessages,
  isSupportedLocale,
} from "@/i18n/languages";
import { getSupabase } from "@/lib/supabase/client";
import { readLocalSetup, writeLocalSetup, hasAnyHomeDetail } from "@/lib/local";
import type { HomeDetails, Profile } from "@/lib/types";

// ---------------------------------------------------------------------
// What every page can ask for
// ---------------------------------------------------------------------
type AppState = {
  locale: string;
  setLocale: (code: string) => void;
  authReady: boolean;
  user: User | null;
  profile: Profile | null;
  home: HomeDetails | null;
  refreshAccount: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AppContext = createContext<AppState | null>(null);

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <Providers>");
  return ctx;
}

function rememberLocaleOnDevice(code: string) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, code);
  } catch {}
  document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.lang = code;
}

export function Providers({ initialLocale, children }: { initialLocale: string; children: React.ReactNode }) {
  const [locale, setLocaleState] = useState(initialLocale);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [home, setHome] = useState<HomeDetails | null>(null);
  const userRef = useRef<User | null>(null);

  // 1. On first load, use the language saved on this phone.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isSupportedLocale(saved) && saved !== initialLocale) {
        setLocaleState(saved);
        rememberLocaleOnDevice(saved);
      }
    } catch {}
  }, [initialLocale]);

  // 2. Change language instantly, and save it to the account if logged in.
  const setLocale = useCallback((code: string) => {
    if (!isSupportedLocale(code)) return;
    setLocaleState(code);
    rememberLocaleOnDevice(code);
    const supabase = getSupabase();
    const current = userRef.current;
    if (supabase && current) {
      supabase.from("profiles").update({ language: code }).eq("id", current.id).then(() => {});
      setProfile((p) => (p ? { ...p, language: code } : p));
    }
  }, []);

  // 3. Load the person's profile and home from Supabase.
  const loadAccount = useCallback(async (u: User) => {
    const supabase = getSupabase();
    if (!supabase) return;

    let { data: prof } = await supabase.from("profiles").select("*").eq("id", u.id).maybeSingle();

    // Safety net: make the profile row if it is missing.
    if (!prof) {
      const current = localStorage.getItem(LOCALE_STORAGE_KEY);
      const { data } = await supabase
        .from("profiles")
        .upsert({
          id: u.id,
          email: u.email,
          full_name: u.user_metadata?.full_name ?? u.user_metadata?.name ?? null,
          language: isSupportedLocale(current) ? current : "en",
        })
        .select()
        .maybeSingle();
      prof = data;
    }

    // Copy anything the person filled in as a guest into their account.
    const local = readLocalSetup();
    if (local.needsSync) {
      if (local.level) {
        await supabase.from("profiles").update({ level: local.level }).eq("id", u.id);
        if (prof) prof.level = local.level;
      }
      if (hasAnyHomeDetail(local.home)) {
        await supabase.from("home_profiles").upsert({ user_id: u.id, ...local.home }, { onConflict: "user_id" });
      }
      writeLocalSetup({ ...local, needsSync: false });
    }

    const { data: homeRow } = await supabase
      .from("home_profiles")
      .select("property_type,country,boiler_make,boiler_model,car_make,car_model,car_year")
      .eq("user_id", u.id)
      .maybeSingle();

    setProfile(prof as Profile | null);
    setHome((homeRow as HomeDetails | null) ?? null);

    // The language saved on the account follows the person to any device.
    if (prof && isSupportedLocale(prof.language)) {
      setLocaleState(prof.language);
      rememberLocaleOnDevice(prof.language);
    }
  }, []);

  const refreshAccount = useCallback(async () => {
    if (userRef.current) await loadAccount(userRef.current);
  }, [loadAccount]);

  // 4. Watch for log in / log out.
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setAuthReady(true);
      return;
    }
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      const changed = u?.id !== userRef.current?.id;
      userRef.current = u;
      setUser(u);
      if (!u) {
        setProfile(null);
        setHome(null);
        setAuthReady(true);
        return;
      }
      if (changed) {
        // Run outside the auth callback (Supabase recommends this).
        setTimeout(() => {
          loadAccount(u).finally(() => setAuthReady(true));
        }, 0);
      } else {
        setAuthReady(true);
      }
    });
    return () => data.subscription.unsubscribe();
  }, [loadAccount]);

  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    if (supabase) await supabase.auth.signOut();
  }, []);

  const value = useMemo<AppState>(
    () => ({ locale, setLocale, authReady, user, profile, home, refreshAccount, signOut }),
    [locale, setLocale, authReady, user, profile, home, refreshAccount, signOut],
  );

  return (
    <AppContext.Provider value={value}>
      <NextIntlClientProvider locale={locale} messages={getMessages(locale)} timeZone="Europe/London">
        {children}
      </NextIntlClientProvider>
    </AppContext.Provider>
  );
}
