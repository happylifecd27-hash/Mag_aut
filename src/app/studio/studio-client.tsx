"use client";

import type { Post } from "@/lib/posts";
import { FormEvent, useState } from "react";

type PostForm = Omit<Post, "id" | "updatedAt">;

const emptyPost: PostForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  category: "Culture",
  author: "La rédaction",
  publishedAt: new Date().toISOString().slice(0, 10),
  imageUrl: "",
  imageAlt: "",
  featured: false,
  published: false,
};

export function StudioClient({ initialPosts }: { initialPosts?: Post[] }) {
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
      if (!response.ok) throw new Error(result.error ?? "Connexion impossible.");
      window.location.reload();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Connexion impossible.");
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
      if (!response.ok) throw new Error(result.error ?? "Enregistrement impossible.");
      setPosts((current) =>
        editingId
          ? current.map((post) => (post.id === result.id ? result : post))
          : [result, ...current],
      );
      startNewPost();
      setNotice("Article enregistré.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Enregistrement impossible.");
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
      if (!response.ok) throw new Error(result.error ?? "Envoi de l’image impossible.");
      setForm((current) => ({ ...current, imageUrl: result.url }));
      setNotice("Image ajoutée à la médiathèque.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Envoi de l’image impossible.");
    } finally {
      setBusy(false);
    }
  }

  async function removePost(post: Post) {
    if (!window.confirm(`Supprimer « ${post.title} » ?`)) return;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Suppression impossible.");
      setPosts((current) => current.filter((item) => item.id !== post.id));
      if (editingId === post.id) startNewPost();
      setNotice("Article supprimé.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Suppression impossible.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (response.ok) window.location.reload();
      else setNotice("La déconnexion n’a pas abouti. Recharge la page.");
    } catch {
      setNotice("Impossible de contacter le serveur. Recharge la page.");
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
      setPasswordNotice("Les nouveaux mots de passe ne correspondent pas.");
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
      if (!response.ok) throw new Error(result.error ?? "Modification impossible.");
      formElement.reset();
      setPasswordNotice("Mot de passe modifié.");
    } catch (error) {
      setPasswordNotice(error instanceof Error ? error.message : "Modification impossible.");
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
        <p className="eyebrow">ESPACE PRIVÉ · AUTUMN</p>
        <h1>Bon retour.</h1>
        <p className="login-intro">Connecte-toi pour retrouver les coulisses du magazine.</p>
        <form className="studio-form" onSubmit={login}>
          <label>
            Adresse e-mail
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label>
            Mot de passe
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          {notice && <p className="form-notice" role="alert">{notice}</p>}
          <button className="button button-dark" type="submit" disabled={busy}>
            {busy ? "Connexion…" : "Se connecter"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <div className="studio-shell">
      <header className="studio-header">
        <div>
          <p className="eyebrow">AUTUMN · ÉDITION NUMÉRIQUE</p>
          <h1>Le studio</h1>
          <p>Écris, organise et publie les histoires du magazine.</p>
        </div>
        <button className="button button-outline" onClick={logout}>Déconnexion</button>
      </header>

      <div className="studio-grid">
        <aside className="post-list-card">
          <div className="post-list-heading">
            <h2>Les articles</h2>
            <button className="text-button" onClick={startNewPost}>+ Nouveau</button>
          </div>
          {posts.length === 0 ? (
            <p className="muted">Pas encore d’article. Le premier t’attend.</p>
          ) : (
            <ul className="studio-post-list">
              {posts.map((post) => (
                <li key={post.id} className={post.id === editingId ? "selected" : ""}>
                  <button className="post-select" onClick={() => editPost(post)}>
                    <span>{post.title}</span>
                    <small>{post.published ? "Publié" : "Brouillon"} · {post.category}</small>
                  </button>
                  <button
                    className="delete-button"
                    aria-label={`Supprimer ${post.title}`}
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
              <p className="eyebrow">{editingId ? "MODIFICATION" : "NOUVELLE HISTOIRE"}</p>
              <h2>{editingId ? "Peaufiner l’article" : "Donner vie à une idée"}</h2>
            </div>
            {editingId && <button className="text-button" onClick={startNewPost}>Annuler</button>}
          </div>
          <form className="studio-form" onSubmit={save}>
            <label>
              Titre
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
              Adresse de l’article
              <input value={form.slug} onChange={(event) => {
                setSlugTouched(true);
                setField("slug", event.target.value);
              }} required />
            </label>
            <div className="form-row">
              <label>
                Rubrique
                <input value={form.category} onChange={(event) => setField("category", event.target.value)} required />
              </label>
              <label>
                Auteur·rice
                <input value={form.author} onChange={(event) => setField("author", event.target.value)} required />
              </label>
            </div>
            <label>
              Résumé
              <textarea value={form.excerpt} onChange={(event) => setField("excerpt", event.target.value)} rows={3} maxLength={320} required />
            </label>
            <label>
              Image de couverture
              <input value={form.imageUrl} onChange={(event) => setField("imageUrl", event.target.value)} placeholder="Lien images.unsplash.com ou importe une image ci-dessous" />
            </label>
            <label className="upload-field">
              Importer une image (JPG, PNG, WebP ou GIF · 5 Mo max.)
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => uploadImage(event.target.files?.[0])} />
            </label>
            {form.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="image-preview" src={form.imageUrl} alt={form.imageAlt || "Aperçu de la couverture"} />
            )}
            <label>
              Texte alternatif de l’image
              <input value={form.imageAlt} onChange={(event) => setField("imageAlt", event.target.value)} maxLength={200} required />
            </label>
            <label>
              Article
              <textarea
                className="article-content-input"
                value={form.content}
                onChange={(event) => setField("content", event.target.value)}
                placeholder={"Écris ton article ici. Laisse une ligne vide entre deux paragraphes."}
                required
              />
              <small className="field-hint">Texte simple : les paragraphes sont créés automatiquement à la publication.</small>
            </label>
            <div className="form-row">
              <label>
                Date de publication
                <input type="date" value={form.publishedAt} onChange={(event) => setField("publishedAt", event.target.value)} required />
              </label>
              <div className="toggle-stack">
                <label className="checkbox-label">
                  <input type="checkbox" checked={form.featured} onChange={(event) => setField("featured", event.target.checked)} />
                  À la une
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={form.published} onChange={(event) => setField("published", event.target.checked)} />
                  Publié sur le site
                </label>
              </div>
            </div>
            {notice && <p className="form-notice" role="status">{notice}</p>}
            <button className="button button-dark" type="submit" disabled={busy}>
              {busy ? "Enregistrement…" : editingId ? "Enregistrer les modifications" : "Enregistrer l’article"}
            </button>
          </form>
        </section>
      </div>
      <section className="editor-card password-card">
        <div className="editor-heading">
          <div>
            <p className="eyebrow">SÉCURITÉ DU COMPTE</p>
            <h2>Changer le mot de passe</h2>
          </div>
        </div>
        <form className="studio-form" onSubmit={changePassword}>
          <label>
            Mot de passe actuel
            <input name="currentPassword" type="password" autoComplete="current-password" required />
          </label>
          <div className="form-row">
            <label>
              Nouveau mot de passe (12 caractères minimum)
              <input name="newPassword" type="password" autoComplete="new-password" minLength={12} maxLength={1024} required />
            </label>
            <label>
              Confirmer le nouveau mot de passe
              <input name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={1024} required />
            </label>
          </div>
          {passwordNotice && <p className="form-notice" role="status">{passwordNotice}</p>}
          <button className="button button-dark" type="submit" disabled={busy}>
            {busy ? "Modification…" : "Mettre à jour le mot de passe"}
          </button>
        </form>
      </section>
    </div>
  );
}
