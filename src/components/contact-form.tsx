"use client";

import { type FormEvent, useState } from "react";

export function ContactForm() {
  const [notice, setNotice] = useState("");

  function prepareEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const firstName = String(formData.get("firstName") ?? "").trim();
    const lastName = String(formData.get("lastName") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const body = [
      `Nom : ${firstName} ${lastName}`,
      `E-mail : ${email}`,
      "",
      message,
    ].join("\n");
    const subject = `Message du site — ${firstName} ${lastName}`;
    setNotice("Ton application de messagerie va s’ouvrir pour envoyer le message.");
    window.location.href = `mailto:autumntv@outlook.be?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="contact-form" onSubmit={prepareEmail}>
      <div className="contact-name-row">
        <label>
          Prénom
          <input name="firstName" autoComplete="given-name" required />
        </label>
        <label>
          Nom
          <input name="lastName" autoComplete="family-name" required />
        </label>
      </div>
      <label>
        Adresse e-mail
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Ton message
        <textarea name="message" rows={6} maxLength={3000} required />
      </label>
      <button className="button button-dark" type="submit">Préparer mon e-mail <span>↗</span></button>
      <p className="contact-form-note" role="status" aria-live="polite">
        Le formulaire prépare un e-mail dans ton application de messagerie ; aucun message n’est stocké sur le site.
        {notice && <span className="contact-notice">{notice}</span>}
      </p>
    </form>
  );
}
