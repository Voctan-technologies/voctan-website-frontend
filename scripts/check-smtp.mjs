// npm run smtp:check — logs in to the SMTP server in .env.local and says whether it worked. Sends nothing.
import nextEnv from "@next/env";
import nodemailer from "nodemailer";

nextEnv.loadEnvConfig(process.cwd(), false, { info() {}, error: console.error });
const { SMTP_HOST, SMTP_PORT = "465", SMTP_USER, SMTP_PASS, CONTACT_TO } = process.env;
if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
  console.error("Missing SMTP_HOST, SMTP_USER or SMTP_PASS in .env.local");
  process.exit(1);
}
const port = Number(SMTP_PORT);
const transport = nodemailer.createTransport({
  host: SMTP_HOST,
  port,
  secure: port === 465,
  auth: { user: SMTP_USER, pass: SMTP_PASS },
  connectionTimeout: 15_000,
});
try {
  await transport.verify();
  console.log(`OK: logged in to ${SMTP_HOST}:${port} as ${SMTP_USER}. Form messages go to ${CONTACT_TO || SMTP_USER}.`);
} catch (err) {
  console.error(`FAILED: ${err.response ?? err.message}`);
  process.exit(1);
}
