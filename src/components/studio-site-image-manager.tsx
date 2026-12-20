"use client";

import Image from "next/image";
import { useState } from "react";
import type { SiteImage } from "@/lib/site-image-config";

export function StudioSiteImageManager({
  initialImages,
  configured,
}: {
  initialImages: SiteImage[];
  configured: boolean;
}) {
  const [images, setImages] = useState(initialImages);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  async function uploadImage(key: SiteImage["key"], file?: File) {
    if (!file) return;
    setBusyKey(key);
    setNotice("");
    const data = new FormData();
    data.set("image", file);

    try {
      const response = await fetch("/api/media", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to upload the image.");
      setImages((current) =>
        current.map((image) =>
          image.key === key
            ? { ...image, imageUrl: result.url, storagePath: result.path }
            : image,
        ),
      );
      setNotice("Image uploaded. Save this position to publish the change.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to upload the image.");
    } finally {
      setBusyKey(null);
    }
  }

  async function saveImage(image: SiteImage) {
    setBusyKey(image.key);
    setNotice("");
    try {
      const response = await fetch(`/api/site-images/${image.key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: image.imageUrl,
          altText: image.altText,
          storagePath: image.storagePath,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to save the site image.");
      setImages((current) =>
        current.map((entry) => (entry.key === image.key ? result : entry)),
      );
      setNotice(result.warning ?? `${image.label} saved.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to save the site image.");
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <section className="editor-card studio-site-images-card">
      <div className="editor-heading">
        <div>
          <p className="eyebrow">SITE IMAGES</p>
          <h2>Manage site images</h2>
        </div>
      </div>
      <p className="muted">
        Every image is identified by its page and exact location. Edit story covers in their
        story and gallery images in the gallery manager.
      </p>
      {!configured && (
        <p className="form-notice" role="alert">
          Réglez les visuels fixes en exécutant <code>supabase/setup.sql</code> dans l’éditeur
          SQL Supabase, puis rechargez la page avant d’enregistrer.
        </p>
      )}
      <div className="studio-site-image-grid">
        {images.map((image) => (
          <article className="studio-site-image-item" key={image.key}>
            <p className="eyebrow">{image.section}</p>
            <h3>{image.label}</h3>
            <p className="field-hint">{image.location}</p>
            <div className="studio-site-image-preview">
              <Image
                src={image.imageUrl}
                alt={image.altText}
                width={image.width}
                height={image.height}
                unoptimized
              />
            </div>
            <label>
              Alt text
              <input
                value={image.altText}
                onChange={(event) =>
                  setImages((current) =>
                    current.map((entry) =>
                      entry.key === image.key
                        ? { ...entry, altText: event.target.value }
                        : entry,
                    ),
                  )
                }
                maxLength={200}
                required
              />
            </label>
            <label className="upload-field">
              Replace this image (JPG, PNG, WebP or GIF · 5 MB max.)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  void uploadImage(image.key, file);
                }}
                disabled={busyKey !== null}
              />
            </label>
            <button
              className="button button-dark"
              type="button"
              onClick={() => void saveImage(image)}
              disabled={busyKey !== null}
            >
              {busyKey === image.key ? "Saving…" : "Save this image"}
            </button>
          </article>
        ))}
      </div>
      {notice && <p className="form-notice" role="status">{notice}</p>}
    </section>
  );
}
