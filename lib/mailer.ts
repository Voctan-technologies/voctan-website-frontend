import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

/*
  Mail goes out through the Zoho account in the SMTP_* environment variables
  (.env.local here, Project Settings on Vercel). Nothing here reaches the browser.
*/

let transport: Transporter | null = null;

function smtp() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, CONTACT_TO } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const port = Number(SMTP_PORT || 465);
  transport ??= nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465, // 465 is SSL from the start; 587 upgrades with STARTTLS
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return { transport, from: SMTP_FROM || SMTP_USER, to: CONTACT_TO || SMTP_FROM || SMTP_USER };
}

export type Mail = {
  subject: string;
  text: string;
  html: string;
  replyTo?: { name: string; address: string };
};

/** Sends one message to the team inbox. Throws if the server is not configured or refuses it. */
export async function sendToTeam(mail: Mail) {
  const conf = smtp();
  if (!conf) throw new Error("SMTP is not configured (SMTP_HOST, SMTP_USER, SMTP_PASS)");
  await conf.transport.sendMail({
    from: { name: "Voctan website", address: conf.from },
    to: conf.to,
    replyTo: mail.replyTo,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  });
}
