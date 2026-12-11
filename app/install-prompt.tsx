"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, MoreVertical, Share, SquarePlus, X } from "lucide-react";

// Chrome/Edge fire this so a site can defer the install prompt into its own UI.
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/** Set by the sign-in page on success; the admin popup only runs for a few minutes after it. */
export const LOGIN_AT_KEY = "pos-login-at";

export type InstallBrand = { shopName: string; logo: string; logoBg: string };

/** The sign-in and owner admin screens carry no shop name or logo. */
export const NEUTRAL_BRAND: InstallBrand = { shopName: "POS Billing System", logo: "/neutral/icon-192.png", logoBg: "#0D9488" };

/**
 * A "install this app" card carrying the shop's own logo and name.
 * Shown until the app is installed on this device (it is hidden once opened
 * from the home screen, or after the browser reports the install).
 *  - closing it hides it for `snoozeMs`, then it comes back;
 *  - `withinMsOfLogin` limits it to that long after signing in (admin page).
 */
export default function InstallPrompt({
  brand,
  snoozeMs = 2 * 60_000,
  withinMsOfLogin,
}: {
  brand: InstallBrand;
  snoozeMs?: number;
  withinMsOfLogin?: number;
}) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [installed, setInstalled] = useState(true); // assume installed until checked: never flash
  const [visible, setVisible] = useState(false);
  const [help, setHelp] = useState(false);
  const snoozeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endsAt = useRef<number | null>(null);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInstalled(standalone);
    if (standalone) return;

    const ua = window.navigator.userAgent;
    setIsIOS(/iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

    // Admin page: only for a window after login.
    if (withinMsOfLogin) {
      const at = Number(localStorage.getItem(LOGIN_AT_KEY));
      if (!at || Date.now() - at > withinMsOfLogin) return;
      endsAt.current = at + withinMsOfLogin;
    }

    const onBefore = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setVisible(false);
      setDeferred(null);
    };
    window.addEventListener("beforeinstallprompt", onBefore);
    window.addEventListener("appinstalled", onInstalled);

    const show = setTimeout(() => setVisible(true), 1500);
    let end: ReturnType<typeof setTimeout> | null = null;
    if (endsAt.current) end = setTimeout(() => setVisible(false), Math.max(0, endsAt.current - Date.now()));

    return () => {
      window.removeEventListener("beforeinstallprompt", onBefore);
      window.removeEventListener("appinstalled", onInstalled);
      clearTimeout(show);
      if (end) clearTimeout(end);
      if (snoozeTimer.current) clearTimeout(snoozeTimer.current);
    };
  }, [withinMsOfLogin]);

  const dismiss = useCallback(() => {
    setVisible(false);
    setHelp(false);
    if (snoozeTimer.current) clearTimeout(snoozeTimer.current);
    // Comes back until installed (or, on the admin page, until the window after login is over).
    const remaining = endsAt.current ? endsAt.current - Date.now() : Infinity;
    if (remaining > snoozeMs) snoozeTimer.current = setTimeout(() => setVisible(true), snoozeMs);
  }, [snoozeMs]);

  const install = async () => {
    if (deferred) {
      try {
        await deferred.prompt();
        const { outcome } = await deferred.userChoice;
        setDeferred(null);
        if (outcome === "accepted") {
          setInstalled(true);
          setVisible(false);
        }
        return;
      } catch {
        setDeferred(null); // event already used elsewhere — fall back to the manual steps
      }
    }
    setHelp(true);
  };

  if (installed || !visible) return null;

  const step = (n: string) => (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black text-[10px] font-bold text-white">{n}</span>
  );

  return (
    <div
      role="dialog"
      aria-label={`Install ${brand.shopName}`}
      className="fixed inset-x-3 bottom-3 z-[400] mx-auto w-auto max-w-sm overflow-hidden rounded-2xl border border-black/10 bg-white text-black shadow-[0_18px_50px_rgba(0,0,0,0.35)] animate-in slide-in-from-bottom-4 fade-in duration-300 sm:left-auto sm:right-4 sm:mx-0"
    >
      <div className="flex items-start gap-3 p-4">
        <span className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-black/10 p-1" style={{ backgroundColor: brand.logoBg }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={brand.logo} alt="" className="h-full w-full object-contain" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black leading-tight">Install {brand.shopName}</p>
          <p className="mt-0.5 text-xs font-medium leading-snug text-black/60">
            Add it to your home screen to open it like an app, full screen with its own icon.
          </p>
        </div>
        <button onClick={dismiss} className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-black/40 hover:bg-black/5 hover:text-black" aria-label="Not now">
          <X className="h-4 w-4" />
        </button>
      </div>

      {help && (
        <div className="border-t border-black/10 bg-black/[0.03] px-4 py-3 text-xs font-semibold">
          {isIOS ? (
            <ol className="space-y-2">
              <li className="flex items-center gap-2">{step("1")} Tap <Share className="h-4 w-4" /> Share (in Safari)</li>
              <li className="flex items-center gap-2">{step("2")} Choose <SquarePlus className="h-4 w-4" /> Add to Home Screen</li>
              <li className="flex items-center gap-2">{step("3")} Tap Add</li>
            </ol>
          ) : (
            <ol className="space-y-2">
              <li className="flex items-center gap-2">{step("1")} Open the browser menu <MoreVertical className="h-4 w-4" /></li>
              <li className="flex items-center gap-2">{step("2")} Choose <b>Install app</b> or <b>Add to Home screen</b></li>
            </ol>
          )}
        </div>
      )}

      <div className="flex gap-2 border-t border-black/10 p-3">
        <button onClick={install} className="flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-black text-xs font-bold uppercase tracking-wider text-white hover:bg-black/85">
          <Download className="h-4 w-4" /> Install app
        </button>
        <button onClick={dismiss} className="h-10 cursor-pointer rounded-xl px-4 text-xs font-bold uppercase tracking-wider text-black/55 hover:bg-black/5">
          Not now
        </button>
      </div>
    </div>
  );
}
