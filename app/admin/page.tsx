import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, homeFor, isOwner } from "@/lib/session";
import { getShopProfile } from "@/lib/shop";
import AdminPanel from "./admin-panel";

// Only the owner reaches this page. Installing from here gives the neutral "POS Billing System" app.
export async function generateMetadata(): Promise<Metadata> {
  const [a, b] = await Promise.all([getShopProfile("pos1"), getShopProfile("pos2")]);
  return {
    title: `Admin Panel · ${a.shopName} & ${b.shopName}`,
    manifest: "/neutral/manifest.webmanifest",
    appleWebApp: { title: "POS Billing System" },
    icons: { icon: "/neutral/icon-192.png", apple: "/neutral/apple-icon.png" },
  };
}

export default async function AdminPage() {
  const session = await getSession();
  if (session?.role !== "admin") redirect("/login");
  if (!isOwner(session)) redirect(homeFor(session));
  return <AdminPanel adminName={session.display_name || session.id} owner />;
}
