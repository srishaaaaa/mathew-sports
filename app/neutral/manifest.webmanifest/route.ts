// Installed-app manifest for the neutral screens (sign-in and the owner's admin panel):
// no shop name or logo. Each shop's own POS screen installs under its own name instead.
export async function GET() {
  return Response.json(
    {
      name: "POS Billing System",
      short_name: "POS Billing",
      description: "POS Billing System",
      id: "/",
      start_url: "/",
      scope: "/",
      display: "standalone",
      orientation: "any",
      background_color: "#0F0F0F",
      theme_color: "#0D9488",
      icons: [
        { src: "/neutral/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "/neutral/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: "/neutral/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
