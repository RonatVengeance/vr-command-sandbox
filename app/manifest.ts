import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "Vengeance Racing (Sandbox)", short_name: "VR Sandbox",
    description: "Sandbox copy of VR Command for testing", start_url: "/", scope: "/", display: "standalone",
    background_color: "#0e0e0f", theme_color: "#0e0e0f", orientation: "portrait",
    icons: [
      { src: "/app/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/app/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
