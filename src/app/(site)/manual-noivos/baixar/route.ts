import { readFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { MANUAL_COOKIE } from "@/lib/manualLeads";

// O PDF fica fora da pasta public: só sai daqui depois do formulário.
const PDF_PATH = path.join(process.cwd(), "abas", "manual-noivos.pdf");

export async function GET(request: Request) {
  const cookieStore = await cookies();
  if (cookieStore.get(MANUAL_COOKIE)?.value !== "1") {
    return NextResponse.redirect(new URL("/manual-noivos#receber", request.url));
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
