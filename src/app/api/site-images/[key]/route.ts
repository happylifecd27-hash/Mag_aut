import { isAdminAuthenticated } from "@/lib/auth";
import { isSameOrigin } from "@/lib/request-security";
import { isSiteImageKey, siteImageSlots } from "@/lib/site-image-config";
import { saveSiteImage } from "@/lib/site-images";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ key: string }> };

function isSiteImagePayload(
  value: unknown,
): value is { imageUrl: string; altText: string; storagePath: string | null } {
  return (
    typeof value === "object" &&
    value !== null &&
    "imageUrl" in value &&
    typeof value.imageUrl === "string" &&
    "altText" in value &&
    typeof value.altText === "string" &&
    Boolean(value.altText.trim()) &&
    value.altText.trim().length <= 200 &&
    "storagePath" in value &&
    (value.storagePath === null || typeof value.storagePath === "string")
  );
}

export async function PUT(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Unauthorized request." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Your session has expired." }, { status: 401 });
  }

  const { key } = await params;
  if (!isSiteImageKey(key)) {
    return NextResponse.json({ error: "Unknown site image." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!isSiteImagePayload(body)) {
    return NextResponse.json(
      { error: "Choose an image and provide alt text (maximum 200 characters)." },
      { status: 400 },
    );
  }

  const slot = siteImageSlots.find((entry) => entry.key === key);
  if (!slot) return NextResponse.json({ error: "Unknown site image." }, { status: 404 });

  const storagePath = body.storagePath;
  if (storagePath === null) {
    if (body.imageUrl !== slot.defaultUrl) {
      return NextResponse.json({ error: "Upload an image before saving this position." }, { status: 400 });
    }
  } else {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|gif)$/.test(storagePath)) {
      return NextResponse.json({ error: "The uploaded image reference is invalid." }, { status: 400 });
    }
    const supabase = await createSupabaseServerClient();
    const expectedUrl = supabase.storage.from("autumn-media").getPublicUrl(storagePath).data.publicUrl;
    if (body.imageUrl !== expectedUrl) {
      return NextResponse.json({ error: "The uploaded image reference is invalid." }, { status: 400 });
    }
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: previous, error: previousError } = await supabase
      .from("site_images")
      .select("storage_path")
      .eq("key", key)
      .maybeSingle();
    if (previousError) {
      if (
        previousError.code === "42P01" ||
        previousError.code === "PGRST205" ||
        previousError.message.includes("Could not find the table 'public.site_images' in the schema cache")
      ) {
        return NextResponse.json(
          {
            error:
              "Site image settings are not set up yet. Run supabase/setup.sql in the Supabase SQL Editor, then reload the app.",
          },
          { status: 503 },
        );
      }
      throw previousError;
    }

    const saved = await saveSiteImage(key, {
      imageUrl: body.imageUrl,
      altText: body.altText.trim(),
      storagePath,
    });

    if (previous?.storage_path && previous.storage_path !== saved.storagePath) {
      const { error } = await supabase.storage.from("autumn-media").remove([previous.storage_path]);
      if (error) {
        console.error("Could not remove replaced site image:", error);
        return NextResponse.json({
          ...saved,
          warning: "The site image was updated, but its previous file could not be removed.",
        });
      }
    }
    return NextResponse.json(saved);
  } catch (error) {
    console.error("Could not update site image:", error);
    const message = error instanceof Error ? error.message : "";
    const isSetupError = message.startsWith("Site image settings are not set up yet.");
    return NextResponse.json(
      { error: isSetupError ? message : "Unable to update the site image." },
      { status: isSetupError ? 503 : 500 },
    );
  }
}
