import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Buck",
    short_name: "Buck",
    description: "A private, offline-first home for the things you want to do.",
    start_url: "/console/",
    display: "standalone",
    background_color: "#100e0c",
    theme_color: "#100e0c",
    icons: [
      {
        src: "/buck.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
