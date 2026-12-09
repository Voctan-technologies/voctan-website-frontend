"use server";

import { headers } from "next/headers";
import { isEmail, LIMITS, PUBLISH, REQUESTS, TOPICS, type ContactResult } from "@/lib/contact";
import { countryByIso, isPhone, phoneDigits } from "@/lib/dialCodes";
import { ALL_LANGUAGES } from "@/lib/languages";
import { sendToTeam } from "@/lib/mailer";

/*
  The contact form's server action. Anyone can POST to it, not only the form,
  so it checks everything again here, drops bots quietly, and limits how often
  one address can send.
*/

const WINDOW_MS = 10 * 60 * 1000;
const PER_VISITOR = 5;
const PER_INSTANCE = 60;
const sent = new Map<string, number[]>();

/** A simple limiter. It lives in this server instance's memory, so it is a brake, not a wall. */
function allow(ip: string) {
  const now = Date.now();
  const recent = (sent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  let total = 0;
  for (const [key, times] of sent) {
    const kept = times.filter((t) => now - t < WINDOW_MS);
    if (kept.length) sent.set(key, kept);
    else sent.delete(key);
    total += kept.length;
  }
  if (recent.length >= PER_VISITOR || total >= PER_INSTANCE) return false;
  sent.set(ip, [...recent, now]);
  return true;
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneLine = (v: string) => v.replace(/[\r\n]+/g, " ");
const pick = (v: unknown, allowed: string[]) =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && allowed.includes(x)))] : [];
const escape = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendContact(raw: unknown): Promise<ContactResult> {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;

  // bots: a filled honeypot or a form sent within 2 seconds of appearing. Say "sent" and do nothing.
  const startedAt = typeof input.startedAt === "number" ? input.startedAt : 0;
  if (str(input.website, 200) || !startedAt || Date.now() - startedAt < 2000) return { ok: true };

  const topic = TOPICS.find((t) => t.id === input.topic);
  const name = oneLine(str(input.name, LIMITS.name));
  const email = oneLine(str(input.email, LIMITS.email));
  const country = countryByIso(str(input.country, 4));
  const phone = phoneDigits(str(input.phone, LIMITS.phone));
  const org = oneLine(str(input.org, LIMITS.org));
  const message = str(input.message, LIMITS.message);
  const publish = pick(input.publish, PUBLISH);
  const langs = pick(
    input.langs,
    ALL_LANGUAGES.map((l) => l.code),
  );
  const request = REQUESTS.includes(str(input.request, 100)) ? str(input.request, 100) : "";

  if (!topic) return { ok: false, error: "Please choose what your message is about." };
  if (!name) return { ok: false, error: "Please add your name." };
  if (!isEmail(email)) return { ok: false, error: "Please check your email address." };
  if (!country || !isPhone(country.dial, phone)) return { ok: false, error: "Please check your phone number." };
  if (topic.id === "privacy" && !request) return { ok: false, error: "Please choose what you need." };
  if (topic.id !== "access" && !message) return { ok: false, error: "Please write a message." };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (!allow(ip)) {
    return {
      ok: false,
      error: "You have sent a few messages already. Please try again in a few minutes.",
      fallback: true,
    };
  }

  const languageNames = ALL_LANGUAGES.filter((l) => langs.includes(l.code)).map((l) => l.name);
  const rows: [string, string][] = [
    ["Topic", topic.label],
    ["Name", name],
    ["Email", email],
    ["Phone", `+${country.dial} ${phone} (${country.name})`],
    ["Organisation or channel", org],
    ["What they publish", publish.join(", ")],
    ["Languages they need", languageNames.join(", ")],
    ["Request", request],
  ].filter((r): r is [string, string] => Boolean(r[1]));

  const text = [
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    message || "(no message)",
    "",
    "Sent from the contact form on voctan.com. Reply to this email to answer them.",
  ].join("\n");

  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f5f5f8;font-family:Arial,Helvetica,sans-serif;color:#1f1e26">
<table role="presentation" style="max-width:560px;width:100%;margin:0 auto;background:#ffffff;border-radius:16px;border-collapse:separate;overflow:hidden">
<tr><td style="background:#2d2c35;color:#ffffff;padding:18px 24px;font-size:13px;letter-spacing:.12em;text-transform:uppercase">Voctan website: ${escape(topic.label)}</td></tr>
<tr><td style="padding:20px 24px 4px"><table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.5">
${rows.map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#6b6a78;white-space:nowrap;vertical-align:top">${escape(k)}</td><td style="padding:6px 0;color:#1f1e26">${escape(v)}</td></tr>`).join("\n")}
</table></td></tr>
<tr><td style="padding:12px 24px 24px"><div style="background:#f5f5f8;border-radius:12px;padding:16px;font-size:15px;line-height:1.6;white-space:pre-wrap">${escape(message || "(no message)")}</div>
<p style="margin:16px 0 0;font-size:12px;color:#8a8996">Sent from the contact form on voctan.com. Reply to this email to answer them.</p></td></tr>
</table></body></html>`;

  try {
    await sendToTeam({
      subject: `${topic.label}: ${name}${org ? ` (${org})` : ""}`.slice(0, 160),
      text,
      html,
      replyTo: { name, address: email },
    });
    return { ok: true };
  } catch (err) {
    // the details stay in the server log; the visitor gets a way round it
    console.error("[contact] send failed:", err instanceof Error ? err.message : err);
    return { ok: false, error: "We could not send that just now.", fallback: true };
  }
}
