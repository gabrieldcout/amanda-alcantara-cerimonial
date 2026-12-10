"use client";

import { useActionState, useEffect } from "react";
import { submitManualLead, type ManualLeadState } from "@/lib/actions/manualLeads";

const DOWNLOAD_URL = "/manual-noivos/baixar";

function DownloadReady({ justSent }: { justSent: boolean }) {
  return (
    <div className="flex flex-col items-start gap-4">
      <p className="font-serif-display text-2xl text-foreground">
        {justSent ? "Prontinho, o manual é de vocês 🤍" : "O manual já é de vocês 🤍"}
      </p>
      <p className="leading-relaxed text-muted-foreground">
        {justSent
          ? "O download começa sozinho. Se não começar, é só tocar no botão abaixo."
          : "Toque no botão para baixar de novo quando quiser."}
      </p>
      <a
        href={DOWNLOAD_URL}
        className="inline-flex items-center justify-center rounded-full bg-accent-dark px-7 py-3 text-sm font-medium text-white transition hover:opacity-90"
      >
        Baixar o Manual dos Noivos (PDF)
      </a>
    </div>
  );
}

export function ManualLeadForm({ unlocked }: { unlocked: boolean }) {
  const [state, formAction, isPending] = useActionState<ManualLeadState, FormData>(
    submitManualLead,
    {},
  );

  useEffect(() => {
    // É um arquivo (PDF), não uma página do Next: navegação normal do navegador.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (state.success) window.location.href = DOWNLOAD_URL;
  }, [state.success]);

  if (state.success) return <DownloadReady justSent />;
  if (unlocked) return <DownloadReady justSent={false} />;

  const err = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm text-foreground">Seu nome</span>
        <input name="name" required autoComplete="name" className="input" placeholder="Como podemos te chamar?" />
        {err.name && <span className="text-xs text-red-600">{err.name}</span>}
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm text-foreground">E-mail</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="input"
          placeholder="voce@email.com"
        />
        {err.email && <span className="text-xs text-red-600">{err.email}</span>}
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-foreground">Celular / WhatsApp</span>
          <input
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            className="input"
            placeholder="(21) 99999-9999"
          />
          {err.phone && <span className="text-xs text-red-600">{err.phone}</span>}
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-foreground">
            Data do casamento <span className="text-muted-foreground">(se já tiver)</span>
          </span>
          <input name="weddingDate" type="date" className="input" />
        </label>
      </div>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 inline-flex items-center justify-center rounded-full bg-accent-dark px-7 py-3.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
      >
        {isPending ? "Liberando..." : "Quero receber o manual"}
      </button>
      <p className="text-xs text-muted-foreground">
        Seus dados ficam só com a Amanda. Nada de spam.
      </p>
    </form>
  );
}
