"use client";

import { type FormEvent, useState } from "react";

export function NewsletterForm() {
  const [notice, setNotice] = useState("");

  function prepareEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    setNotice("Your email app will open to complete your subscription.");
    window.location.href = `mailto:contact@autumn-mag.com?subject=${encodeURIComponent("Autumn Dispatch subscription")}&body=${encodeURIComponent(`Email address: ${email}`)}`;
  }

  return (
    <form className="newsletter-form" onSubmit={prepareEmail}>
      <label className="visually-hidden" htmlFor="newsletter-email">Email address</label>
      <input
        id="newsletter-email"
        name="email"
        type="email"
        placeholder="Your email address"
        autoComplete="email"
        required
      />
      <button className="button button-light" type="submit">Subscribe <span>↗</span></button>
      <p className="newsletter-form-note" role="status" aria-live="polite">
        Your email app will open; addresses are not stored on this website.
        {notice && <span>{notice}</span>}
      </p>
    </form>
  );
}
