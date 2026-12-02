"use client";

import type { GalleryItem, GalleryItemInput } from "@/lib/gallery";
import Image from "next/image";
import { FormEvent, useState } from "react";

const emptyDraft: GalleryItemInput = {
  title: "",
  altText: "",
  caption: "",
  mediaType: "image",
  mediaUrl: "",
  storagePath: null,
};

export function StudioGalleryManager({ initialItems }: { initialItems: GalleryItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [draft, setDraft] = useState<GalleryItemInput>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  function startNewItem() {
    setDraft({ ...emptyDraft });
    setEditingId(null);
    setNotice("");
  }

  function editItem(item: GalleryItem) {
    setDraft({
      title: item.title,
      altText: item.altText,
      caption: item.caption,
      mediaType: item.mediaType,
      mediaUrl: item.mediaUrl,
      storagePath: item.storagePath,
    });
    setEditingId(item.id);
    setNotice("");
  }

  async function uploadMedia(file: File | undefined, kind: "image" | "video") {
    if (!file) return;
    setBusy(true);
    setNotice("");
    const data = new FormData();
    data.set(kind, file);
    try {
      const response = await fetch("/api/media", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to upload the media file.");
      setDraft((current) => ({
        ...current,
        mediaType: result.mediaType,
        mediaUrl: result.url,
        storagePath: result.path,
      }));
      setNotice(`${kind === "image" ? "Image" : "Video"} uploaded. Save the gallery item to publish it.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to upload the media file.");
    } finally {
      setBusy(false);
    }
  }

  async function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(editingId ? `/api/gallery/${editingId}` : "/api/gallery", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to save the gallery item.");
      setItems((current) =>
        editingId
          ? current.map((item) => (item.id === result.id ? result : item))
          : [result, ...current],
      );
      startNewItem();
      setNotice(result.warning ?? "Gallery item saved and published.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to save the gallery item.");
    } finally {
      setBusy(false);
    }
  }

  async function removeItem(item: GalleryItem) {
    if (!window.confirm(`Delete “${item.title}” from the gallery?`)) return;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(`/api/gallery/${item.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to delete the gallery item.");
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editingId === item.id) startNewItem();
      setNotice(result.warning ?? "Gallery item deleted.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to delete the gallery item.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="editor-card studio-gallery-card">
      <div className="editor-heading">
        <div>
          <p className="eyebrow">VISUAL JOURNAL</p>
          <h2>Manage the gallery</h2>
        </div>
        {editingId && <button className="text-button" type="button" onClick={startNewItem}>Cancel</button>}
      </div>

      <div className="studio-gallery-layout">
        <div>
          <h3 className="studio-gallery-subheading">Published media</h3>
          {items.length === 0 ? (
            <p className="muted">No gallery items yet. Add an image or video.</p>
          ) : (
            <ul className="studio-gallery-list">
              {items.map((item) => (
                <li key={item.id}>
                  <div className="studio-gallery-thumb">
                    {item.mediaType === "image" ? (
                      <Image src={item.mediaUrl} alt={item.altText} fill sizes="100px" />
                    ) : (
                      <video src={item.mediaUrl} aria-label={item.altText} preload="metadata" />
                    )}
                  </div>
                  <div className="studio-gallery-summary">
                    <strong>{item.title}</strong>
                    <small>{item.mediaType} · Published</small>
                  </div>
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => editItem(item)}
                    disabled={busy}
                  >
                    Edit
                  </button>
                  <button
                    className="delete-button"
                    type="button"
                    aria-label={`Delete ${item.title}`}
                    onClick={() => removeItem(item)}
                    disabled={busy}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form className="studio-form" onSubmit={saveItem}>
          <h3 className="studio-gallery-subheading">{editingId ? "Edit gallery item" : "Add to the gallery"}</h3>
          <label>
            Title
            <input
              value={draft.title}
              onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
              maxLength={120}
              required
            />
          </label>
          <label>
            Media description (alt text)
            <input
              value={draft.altText}
              onChange={(event) => setDraft((current) => ({ ...current, altText: event.target.value }))}
              maxLength={200}
              required
            />
          </label>
          <label>
            Caption (optional)
            <input
              value={draft.caption}
              onChange={(event) => setDraft((current) => ({ ...current, caption: event.target.value }))}
              maxLength={300}
            />
          </label>
          <label className="upload-field">
            Upload or replace image (JPG, PNG, WebP or GIF · 5 MB max.)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                void uploadMedia(file, "image");
              }}
              disabled={busy}
            />
          </label>
          <label className="upload-field">
            Upload or replace video (MP4 or WebM · 100 MB max.)
            <input
              type="file"
              accept="video/mp4,video/webm"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                void uploadMedia(file, "video");
              }}
              disabled={busy}
            />
          </label>
          {draft.mediaUrl && (
            <p className="field-hint">
              Current media: {draft.mediaType}
              {draft.storagePath ? ` · ${draft.storagePath}` : " · External image"}
            </p>
          )}
          {notice && <p className="form-notice" role="status">{notice}</p>}
          <button className="button button-dark" type="submit" disabled={busy || !draft.mediaUrl}>
            {busy ? "Saving…" : editingId ? "Save changes" : "Publish to gallery"}
          </button>
        </form>
      </div>
    </section>
  );
}
