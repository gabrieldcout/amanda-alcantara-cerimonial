import {
  formatDateBR,
  formatDateTimeBR,
  readManualLeads,
  whatsappLink,
  type ManualLeadSummary,
} from "@/lib/manualLeads";

export const dynamic = "force-dynamic";

function Badge({ tone, children }: { tone: "green" | "gray" | "red" | "blue"; children: React.ReactNode }) {
  const tones = {
    green: "bg-green-100 text-green-800",
    gray: "bg-muted text-muted-foreground",
    red: "bg-red-100 text-red-700",
    blue: "bg-blue-100 text-blue-800",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

function DownloadStatus({ lead }: { lead: ManualLeadSummary }) {
  if (!lead.id) return <Badge tone="gray">Cadastro antigo · download não registrado</Badge>;
  if (lead.downloads === 0) return <Badge tone="gray">Ainda não baixou</Badge>;
  return (
    <Badge tone="green">
      Baixou {lead.downloads > 1 ? `${lead.downloads}x` : ""} · último em{" "}
      {formatDateTimeBR(lead.lastDownloadAt!)}
      {lead.downloadedViaEmail ? " · pelo e-mail" : ""}
    </Badge>
  );
}

function EmailStatus({ lead }: { lead: ManualLeadSummary }) {
  if (lead.emailSentAt) {
    return <Badge tone="blue">Recebeu por e-mail em {formatDateTimeBR(lead.emailSentAt)}</Badge>;
  }
  if (lead.emailError) return <Badge tone="red">Pediu por e-mail, mas o envio falhou</Badge>;
  return null;
}

export default async function AdminLeadsPage() {
  const leads = await readManualLeads();
  const downloaded = leads.filter((lead) => lead.downloads > 0).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-2xl text-foreground">Leads do manual</h1>
          <p className="text-sm text-muted-foreground">
            Quem se cadastrou para receber o Manual dos Noivos no site.
          </p>
        </div>
        {leads.length > 0 && (
          <a
            href="/admin/leads/planilha"
            className="rounded-full border border-accent px-4 py-2 text-sm font-medium text-accent-dark hover:bg-accent/10"
          >
            Baixar planilha
          </a>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:max-w-md">
        {[
          { n: leads.length, label: leads.length === 1 ? "cadastro" : "cadastros" },
          { n: downloaded, label: "baixaram" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border bg-card p-4 text-center">
            <p className="font-serif-display text-2xl text-foreground">{stat.n}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>


      {leads.length === 0 ? (
        <p className="text-muted-foreground">
          Ninguém se cadastrou ainda. Assim que alguém preencher o formulário em
          /manual-noivos, aparece aqui.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {leads.map((lead, i) => (
            <div
              key={lead.id ?? `${lead.at}-${i}`}
              className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex flex-col gap-2">
                <div>
                  <p className="font-medium text-foreground">{lead.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {lead.email} · {lead.phone}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Cadastrou em {formatDateTimeBR(lead.at)}
                    {lead.weddingDate && ` · casamento em ${formatDateBR(lead.weddingDate)}`}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <DownloadStatus lead={lead} />
                  <EmailStatus lead={lead} />
                </div>
              </div>
              <div className="flex gap-2">
                <a
                  href={whatsappLink(lead.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-[#25D366] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
                >
                  WhatsApp
                </a>
                <a
                  href={`mailto:${lead.email}`}
                  className="rounded-full border border-border px-4 py-2 text-sm text-foreground hover:bg-muted"
                >
                  E-mail
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
