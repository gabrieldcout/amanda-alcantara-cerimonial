import { readFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { MANUAL_COOKIE } from "@/lib/manualLeads";

// O PDF fica fora da pasta public: só sai daqui depois do formulário.
const PDF_PATH = path.join(process.cwd(), "abas", "manual-noivos.pdf");

export async function GET() {
  const cookieStore = await cookies();
  if (cookieStore.get(MANUAL_COOKIE)?.value !== "1") {
    // Location relativo: atrás do proxy da Hostinger, request.url vem como
    // 0.0.0.0:3000 e quebraria o redirecionamento.
    return new Response(null, {
      status: 307,
      headers: { Location: "/manual-noivos#receber" },
    });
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
