import { MetadataRoute } from "next";
import { ENV } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = ENV.siteUrl;

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard/", "/manajemen-agenda/", "/api/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
