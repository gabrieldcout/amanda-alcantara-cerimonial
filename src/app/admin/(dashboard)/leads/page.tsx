import { readManualLeads, whatsappLink } from "@/lib/manualLeads";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const leads = await readManualLeads();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-2xl text-foreground">Leads do manual</h1>
          <p className="text-sm text-muted-foreground">
            {leads.length} {leads.length === 1 ? "pessoa baixou" : "pessoas baixaram"} o
            Manual dos Noivos pelo site.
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

      {leads.length === 0 ? (
        <p className="text-muted-foreground">
          Ninguém baixou ainda. Assim que alguém preencher o formulário em
          /manual-noivos, aparece aqui.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {leads.map((lead, i) => (
            <div
              key={`${lead.at}-${i}`}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex flex-col gap-1">
                <p className="font-medium text-foreground">{lead.name}</p>
                <p className="text-sm text-muted-foreground">
                  {lead.email} · {lead.phone}
                </p>
                <p className="text-xs text-muted-foreground">
                  Baixou em{" "}
                  {new Date(lead.at).toLocaleString("pt-BR", {
                    timeZone: "America/Sao_Paulo",
                  })}
                  {lead.weddingDate &&
                    ` · casamento em ${lead.weddingDate.split("-").reverse().join("/")}`}
                </p>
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
