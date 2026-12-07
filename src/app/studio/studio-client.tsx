"use client";

import type { Post } from "@/lib/posts";
import type { GalleryItem } from "@/lib/gallery";
import type { SiteImage } from "@/lib/site-image-config";
import { StudioGalleryManager } from "@/components/studio-gallery-manager";
import { StudioSiteImageManager } from "@/components/studio-site-image-manager";
import { FormEvent, useState } from "react";

type PostForm = Omit<Post, "id" | "updatedAt">;

const emptyPost: PostForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  category: "Culture",
  author: "Editorial Team",
  publishedAt: new Date().toISOString().slice(0, 10),
  imageUrl: "",
  imageAlt: "",
  featured: false,
  published: false,
};

export function StudioClient({
  initialPosts,
  initialGalleryItems = [],
  initialSiteImages = [],
  siteImagesConfigured = true,
}: {
  initialPosts?: Post[];
  initialGalleryItems?: GalleryItem[];
  initialSiteImages?: SiteImage[];
  siteImagesConfigured?: boolean;
}) {
  const [posts, setPosts] = useState(initialPosts ?? []);
  const isAuthenticated = initialPosts !== undefined;
  const [form, setForm] = useState<PostForm>(emptyPost);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [passwordNotice, setPasswordNotice] = useState("");

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to sign in.");
      window.location.reload();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  function startNewPost() {
    setForm({ ...emptyPost, publishedAt: new Date().toISOString().slice(0, 10) });
    setEditingId(null);
    setSlugTouched(false);
    setNotice("");
  }

  function editPost(post: Post) {
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      category: post.category,
      author: post.author,
      publishedAt: post.publishedAt,
      imageUrl: post.imageUrl,
      imageAlt: post.imageAlt,
      featured: post.featured,
      published: post.published,
    });
    setEditingId(post.id);
    setSlugTouched(true);
    setNotice("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(editingId ? `/api/posts/${editingId}` : "/api/posts", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to save the story.");
      setPosts((current) =>
        editingId
          ? current.map((post) => (post.id === result.id ? result : post))
          : [result, ...current],
      );
      startNewPost();
      setNotice("Story saved.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to save the story.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadImage(file?: File) {
    if (!file) return;
    setBusy(true);
    setNotice("");
    const data = new FormData();
    data.set("image", file);
    try {
      const response = await fetch("/api/media", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to upload the image.");
      setForm((current) => ({ ...current, imageUrl: result.url }));
      setNotice("Image added to the media library.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to upload the image.");
    } finally {
      setBusy(false);
    }
  }

  async function removePost(post: Post) {
    if (!window.confirm(`Delete “${post.title}”?`)) return;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to delete the story.");
      setPosts((current) => current.filter((item) => item.id !== post.id));
      if (editingId === post.id) startNewPost();
      setNotice("Story deleted.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to delete the story.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (response.ok) window.location.reload();
      else setNotice("Sign-out failed. Please reload the page.");
    } catch {
      setNotice("Could not reach the server. Please reload the page.");
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setPasswordNotice("");
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const currentPassword = String(formData.get("currentPassword") ?? "");
    const newPassword = String(formData.get("newPassword") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");
    if (newPassword !== confirmPassword) {
      setPasswordNotice("The new passwords do not match.");
      setBusy(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to update the password.");
      formElement.reset();
      setPasswordNotice("Password updated.");
    } catch (error) {
      setPasswordNotice(error instanceof Error ? error.message : "Unable to update the password.");
    } finally {
      setBusy(false);
    }
  }

  function setField<Key extends keyof PostForm>(key: Key, value: PostForm[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  if (!isAuthenticated) {
    return (
      <section className="login-card">
        <p className="eyebrow">PRIVATE AREA · AUTUMN</p>
        <h1>Welcome back.</h1>
        <p className="login-intro">Sign in to manage the magazine.</p>
        <form className="studio-form" onSubmit={login}>
          <label>
            Email address
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label>
            Password
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          {notice && <p className="form-notice" role="alert">{notice}</p>}
          <button className="button button-dark" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <div className="studio-shell">
      <header className="studio-header">
        <div>
          <p className="eyebrow">AUTUMN · DIGITAL EDITION</p>
          <h1>The Studio</h1>
          <p>Manage stories, gallery media and every fixed image used across the magazine.</p>
        </div>
        <button className="button button-outline" onClick={logout}>Sign out</button>
      </header>

      <div className="studio-grid">
        <aside className="post-list-card">
          <div className="post-list-heading">
            <h2>Stories</h2>
            <button className="text-button" onClick={startNewPost}>+ New story</button>
          </div>
          {posts.length === 0 ? (
            <p className="muted">No stories yet. Create the first one.</p>
          ) : (
            <ul className="studio-post-list">
              {posts.map((post) => (
                <li key={post.id} className={post.id === editingId ? "selected" : ""}>
                  <button className="post-select" onClick={() => editPost(post)}>
                    <span>{post.title}</span>
                    <small>{post.published ? "Published" : "Draft"} · {post.category}</small>
                  </button>
                  <button
                    className="delete-button"
                    aria-label={`Delete ${post.title}`}
                    onClick={() => removePost(post)}
                    disabled={busy}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <section className="editor-card">
          <div className="editor-heading">
            <div>
              <p className="eyebrow">{editingId ? "EDITING" : "NEW STORY"}</p>
              <h2>{editingId ? "Edit this story" : "Bring an idea to life"}</h2>
            </div>
            {editingId && <button className="text-button" onClick={startNewPost}>Cancel</button>}
          </div>
          <form className="studio-form" onSubmit={save}>
            <label>
              Title
              <input
                value={form.title}
                onChange={(event) => {
                  const title = event.target.value;
                  const slug = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
                    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
                  setForm((current) => ({
                    ...current,
                    title,
                    ...(!editingId && !slugTouched ? { slug } : {}),
                  }));
                }}
                maxLength={160}
                required
              />
            </label>
            <label>
              Story URL
              <input value={form.slug} onChange={(event) => {
                setSlugTouched(true);
                setField("slug", event.target.value);
              }} required />
            </label>
            <div className="form-row">
              <label>
                Category
                <input value={form.category} onChange={(event) => setField("category", event.target.value)} required />
              </label>
              <label>
                Author
                <input value={form.author} onChange={(event) => setField("author", event.target.value)} required />
              </label>
            </div>
            <label>
              Excerpt
              <textarea value={form.excerpt} onChange={(event) => setField("excerpt", event.target.value)} rows={3} maxLength={320} required />
            </label>
            <label>
              Cover image URL
              <input value={form.imageUrl} onChange={(event) => setField("imageUrl", event.target.value)} placeholder="images.unsplash.com link or upload an image below" />
            </label>
            <label className="upload-field">
              Upload an image (JPG, PNG, WebP or GIF · 5 MB max.)
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => uploadImage(event.target.files?.[0])} />
            </label>
            {form.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="image-preview" src={form.imageUrl} alt={form.imageAlt || "Cover image preview"} />
            )}
            <label>
              Image alt text
              <input value={form.imageAlt} onChange={(event) => setField("imageAlt", event.target.value)} maxLength={200} required />
            </label>
            <label>
              Story
              <textarea
                className="article-content-input"
                value={form.content}
                onChange={(event) => setField("content", event.target.value)}
                placeholder={"Write your story here. Leave a blank line between paragraphs."}
                required
              />
              <small className="field-hint">Plain text: paragraphs are created automatically when published.</small>
            </label>
            <div className="form-row">
              <label>
                Publication date
                <input type="date" value={form.publishedAt} onChange={(event) => setField("publishedAt", event.target.value)} required />
              </label>
              <div className="toggle-stack">
                <label className="checkbox-label">
                  <input type="checkbox" checked={form.featured} onChange={(event) => setField("featured", event.target.checked)} />
                  Featured story
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={form.published} onChange={(event) => setField("published", event.target.checked)} />
                  Published on the site
                </label>
              </div>
            </div>
            {notice && <p className="form-notice" role="status">{notice}</p>}
            <button className="button button-dark" type="submit" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save changes" : "Save story"}
            </button>
          </form>
        </section>
      </div>
      <StudioGalleryManager initialItems={initialGalleryItems} />
      <StudioSiteImageManager
        initialImages={initialSiteImages}
        configured={siteImagesConfigured}
      />
      <section className="editor-card password-card">
        <div className="editor-heading">
          <div>
            <p className="eyebrow">ACCOUNT SECURITY</p>
            <h2>Change password</h2>
          </div>
        </div>
        <form className="studio-form" onSubmit={changePassword}>
          <label>
            Current password
            <input name="currentPassword" type="password" autoComplete="current-password" required />
          </label>
          <div className="form-row">
            <label>
              New password (12 characters minimum)
              <input name="newPassword" type="password" autoComplete="new-password" minLength={12} maxLength={1024} required />
            </label>
            <label>
              Confirm new password
              <input name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={1024} required />
            </label>
          </div>
          {passwordNotice && <p className="form-notice" role="status">{passwordNotice}</p>}
          <button className="button button-dark" type="submit" disabled={busy}>
            {busy ? "Updating…" : "Update password"}
          </button>
        </form>
      </section>
    </div>
  );
}
