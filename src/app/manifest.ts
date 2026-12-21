import type { MetadataRoute } from "next";

// This file makes Ask Dad installable on a phone home screen.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ask Dad",
    short_name: "Ask Dad",
    description: "The dad you did not have, in your pocket.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#ea580c",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
