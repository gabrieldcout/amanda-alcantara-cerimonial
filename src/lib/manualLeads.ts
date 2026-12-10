import "server-only";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

// Quem baixou o Manual dos Noivos. Fica num arquivo junto das fotos, fora da
// pasta do app, pra sobreviver aos deploys sem precisar de tabela nova.
const LEADS_DIR = path.join(os.homedir(), "uploads-persistent");
const LEADS_FILE = path.join(LEADS_DIR, "amandacerimonial-leads-manual.jsonl");

export const MANUAL_COOKIE = "manual_noivos";

export type ManualLead = {
  at: string;
  name: string;
  email: string;
  phone: string;
  weddingDate?: string;
};

export async function appendManualLead(lead: ManualLead) {
  await mkdir(LEADS_DIR, { recursive: true });
  await appendFile(LEADS_FILE, JSON.stringify(lead) + "\n", "utf8");
}

// Mais recentes primeiro.
export async function readManualLeads(): Promise<ManualLead[]> {
  let raw: string;
  try {
    raw = await readFile(LEADS_FILE, "utf8");
  } catch {
    return [];
  }
  const leads: ManualLead[] = [];
  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    try {
      leads.push(JSON.parse(line));
    } catch {
      // linha corrompida: ignora
    }
  }
  return leads.reverse();
}

export function whatsappLink(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const full = digits.length <= 11 ? `55${digits}` : digits;
  return `https://wa.me/${full}`;
}
