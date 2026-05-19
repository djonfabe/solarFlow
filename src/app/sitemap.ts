import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_APP_URL ?? "https://solarflow.app").replace(/\/$/, "");
  return [
    { url: base, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/tarification`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/webinar`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/inscription`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/connexion`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.4 },
  ];
}
