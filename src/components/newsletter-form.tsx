"use client";

import { type FormEvent, useState } from "react";

export function NewsletterForm() {
  const [notice, setNotice] = useState("");

  function prepareEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    setNotice("Ton application de messagerie va s’ouvrir pour confirmer l’inscription.");
    window.location.href = `mailto:autumntv@outlook.be?subject=${encodeURIComponent("Inscription à la lettre Autumn")}&body=${encodeURIComponent(`Adresse e-mail : ${email}`)}`;
  }

  return (
    <form className="newsletter-form" onSubmit={prepareEmail}>
      <label className="visually-hidden" htmlFor="newsletter-email">Adresse e-mail</label>
      <input
        id="newsletter-email"
        name="email"
        type="email"
        placeholder="Ton adresse e-mail"
        autoComplete="email"
        required
      />
      <button className="button button-dark" type="submit">S’inscrire <span>↗</span></button>
      <p className="newsletter-form-note" role="status" aria-live="polite">
        L’inscription est préparée dans ton application e-mail ; aucune adresse n’est stockée sur le site.
        {notice && <span>{notice}</span>}
      </p>
    </form>
  );
}
