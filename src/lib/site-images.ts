import "server-only";

import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  isSiteImageKey,
  siteImageSlots,
  type SiteImage,
  type SiteImageKey,
} from "@/lib/site-image-config";

type SiteImageRow = {
  key: string;
  image_url: string;
  alt_text: string;
  storage_path: string | null;
};

type SiteImageSettings = {
  images: SiteImage[];
  configured: boolean;
};

function isMissingSiteImagesTable(error: { code?: string; message: string }) {
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    error.message.includes("Could not find the table 'public.site_images' in the schema cache")
  );
}

function toSiteImage(
  slot: (typeof siteImageSlots)[number],
  row?: SiteImageRow,
): SiteImage {
  return {
    key: slot.key,
    section: slot.section,
    label: slot.label,
    location: slot.location,
    imageUrl: row?.image_url ?? slot.defaultUrl,
    altText: row?.alt_text ?? slot.defaultAlt,
    storagePath: row?.storage_path ?? null,
    width: slot.width,
    height: slot.height,
  };
}

function toSiteImageError(error: { code?: string; message: string }): Error {
  if (isMissingSiteImagesTable(error)) {
    return new Error(
      "Site image settings are not set up yet. Run supabase/setup.sql in the Supabase SQL Editor, then reload the app.",
    );
  }
  return new Error(`Supabase site image operation failed: ${error.message}`);
}

export const getSiteImageSettings = cache(async function getSiteImageSettings(): Promise<SiteImageSettings> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("site_images")
      .select("key, image_url, alt_text, storage_path");

    if (error) {
      if (isMissingSiteImagesTable(error)) {
        return {
          images: siteImageSlots.map((slot) => toSiteImage(slot)),
          configured: false,
        };
      }
      throw toSiteImageError(error);
    }

    const rows = new Map(
      (data as SiteImageRow[]).filter((row) => isSiteImageKey(row.key)).map((row) => [row.key, row]),
    );
    return {
      images: siteImageSlots.map((slot) => toSiteImage(slot, rows.get(slot.key))),
      configured: true,
    };
  } catch (error) {
    const isNetworkFailure =
      error instanceof TypeError ||
      (error instanceof Error && /fetch failed|network error|aborted|temporarily unavailable/i.test(error.message));
    if (!isNetworkFailure) throw error;
    return {
      images: siteImageSlots.map((slot) => toSiteImage(slot)),
      configured: false,
    };
  }
});

export async function getSiteImage(key: SiteImageKey): Promise<SiteImage> {
  const { images } = await getSiteImageSettings();
  const image = images.find((entry) => entry.key === key);
  if (!image) throw new Error(`Unknown site image slot: ${key}`);
  return image;
}

export async function saveSiteImage(
  key: SiteImageKey,
  input: { imageUrl: string; altText: string; storagePath: string | null },
): Promise<SiteImage> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("site_images")
    .upsert(
      {
        key,
        image_url: input.imageUrl,
        alt_text: input.altText,
        storage_path: input.storagePath,
      },
      { onConflict: "key" },
    )
    .select("key, image_url, alt_text, storage_path")
    .single();

  if (error) throw toSiteImageError(error);

  const slot = siteImageSlots.find((entry) => entry.key === key);
  if (!slot) throw new Error(`Unknown site image slot: ${key}`);
  return toSiteImage(slot, data as SiteImageRow);
}
