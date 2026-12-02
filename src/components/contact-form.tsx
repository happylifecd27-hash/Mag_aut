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
      `Name: ${firstName} ${lastName}`,
      `Email: ${email}`,
      "",
      message,
    ].join("\n");
    const subject = `Website enquiry — ${firstName} ${lastName}`;
    setNotice("Your email app will open with your message.");
    window.location.href = `mailto:contact@autumn-mag.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="contact-form" onSubmit={prepareEmail}>
      <div className="contact-name-row">
        <label>
          First name
          <input name="firstName" autoComplete="given-name" required />
        </label>
        <label>
          Last name
          <input name="lastName" autoComplete="family-name" required />
        </label>
      </div>
      <label>
        Email address
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Your message
        <textarea name="message" rows={6} maxLength={3000} required />
      </label>
      <button className="button button-dark" type="submit">Prepare email <span>↗</span></button>
      <p className="contact-form-note" role="status" aria-live="polite">
        This form opens your email app; messages are not stored on this website.
        {notice && <span className="contact-notice">{notice}</span>}
      </p>
    </form>
  );
}
