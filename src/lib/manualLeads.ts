import "server-only";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

// Quem se cadastrou para o Manual dos Noivos e o que fez depois (baixou,
// recebeu por e-mail). Ficam em arquivos junto das fotos, fora da pasta do
// app, pra sobreviver aos deploys sem precisar de tabela nova.
const LEADS_DIR = path.join(os.homedir(), "uploads-persistent");
const LEADS_FILE = path.join(LEADS_DIR, "amandacerimonial-leads-manual.jsonl");
const EVENTS_FILE = path.join(LEADS_DIR, "amandacerimonial-leads-manual-eventos.jsonl");

// Guarda o id do cadastro. Cadastros antigos (antes do id) guardavam "1".
export const MANUAL_COOKIE = "manual_noivos";
export const LEGACY_COOKIE_VALUE = "1";

export type ManualLead = {
  id?: string;
  at: string;
  name: string;
  email: string;
  phone: string;
  weddingDate?: string;
};

export type ManualLeadEvent = {
  leadId: string;
  at: string;
  type: "download" | "email";
  via?: "site" | "email";
  ok?: boolean;
  error?: string;
};

export type ManualLeadSummary = ManualLead & {
  downloads: number;
  lastDownloadAt?: string;
  downloadedViaEmail: boolean;
  emailSentAt?: string;
  emailError?: string;
  emailsSent: number;
};

async function readJsonLines<T>(file: string): Promise<T[]> {
  let raw: string;
  try {
    raw = await readFile(file, "utf8");
  } catch {
    return [];
  }
  const out: T[] = [];
  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    try {
      out.push(JSON.parse(line));
    } catch {
      // linha corrompida: ignora
    }
  }
  return out;
}

async function appendJsonLine(file: string, value: unknown) {
  await mkdir(LEADS_DIR, { recursive: true });
  await appendFile(file, JSON.stringify(value) + "\n", "utf8");
}

export async function appendManualLead(lead: ManualLead) {
  await appendJsonLine(LEADS_FILE, lead);
}

export async function appendManualLeadEvent(event: ManualLeadEvent) {
  await appendJsonLine(EVENTS_FILE, event);
}

export async function findManualLead(id: string): Promise<ManualLead | null> {
  if (!id || id === LEGACY_COOKIE_VALUE) return null;
  const leads = await readJsonLines<ManualLead>(LEADS_FILE);
  return leads.find((lead) => lead.id === id) ?? null;
}

export async function countEmailsSent(leadId: string): Promise<number> {
  const events = await readJsonLines<ManualLeadEvent>(EVENTS_FILE);
  return events.filter((e) => e.leadId === leadId && e.type === "email" && e.ok).length;
}

// Mais recentes primeiro, já com downloads e e-mails de cada um.
export async function readManualLeads(): Promise<ManualLeadSummary[]> {
  const [leads, events] = await Promise.all([
    readJsonLines<ManualLead>(LEADS_FILE),
    readJsonLines<ManualLeadEvent>(EVENTS_FILE),
  ]);

  const byLead = new Map<string, ManualLeadEvent[]>();
  for (const event of events) {
    const list = byLead.get(event.leadId) ?? [];
    list.push(event);
    byLead.set(event.leadId, list);
  }

  return leads
    .map((lead) => {
      const own = lead.id ? byLead.get(lead.id) ?? [] : [];
      const downloads = own.filter((e) => e.type === "download");
      const emails = own.filter((e) => e.type === "email");
      const sent = emails.filter((e) => e.ok);
      const lastEmail = emails.at(-1);
      return {
        ...lead,
        downloads: downloads.length,
        lastDownloadAt: downloads.at(-1)?.at,
        downloadedViaEmail: downloads.some((e) => e.via === "email"),
        emailsSent: sent.length,
        emailSentAt: sent.at(-1)?.at,
        emailError: lastEmail && !lastEmail.ok ? lastEmail.error ?? "erro" : undefined,
      };
    })
    .reverse();
}

export function whatsappLink(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const full = digits.length <= 11 ? `55${digits}` : digits;
  return `https://wa.me/${full}`;
}

export function formatDateTimeBR(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateBR(isoDate: string) {
  return isoDate.split("-").reverse().join("/");
}
