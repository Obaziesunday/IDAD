"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Mail } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useApp } from "./Providers";
import { LanguageSelect } from "./LanguagePicker";
import { NotConnected } from "./NotConnected";

function GoogleLogo() {
  return (
    <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const t = useTranslations("auth");
  const tApp = useTranslations("app");
  const router = useRouter();
  const { locale } = useApp();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);

  const isSignup = mode === "signup";
  // After signing up, go and set up the home. After logging in, go home.
  const next = isSignup ? "/onboarding" : "/";

  async function handleEmail(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const origin = window.location.origin;

    const { data, error } = isSignup
      ? await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, language: locale },
            emailRedirectTo: `${origin}/auth/callback?next=${next}`,
          },
        })
      : await supabase.auth.signInWithPassword({ email, password });

    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    if (isSignup && !data.session) {
      setCheckEmail(true); // email confirmation is switched on in Supabase
      return;
    }
    router.push(next);
    router.refresh();
  }

  async function handleGoogle() {
    const supabase = getSupabase();
    if (!supabase) return;
    setError(null);
    const lang = isSignup ? `&lang=${locale}` : "";
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${next}${lang}` },
    });
    if (error) setError(error.message);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link href="/" className="text-2xl font-black tracking-tight text-brand-700">
          {tApp("name")}
        </Link>
        <LanguageSelect />
      </div>

      <h1 className="page-title">{isSignup ? t("signupTitle") : t("loginTitle")}</h1>
      <p className="mt-2 text-lg text-gray-600">{isSignup ? t("signupSubtitle") : t("loginSubtitle")}</p>

      {!isSupabaseConfigured ? (
        <div className="mt-6">
          <NotConnected />
        </div>
      ) : checkEmail ? (
        <div className="card mt-6 flex gap-3 border-2 border-green-200 bg-green-50">
          <Mail className="mt-1 shrink-0 text-green-700" size={26} aria-hidden />
          <p className="text-lg">{t("checkEmail")}</p>
        </div>
      ) : (
        <>
          <button type="button" onClick={handleGoogle} className="btn-secondary mt-6">
            <GoogleLogo />
            {t("google")}
          </button>

          <div className="my-5 flex items-center gap-3 text-gray-400">
            <span className="h-px flex-1 bg-gray-200" />
            <span className="text-base">{t("or")}</span>
            <span className="h-px flex-1 bg-gray-200" />
          </div>

          <form onSubmit={handleEmail} className="grid gap-4">
            {isSignup && (
              <label>
                <span className="field-label">{t("fullName")}</span>
                <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" required />
              </label>
            )}
            <label>
              <span className="field-label">{t("email")}</span>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" required />
            </label>
            <label>
              <span className="field-label">{t("password")}</span>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isSignup ? "new-password" : "current-password"}
                minLength={6}
                required
              />
              {isSignup && <span className="mt-1 block text-sm text-gray-500">{t("passwordHint")}</span>}
            </label>

            {error && (
              <p role="alert" className="rounded-2xl bg-red-50 p-3 text-base font-semibold text-red-800">
                {error}
              </p>
            )}

            <button type="submit" className="btn-primary" disabled={busy}>
              {busy ? "..." : isSignup ? t("signupButton") : t("loginButton")}
            </button>
          </form>
        </>
      )}

      <p className="mt-6 text-center text-lg">
        {isSignup ? t("haveAccount") : t("noAccount")}{" "}
        <Link href={isSignup ? "/login" : "/signup"} className="inline-block min-h-[48px] py-3 font-bold text-brand-700 underline">
          {isSignup ? t("goLogin") : t("goSignup")}
        </Link>
      </p>
      <Link href="/" className="btn-ghost mt-2">
        {t("browseInstead")}
      </Link>
    </div>
  );
}
