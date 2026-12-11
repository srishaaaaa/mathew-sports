"use client";

import { useState, type CSSProperties } from "react";
import {
  AlertCircle,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  ReceiptText,
  BarChart3,
  Zap,
  ScanBarcode,
} from "lucide-react";
import { loginAction } from "./actions";
import InstallPrompt, { LOGIN_AT_KEY, NEUTRAL_BRAND } from "@/app/install-prompt";

// Neutral, shop-agnostic palette.
const vars = {
  "--l-accent": "#2DD4BF",
  "--l-accent-dark": "#0D9488",
  "--l-on-accent": "#04201C",
} as CSSProperties;

const FEATURES = [
  { icon: ReceiptText, label: "Fast billing", text: "Ring up sales and print invoices in seconds." },
  { icon: BarChart3, label: "Live analytics", text: "Sales, stock and trends at a glance." },
  { icon: Zap, label: "Works anywhere", text: "A, thermal and phone-friendly receipts." },
];

export default function LoginForm() {
  const [passcode, setPasscode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const orbA = "#2DD4BF";
  const orbB = "#6366F1";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await loginAction({ passcode });
      if (res.ok) {
        try { localStorage.setItem(LOGIN_AT_KEY, String(Date.now())); } catch {}
        window.location.assign(res.redirect);
        return; // keep the spinner while the next page loads
      }
      setError(res.error);
    } catch (err) {
      console.error(err);
      setError("Couldn't reach the server. Check your connection and try again.");
    }
    setBusy(false);
  };

  const clearError = () => error && setError("");

  return (
    <main
      style={vars}
      className="min-h-dvh bg-[#0F0F0F] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden font-sans"
    >
      {/* Abstract background orbs */}
      <div
        className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full blur-[120px] mix-blend-screen animate-pulse opacity-25 transition-colors duration-700"
        style={{ backgroundColor: orbA }}
      />
      <div
        className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full blur-[120px] mix-blend-screen animate-pulse opacity-15 transition-colors duration-700"
        style={{ backgroundColor: orbB, animationDelay: "2s" }}
      />

      <div className="relative z-10 w-full max-w-6xl flex flex-col lg:flex-row items-center gap-8 lg:gap-20 py-4 sm:py-8">
        {/* ── Left: branding ─────────────────────────────────── */}
        <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl border border-white/10 shadow-2xl mb-5 sm:mb-8 flex items-center justify-center bg-gradient-to-br from-[var(--l-accent)] to-[var(--l-accent-dark)] text-[var(--l-on-accent)] hover:scale-105 transition-transform duration-500 animate-in fade-in zoom-in-90">
            <ScanBarcode className="w-10 h-10" strokeWidth={2} />
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-4 sm:mb-6 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-[var(--l-accent)] animate-pulse transition-colors duration-500" />
            <span className="text-[10px] font-bold text-white/80 tracking-widest uppercase">
              System Online
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-white/90 to-white/40 tracking-tight leading-[1.1] mb-3 sm:mb-6">
            POS Billing <br /> System.
          </h1>
          <p className="text-white/50 text-base md:text-lg font-medium leading-relaxed max-w-md mb-2 lg:mb-8">
            Manage sales, invoices and reports from one fast, simple portal.
          </p>
          <ul className="hidden lg:block space-y-4 text-left">
            {FEATURES.map(({ icon: Icon, label, text }) => (
              <li key={label} className="flex items-center gap-4">
                <span className="w-10 h-10 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[var(--l-accent)]">
                  <Icon className="w-5 h-5" />
                </span>
                <span>
                  <span className="block text-sm font-bold text-white/85">{label}</span>
                  <span className="block text-xs text-white/40">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* ── Right: login card ──────────────────────────────── */}
        <div className="w-full lg:w-1/2 max-w-md mx-auto">
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-8 md:p-10 shadow-[0_20px_70px_rgba(0,0,0,0.5)] relative overflow-hidden group">
            {/* card internal glow */}
            <div className="absolute -top-24 -right-24 w-48 h-48 rounded-full blur-[60px] opacity-0 group-hover:opacity-25 transition-opacity duration-700 bg-[var(--l-accent)]" />

            <div className="relative z-10">
              <h3 className="text-2xl font-bold text-white mb-2">Welcome Back</h3>
              <p className="text-white/40 text-sm font-medium mb-7">
                Enter your passcode to continue.
              </p>

              <form onSubmit={submit} className="space-y-5">
                {/* Passcode */}
                <div className="space-y-3">
                  <label htmlFor="login-passcode" className="block text-[10px] font-bold text-white/60 uppercase tracking-[0.2em] ml-1">
                    Passcode
                  </label>
                  <div className="relative">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-white/30">
                      <Lock className="w-5 h-5" />
                    </div>
                    <input
                      id="login-passcode"
                      name="pos-passcode"
                      type={showPassword ? "text" : "password"}
                      value={passcode}
                      onChange={(e) => {
                        setPasscode(e.target.value);
                        clearError();
                      }}
                      autoFocus
                      autoComplete="off"
                      placeholder="••••••••"
                      className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-[var(--l-accent)] focus:bg-black/60 rounded-2xl pl-14 pr-14 py-4 text-white font-bold tracking-widest text-lg focus:outline-none transition-all placeholder:text-white/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/80 transition-colors cursor-pointer"
                      aria-label={showPassword ? "Hide passcode" : "Show passcode"}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="flex items-center gap-2 text-xs font-bold text-[#FF6B6B] ml-1 animate-in fade-in slide-in-from-top-1"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-4 bg-gradient-to-r from-[var(--l-accent)] to-[var(--l-accent-dark)] hover:brightness-110 active:scale-[0.98] text-[var(--l-on-accent)] rounded-2xl font-bold text-sm uppercase tracking-[0.15em] transition-all shadow-[0_10px_30px_color-mix(in_srgb,var(--l-accent)_35%,transparent)] hover:shadow-[0_10px_40px_color-mix(in_srgb,var(--l-accent)_55%,transparent)] flex items-center justify-center gap-3 mt-2 group/btn cursor-pointer disabled:opacity-70 disabled:cursor-wait"
                >
                  {busy ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Authenticating
                    </>
                  ) : (
                    <>
                      Sign in
                      <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 text-white/30 text-[10px] font-bold tracking-widest uppercase">
            <ShieldCheck className="w-3.5 h-3.5" />
            End-to-End Encrypted Session
          </div>
          <p className="mt-3 text-center text-white/20 text-[10px] font-semibold tracking-wider uppercase">
            Powered by Cenexa Systems · 2026
          </p>
        </div>
      </div>
      <InstallPrompt brand={NEUTRAL_BRAND} />
    </main>
  );
}
