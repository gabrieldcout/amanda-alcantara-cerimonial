"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { appendManualLead, MANUAL_COOKIE } from "@/lib/manualLeads";
import { appendErrorLog } from "@/lib/errorLog";

export type ManualLeadState = {
  success?: boolean;
  error?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "phone", string>>;
};

export async function submitManualLead(
  _prev: ManualLeadState,
  formData: FormData,
): Promise<ManualLeadState> {
  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 160);
  const phone = String(formData.get("phone") ?? "").trim().slice(0, 30);
  const weddingDate = String(formData.get("weddingDate") ?? "").trim().slice(0, 20);

  const fieldErrors: ManualLeadState["fieldErrors"] = {};
  if (name.length < 2) fieldErrors.name = "Conta pra gente seu nome.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors.email = "Confira o e-mail.";
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 13) {
    fieldErrors.phone = "Coloque o celular com DDD.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Confira os campos destacados.", fieldErrors };
  }

  try {
    await appendManualLead({
      at: new Date().toISOString(),
      name,
      email,
      phone,
      weddingDate: weddingDate || undefined,
    });
  } catch (error) {
    // Não trava a noiva por causa disso; o erro aparece em Admin → Erros do site.
    console.error("Falha ao salvar lead do manual:", error);
    await appendErrorLog({
      at: new Date().toISOString(),
      path: "/manual-noivos",
      method: "POST",
      kind: "action",
      route: "/manual-noivos",
      message: `Lead do manual não salvo (${name}, ${email}, ${phone}): ${String(error)}`,
    }).catch(() => {});
  }

  const cookieStore = await cookies();
  cookieStore.set(MANUAL_COOKIE, "1", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  revalidatePath("/admin/leads");
  return { success: true };
}
