import "server-only";
import nodemailer from "nodemailer";

// Envio de e-mail pelo SMTP da caixa de e-mail do domínio (Hostinger).
// Configurado em hPanel → Variáveis de ambiente: SMTP_HOST, SMTP_PORT,
// SMTP_USER, SMTP_PASS (e opcionalmente SMTP_FROM_NAME).
export function isMailerConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendMail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
}) {
  if (!isMailerConfigured()) {
    throw new Error("E-mail não configurado (faltam SMTP_HOST, SMTP_USER ou SMTP_PASS).");
  }
  const port = Number(process.env.SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  const fromName = process.env.SMTP_FROM_NAME || "Amanda Alcântara Cerimonial";
  await transporter.sendMail({
    from: `"${fromName}" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
    text,
  });
}

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://amandacerimonial.com.br").replace(/\/$/, "");
}
