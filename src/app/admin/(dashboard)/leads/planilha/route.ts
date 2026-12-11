import { requireAdmin } from "@/lib/auth";
import { formatDateBR, formatDateTimeBR, readManualLeads } from "@/lib/manualLeads";

function csvCell(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

// Planilha (CSV) que abre no Excel e no Google Planilhas.
export async function GET() {
  await requireAdmin();
  const leads = await readManualLeads();
  const header = [
    "Cadastrou em",
    "Nome",
    "E-mail",
    "Celular",
    "Data do casamento",
    "Baixou?",
    "Vezes que baixou",
    "Último download",
  ];
  const rows = leads.map((lead) => [
    formatDateTimeBR(lead.at),
    lead.name,
    lead.email,
    lead.phone,
    lead.weddingDate ? formatDateBR(lead.weddingDate) : "",
    !lead.id ? "não registrado" : lead.downloads > 0 ? "sim" : "não",
    lead.downloads,
    lead.lastDownloadAt ? formatDateTimeBR(lead.lastDownloadAt) : "",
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
