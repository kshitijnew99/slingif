import type { MetadataRoute } from "next";
import { brand } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brand.name,
    short_name: brand.name,
    description: brand.description,
    start_url: "/",
    display: "standalone",
    background_color: "#f7f7f7",
    theme_color: "#076ff8",
    icons: [{ src: brand.logo, sizes: "any", type: "image/svg+xml" }],
  };
}
