import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ManualLeadForm } from "@/components/site/ManualLeadForm";
import { findManualLead, LEGACY_COOKIE_VALUE, MANUAL_COOKIE } from "@/lib/manualLeads";
import { isMailerConfigured } from "@/lib/mailer";

export const metadata: Metadata = {
  title: "Manual dos Noivos | Amanda Alcântara Cerimonial",
  description:
    "Guia exclusivo e gratuito de planejamento do casamento: orçamento, local, convidados, cronograma, fornecedores e o roteiro do grande dia.",
};

const CHAPTERS = [
  { title: "Sobre a minha assessoria", teaser: "Como eu trabalho para vocês viverem o processo com tranquilidade e segurança." },
  { title: "A experiência dos noivos", teaser: "Tudo o que vocês terão ao lado durante o planejamento." },
  { title: "O conceito do casamento", teaser: "Os estilos mais escolhidos e como encontrar a identidade de vocês." },
  { title: "Planejamento do orçamento", teaser: "Quanto destinar a cada categoria, e a margem que quase ninguém lembra de reservar." },
  { title: "Escolha do local", teaser: "O que avaliar antes de assinar e com quanta antecedência reservar." },
  { title: "Lista de convidados", teaser: "Como montar sem desgaste e quantas ausências considerar." },
  { title: "Cronograma de planejamento", teaser: "O que resolver 12, 9, 6, 4 e 2 meses antes, e no último mês." },
  { title: "Fornecedores essenciais", teaser: "Quem não pode faltar e como contratar de forma estratégica." },
  { title: "O roteiro do grande dia", teaser: "A sequência ideal, do making of à abertura da pista." },
  { title: "Guia do making of", teaser: "Os cuidados para noiva e noivo viverem esse momento com calma." },
];

const PREVIEW_PAGES = Array.from(
  { length: 11 },
  (_, i) => `/fotos/manual-noivos/paginas/pagina-${String(i + 2).padStart(2, "0")}.jpg`,
);

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 0 1 6 0v3Z" />
    </svg>
  );
}

export default async function ManualNoivosPage() {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(MANUAL_COOKIE)?.value ?? "";
  const lead = await findManualLead(cookieValue);
  const unlocked =
    Boolean(lead) || cookieValue === LEGACY_COOKIE_VALUE || /^[0-9a-f-]{36}$/.test(cookieValue);
  const emailEnabled = isMailerConfigured();

  return (
    <>
      {/* Capa + formulário */}
      <section id="receber" className="scroll-mt-32 py-12 sm:py-20">
        <Container className="max-w-6xl">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
            <div className="relative isolate mx-auto w-full max-w-sm lg:max-w-none">
              <div className="absolute -inset-4 -z-10 translate-x-6 translate-y-6 rounded-lg bg-accent/20 sm:-inset-6" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/fotos/manual-noivos/paginas/capa.jpg"
                alt="Capa do Manual dos Noivos"
                className="w-full rounded-md shadow-2xl shadow-black/30"
              />
            </div>

            <div className="flex flex-col gap-6">
              <span className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
                Guia exclusivo · gratuito
              </span>
              <h1 className="font-serif-display text-4xl leading-tight text-foreground sm:text-5xl">
                Manual dos Noivos
              </h1>
              <p className="text-lg leading-relaxed text-muted-foreground">
                Tudo o que eu aprendi organizando casamentos, reunido num guia para
                vocês começarem o planejamento do jeito certo: quanto gastar em
                cada coisa, o que contratar primeiro, como montar a lista e como
                viver o grande dia sem correria.
              </p>
              <p className="text-sm text-muted-foreground">
                12 páginas · 10 capítulos · PDF para baixar e guardar
              </p>
              <div className="mt-2">
                <ManualLeadForm
                  unlocked={unlocked}
                  registeredEmail={lead?.email}
                  emailEnabled={emailEnabled}
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* O que tem dentro */}
      <section className="py-12 sm:py-20">
        <Container className="flex flex-col gap-12">
          <SectionHeading
            eyebrow="O que vocês vão encontrar"
            title="Do primeiro passo ao grande dia"
          />
          <ol className="mx-auto grid w-full max-w-5xl gap-x-14 sm:grid-cols-2">
            {CHAPTERS.map((chapter, i) => (
              <li key={chapter.title} className="flex gap-5 border-t border-border py-6">
                <span className="font-serif-display text-2xl text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-serif-display text-lg text-foreground">{chapter.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{chapter.teaser}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Espiadinha nas páginas */}
      <section className="py-12 sm:py-20">
        <Container className="flex max-w-7xl flex-col items-center gap-10">
          <SectionHeading
            eyebrow="Uma espiadinha"
            title="Feito com o mesmo cuidado que eu levo para cada casamento"
          />
          <div className="relative w-full">
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-6">
              {PREVIEW_PAGES.map((src, i) => (
                <div
                  key={src}
                  className={`relative overflow-hidden rounded-md shadow-lg shadow-black/10 ${
                    i >= 9 ? "hidden lg:block" : ""
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt=""
                    loading="lazy"
                    className="aspect-[4/5] w-full scale-110 object-cover blur-[3px]"
                  />
                  <div className="absolute inset-0 flex items-end justify-end bg-black/10 p-2 text-white/90">
                    <LockIcon />
                  </div>
                </div>
              ))}
              <a
                href="#receber"
                className="flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-md border border-accent/50 p-3 text-center text-accent-dark transition hover:bg-accent/10"
              >
                <LockIcon />
                <span className="text-xs font-medium sm:text-sm">
                  {unlocked ? "Baixar o manual" : "Liberar todas as páginas"}
                </span>
              </a>
            </div>
          </div>
        </Container>
      </section>

      {/* Frase final */}
      <section className="relative overflow-hidden py-24 text-center text-white sm:py-32">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/fotos/manual-noivos/casal-pb-beijo.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover grayscale"
        />
        <div className="absolute inset-0 bg-black/55" />
        <Container className="relative flex flex-col items-center gap-6">
          <p className="max-w-2xl font-serif-display text-xl leading-relaxed sm:text-2xl">
            O casamento não é apenas sobre a celebração de um dia especial, mas
            sobre tudo o que ele representa: a união de duas histórias e o início
            de uma vida em conjunto.
          </p>
          <a
            href="#receber"
            className="inline-flex items-center justify-center rounded-full border border-white px-7 py-3 text-sm font-medium text-white transition hover:bg-white/10"
          >
            {unlocked ? "Baixar o Manual dos Noivos" : "Quero receber o manual"}
          </a>
        </Container>
      </section>
    </>
  );
}
