import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/marketing/home-page";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MedAttract — Marketing That Tracks Actual Patients" },
      {
        name: "description",
        content: "Month-to-month marketing for med spas and cash-pay clinics, measured by attended patients, retention and real return—not vanity metrics.",
      },
      { property: "og:title", content: "MedAttract — Marketing That Tracks Actual Patients" },
      {
        property: "og:description",
        content: "Compliance-first, month-to-month marketing for med spas and cash-pay clinics. You own everything, and the reporting follows patients all the way to the chair.",
      },
      { property: "og:url", content: "https://medattract.lovable.app/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://medattract.lovable.app/" }],
  }),
  component: HomePage,
});
