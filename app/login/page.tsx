import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, homeFor } from "@/lib/session";
import LoginForm from "./login-form";

const ICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0D9488"/><path d="M16 20v24M22 20v24M30 20v24M36 20v24M44 20v24M48 20v24" stroke="#04201C" stroke-width="3" stroke-linecap="round"/></svg>',
  );

// Neutral tab title and icon: nothing shop-specific on the sign-in screen.
export const metadata: Metadata = {
  title: "Sign in · POS Billing System",
  description: "POS Billing System",
  applicationName: "POS Billing System",
  manifest: "/neutral/manifest.webmanifest",
  appleWebApp: { title: "POS Billing System" },
  icons: { icon: ICON, apple: "/neutral/apple-icon.png" },
};

// Neutral sign-in screen: no shop branding. The passcode decides where you go.
export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect(homeFor(session));
  return <LoginForm />;
}
