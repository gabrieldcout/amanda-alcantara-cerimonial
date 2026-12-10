import { requireAdmin } from "@/lib/auth";
import { readManualLeads } from "@/lib/manualLeads";

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

// Planilha (CSV) que abre no Excel e no Google Planilhas.
export async function GET() {
  await requireAdmin();
  const leads = await readManualLeads();
  const header = ["Data", "Nome", "E-mail", "Celular", "Data do casamento"];
  const rows = leads.map((lead) => [
    new Date(lead.at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }),
    lead.name,
    lead.email,
    lead.phone,
    lead.weddingDate ? lead.weddingDate.split("-").reverse().join("/") : "",
  ]);
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(";")).join("\r\n");

  // BOM pro Excel reconhecer os acentos.
  return new Response("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="leads-manual-dos-noivos.csv"',
      "Cache-Control": "no-store",
    },
  });
}
