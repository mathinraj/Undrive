import type { MetadataRoute } from "next";
import { CHANGELOG } from "@/content/changelog";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastRelease = new Date(`${CHANGELOG[0].date}T00:00:00Z`);
  return [
    {
      url: SITE_URL,
      lastModified: lastRelease,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/changelog`,
      lastModified: lastRelease,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/feedback`,
      lastModified: lastRelease,
      changeFrequency: "weekly",
      priority: 0.6,
    },
  ];
}
