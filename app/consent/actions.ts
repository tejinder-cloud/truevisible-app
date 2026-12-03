"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LEGAL_VERSION } from "@/lib/legal";
import { consentNext } from "@/lib/consent";

export async function acceptTerms(fd: FormData) {
  if (fd.get("agree") !== "on") redirect(consentNext(false, null));
  const supabase = await createClient();
  const { error } = await supabase.rpc("tv_accept_terms", { p_version: LEGAL_VERSION });
  // Never go to the dashboard unless the acceptance was recorded: the dashboard would send the visitor straight back here.
  if (error) console.error("[consent] tv_accept_terms failed:", error.code, error.message);
  redirect(consentNext(true, error));
}
