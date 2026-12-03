import { isSameOrigin } from "@/lib/request-security";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Unauthorized request." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid message." }, { status: 400 });
  }

  const item = body as Record<string, unknown>;
  const firstName = typeof item.firstName === "string" ? item.firstName.trim() : "";
  const lastName = typeof item.lastName === "string" ? item.lastName.trim() : "";
  const email = typeof item.email === "string" ? item.email.trim() : "";
  const message = typeof item.message === "string" ? item.message.trim() : "";

  if (
    firstName.length < 1 || firstName.length > 80 ||
    lastName.length < 1 || lastName.length > 80 ||
    email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    message.length < 10 || message.length > 3000
  ) {
    return NextResponse.json({ error: "Please complete all fields with valid details." }, { status: 400 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("contact_submissions").insert({
      first_name: firstName,
      last_name: lastName,
      email,
      message,
    });
    if (error) throw error;

    if (process.env.RESEND_API_KEY) {
      try {
        const emailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.CONTACT_FROM_EMAIL || "Autumn Glamour Magazine <contact@autumn-mag.com>",
            to: [process.env.CONTACT_TO_EMAIL || "contact@autumn-mag.com"],
            reply_to: email,
            subject: `Website enquiry — ${firstName} ${lastName}`,
            text: `Name: ${firstName} ${lastName}\nEmail: ${email}\n\n${message}`,
          }),
        });
        if (!emailResponse.ok) {
          const responseText = await emailResponse.text();
          console.error("Contact submission saved, but email delivery failed:", responseText);
        }
      } catch (emailError) {
        console.error("Contact submission saved, but email delivery failed:", emailError);
      }
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Could not save contact submission:", error);
    return NextResponse.json({ error: "Unable to send your message. Please use the email link." }, { status: 500 });
  }
}
