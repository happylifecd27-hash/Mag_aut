"use client";

import { type FormEvent, useState } from "react";

export function ContactForm() {
  const [notice, setNotice] = useState("");

  async function prepareEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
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
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, message }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to send your message.");
      setNotice("Thank you. Your message has been received by the Autumn team.");
      formElement.reset();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to send your message.");
      window.location.href = `mailto:contact@autumn-mag.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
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
      <button className="button button-dark" type="submit">Send message <span>↗</span></button>
      <p className="contact-form-note" role="status" aria-live="polite">
        {notice && <span className="contact-notice">{notice}</span>}
      </p>
    </form>
  );
}
