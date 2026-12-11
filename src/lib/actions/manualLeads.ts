"use server";

import crypto from "node:crypto";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  appendManualLead,
  appendManualLeadEvent,
  countEmailsSent,
  findManualLead,
  MANUAL_COOKIE,
} from "@/lib/manualLeads";
import { appendErrorLog } from "@/lib/errorLog";
import { sendMail, siteUrl } from "@/lib/mailer";

export type ManualLeadState = {
  success?: boolean;
  firstName?: string;
  email?: string;
  error?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "phone", string>>;
};

export type ManualEmailState = {
  sent?: boolean;
  to?: string;
  error?: string;
};

const MAX_EMAILS_PER_LEAD = 3;

async function logError(message: string) {
  await appendErrorLog({
    at: new Date().toISOString(),
    path: "/manual-noivos",
    method: "POST",
    kind: "action",
    route: "/manual-noivos",
    message,
  }).catch(() => {});
}

export async function submitManualLead(
  _prev: ManualLeadState,
  formData: FormData,
): Promise<ManualLeadState> {
  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 160);
  const phone = String(formData.get("phone") ?? "").trim().slice(0, 30);
  const weddingDate = String(formData.get("weddingDate") ?? "").trim().slice(0, 20);

  const fieldErrors: ManualLeadState["fieldErrors"] = {};
  if (name.length < 2) fieldErrors.name = "Conta pra gente seu nome.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors.email = "Confira o e-mail.";
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 13) {
    fieldErrors.phone = "Coloque o celular com DDD.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Confira os campos destacados.", fieldErrors };
  }

  const id = crypto.randomUUID();
  try {
    await appendManualLead({
      id,
      at: new Date().toISOString(),
      name,
      email,
      phone,
      weddingDate: weddingDate || undefined,
    });
  } catch (error) {
    // Não trava a noiva por causa disso; o erro aparece em Admin → Erros do site.
    console.error("Falha ao salvar lead do manual:", error);
    await logError(`Lead do manual não salvo (${name}, ${email}, ${phone}): ${String(error)}`);
  }

  const cookieStore = await cookies();
  cookieStore.set(MANUAL_COOKIE, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  revalidatePath("/admin/leads");
  return { success: true, firstName: name.split(" ")[0], email };
}

function manualEmail(firstName: string, link: string) {
  const subject = "Seu Manual dos Noivos chegou 🤍";
  const text = `Oi, ${firstName}!

Que alegria ter você por aqui. Aqui está o seu Manual dos Noivos, o guia que eu preparei com tudo o que vocês precisam para começar o planejamento com leveza:

${link}

Se quiserem conversar sobre o casamento de vocês, é só responder este e-mail.

Com carinho,
Amanda Alcântara
Assessoria Cerimonial`;

  const html = `<!doctype html>
<html lang="pt-BR"><body style="margin:0;background:#f7f2ec;font-family:Georgia,'Times New Roman',serif;color:#3a2e27">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f2ec;padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden">
        <tr><td><img src="${siteUrl()}/fotos/manual-noivos/paginas/capa.jpg" alt="Manual dos Noivos" width="560" style="display:block;width:100%;height:auto"></td></tr>
        <tr><td style="padding:32px 32px 8px;font-size:22px">Oi, ${escapeHtml(firstName)}!</td></tr>
        <tr><td style="padding:8px 32px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#6b5a4e">
          Que alegria ter você por aqui. Aqui está o seu <strong>Manual dos Noivos</strong>, o guia que eu preparei com tudo o que vocês precisam para começar o planejamento com leveza.
        </td></tr>
        <tr><td align="center" style="padding:24px 32px">
          <a href="${link}" style="display:inline-block;background:#8a5432;color:#ffffff;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:15px;padding:14px 28px;border-radius:999px">Baixar o Manual dos Noivos</a>
        </td></tr>
        <tr><td style="padding:0 32px 32px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#6b5a4e">
          Se quiserem conversar sobre o casamento de vocês, é só responder este e-mail.<br><br>
          Com carinho,<br><strong style="color:#3a2e27">Amanda Alcântara</strong><br>Assessoria Cerimonial
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
  return { subject, text, html };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export async function sendManualByEmail(): Promise<ManualEmailState> {
  const cookieStore = await cookies();
  const lead = await findManualLead(cookieStore.get(MANUAL_COOKIE)?.value ?? "");
  if (!lead?.id) {
    return { error: "Não encontramos seu cadastro. Preencha o formulário de novo, por favor." };
  }
  if ((await countEmailsSent(lead.id)) >= MAX_EMAILS_PER_LEAD) {
    return { error: `Já enviamos o manual para ${lead.email}. Dá uma olhada no spam também.` };
  }

  const link = `${siteUrl()}/manual-noivos/baixar?c=${lead.id}`;
  const { subject, text, html } = manualEmail(lead.name.split(" ")[0], link);
  try {
    await sendMail({ to: lead.email, subject, text, html });
    await appendManualLeadEvent({ leadId: lead.id, at: new Date().toISOString(), type: "email", ok: true });
  } catch (error) {
    console.error("Falha ao enviar manual por e-mail:", error);
    await appendManualLeadEvent({
      leadId: lead.id,
      at: new Date().toISOString(),
      type: "email",
      ok: false,
      error: String(error).slice(0, 300),
    }).catch(() => {});
    await logError(`Manual não enviado por e-mail para ${lead.email}: ${String(error)}`);
    revalidatePath("/admin/leads");
    return { error: "Não conseguimos enviar o e-mail agora. Use o botão de baixar, por favor." };
  }

  revalidatePath("/admin/leads");
  return { sent: true, to: lead.email };
}
