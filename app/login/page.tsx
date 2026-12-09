import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, homeFor } from "@/lib/session";
import LoginForm from "./login-form";

export const metadata: Metadata = { title: "Sign in · POS Billing System" };

// Neutral sign-in screen: no shop branding. The passcode decides where you go.
export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect(homeFor(session));
  return <LoginForm />;
}
