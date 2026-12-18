import { NextResponse } from "next/server";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot – pretend success so bots move on.
  if (typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json({ ok: true });
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const message = String(body.message ?? "").trim();

  if (!name || name.length > 80) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (!EMAIL_RE.test(email) || email.length > 120) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  if (message.length < 10 || message.length > 2000) return NextResponse.json({ error: "Message must be 10–2000 characters." }, { status: 400 });

  // TODO: plug in your provider here (Resend, SendGrid, Nodemailer, a Slack webhook, a DB…).
  // For now the message is logged on the server so the form works end-to-end out of the box.
  console.log("[contact]", { name, email, message });

  return NextResponse.json({ ok: true });
}
