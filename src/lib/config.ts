/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONFIG — merges admin-editable settings (database)
 *  over the built-in defaults in site.ts. Every page reads the
 *  brand through here, so what she edits in /admin goes live
 *  on the next page view.
 * ─────────────────────────────────────────────────────────────
 */
import { getSettings, type SiteSettings } from "@/lib/db";
import { site } from "@/lib/site";

export type SiteConfig = {
  name: string;
  tagline: string;
  description: string;
  city: string;
  deliveryNote: string;
  addressNote: string;
  instagramHandle: string;
  tiktokHandle: string;
  email: string;
  currency: string;
  instagramUrl: string;
  dmUrl: string;
  tiktokUrl: string;
  whatsappNumber: string;
  whatsappUrl: string | null;
  hasWhatsapp: boolean;
};

/** Built-in defaults (site.ts), resolved to a plain config object. */
export const fallbackConfig: SiteConfig = {
  name: site.name,
  tagline: site.tagline,
  description: site.description,
  city: site.city,
  deliveryNote: site.deliveryNote,
  addressNote: site.addressNote,
  instagramHandle: site.instagramHandle,
  tiktokHandle: site.tiktokHandle,
  email: site.email,
  currency: site.currency,
  instagramUrl: site.instagramUrl,
  dmUrl: site.dmUrl,
  tiktokUrl: site.tiktokUrl,
  whatsappNumber: site.whatsappNumber,
  whatsappUrl: site.whatsappUrl,
  hasWhatsapp: site.hasWhatsapp,
};

function resolve(overrides: Partial<SiteSettings>): SiteConfig {
  const merged: SiteConfig = { ...fallbackConfig, ...overrides };
  merged.instagramUrl = `https://instagram.com/${merged.instagramHandle}`;
  merged.dmUrl = `https://ig.me/m/${merged.instagramHandle}`;
  merged.tiktokUrl = `https://www.tiktok.com/@${merged.tiktokHandle}`;
  const digits = merged.whatsappNumber.replace(/\D/g, "");
  merged.whatsappUrl = digits ? `https://wa.me/${digits}` : null;
  merged.hasWhatsapp = digits.length > 0;
  return merged;
}

export const getSite = async (): Promise<SiteConfig> =>
  resolve(await getSettings());
