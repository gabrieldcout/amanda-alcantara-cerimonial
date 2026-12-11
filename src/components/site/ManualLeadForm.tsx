"use client";

import { useActionState } from "react";
import {
  sendManualByEmail,
  submitManualLead,
  type ManualEmailState,
  type ManualLeadState,
} from "@/lib/actions/manualLeads";

const DOWNLOAD_URL = "/manual-noivos/baixar";

function DownloadReady({
  title,
  email,
  emailEnabled,
}: {
  title: string;
  email?: string;
  emailEnabled: boolean;
}) {
  const [mail, sendMail, isSending] = useActionState<ManualEmailState>(
    sendManualByEmail,
    {},
  );

  return (
    <div className="flex flex-col items-start gap-5">
      <div className="flex flex-col gap-2">
        <p className="font-serif-display text-2xl text-foreground">{title}</p>
        <p className="leading-relaxed text-muted-foreground">
          {emailEnabled
            ? "Baixe agora ou receba no seu e-mail para guardar com carinho."
            : "Toque no botão para baixar e guardar com carinho."}
        </p>
      </div>

      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <a
          href={DOWNLOAD_URL}
          className="inline-flex items-center justify-center rounded-full bg-accent-dark px-7 py-3.5 text-sm font-medium text-white transition hover:opacity-90"
        >
          Baixar agora (PDF)
        </a>
        {emailEnabled && !mail.sent && (
          <form action={sendMail}>
            <button
              type="submit"
              disabled={isSending}
              className="inline-flex w-full items-center justify-center rounded-full border border-accent-dark px-7 py-3.5 text-sm font-medium text-accent-dark transition hover:bg-accent/10 disabled:opacity-60"
            >
              {isSending ? "Enviando..." : "Receber no meu e-mail"}
            </button>
          </form>
        )}
      </div>

      {mail.sent && (
        <p className="text-sm text-foreground">
          Enviamos para <strong>{mail.to}</strong>. Se não aparecer em alguns
          minutos, dá uma olhada na caixa de spam ou promoções.
        </p>
      )}
      {mail.error && <p className="text-sm text-red-600">{mail.error}</p>}
      {!mail.sent && emailEnabled && email && (
        <p className="text-xs text-muted-foreground">O e-mail vai para {email}.</p>
      )}
    </div>
  );
}

export function ManualLeadForm({
  unlocked,
  registeredEmail,
  emailEnabled,
}: {
  unlocked: boolean;
  registeredEmail?: string;
  emailEnabled: boolean;
}) {
  const [state, formAction, isPending] = useActionState<ManualLeadState, FormData>(
    submitManualLead,
    {},
  );

  if (state.success) {
    return (
      <DownloadReady
        title={`Prontinho, ${state.firstName}! O manual é de vocês 🤍`}
        email={state.email}
        emailEnabled={emailEnabled}
      />
    );
  }
  if (unlocked) {
    return (
      <DownloadReady
        title="O manual já é de vocês 🤍"
        email={registeredEmail}
        emailEnabled={emailEnabled && Boolean(registeredEmail)}
      />
    );
  }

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
