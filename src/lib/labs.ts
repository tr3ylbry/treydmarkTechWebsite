import { notFound } from "next/navigation";

// Build-time opt-in. Never expose Labs via an automatically generated preview.
export const labsEnabled = process.env.TREYDMARK_LABS_RELEASE === "enabled" &&
  (!process.env.VERCEL || process.env.VERCEL_ENV === "production");

// Parallel server rendering can serialize a child even when the layout returns 404.
export function requireLabs() {
  if (!labsEnabled) notFound();
}
