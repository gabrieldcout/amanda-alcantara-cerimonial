import { readFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import {
  appendManualLeadEvent,
  findManualLead,
  LEGACY_COOKIE_VALUE,
  MANUAL_COOKIE,
} from "@/lib/manualLeads";

// O PDF fica fora da pasta public: só sai daqui depois do formulário.
const PDF_PATH = path.join(process.cwd(), "abas", "manual-noivos.pdf");

function backToForm() {
  // Location relativo: atrás do proxy da Hostinger, request.url vem como
  // 0.0.0.0:3000 e quebraria o redirecionamento.
  return new Response(null, {
    status: 307,
    headers: { Location: "/manual-noivos#receber" },
  });
}

// Libera pelo cookie do cadastro (site) ou pelo link do e-mail (?c=<id>).
export async function GET(request: Request) {
  const cookieStore = await cookies();
  const fromEmail = new URL(request.url).searchParams.get("c");
  const cookieValue = cookieStore.get(MANUAL_COOKIE)?.value ?? "";

  const lead = await findManualLead(fromEmail || cookieValue);
  // Cookie de cadastro sem registro (o arquivo falhou ao salvar) ainda libera,
  // pra noiva não ficar presa; o link do e-mail exige cadastro existente.
  const hasSignupCookie =
    cookieValue === LEGACY_COOKIE_VALUE || /^[0-9a-f-]{36}$/.test(cookieValue);
  if (!lead && !hasSignupCookie) return backToForm();

  if (lead?.id) {
    await appendManualLeadEvent({
      leadId: lead.id,
      at: new Date().toISOString(),
      type: "download",
      via: fromEmail ? "email" : "site",
    }).catch((error) => console.error("Falha ao registrar download do manual:", error));

    if (fromEmail && cookieValue !== lead.id) {
      cookieStore.set(MANUAL_COOKIE, lead.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }
  }

  const pdf = await readFile(PDF_PATH);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Manual-dos-Noivos-Amanda-Alcantara.pdf"',
      "Content-Length": String(pdf.length),
      "Cache-Control": "private, no-store",
    },
  });
}
