// What the consent form does next, kept out of the server action so it can be tested.
// error=1: the box wasn't ticked. error=2: the database didn't record the acceptance.

export type ConsentError = "1" | "2";

/** Where to send the visitor after they submit the consent form. Only a recorded acceptance reaches the dashboard. */
export function consentNext(agreed: boolean, rpcError: { message?: string } | null | undefined): string {
  if (!agreed) return "/consent?error=1";
  if (rpcError) return "/consent?error=2";
  return "/dashboard";
}

/** The plain message shown on /consent for an error code; null when there is nothing to show. */
export function consentMessage(code: string | undefined, supportEmail: string): string | null {
  if (!code) return null;
  if (code === "2") return `We couldn't save your agreement, so we haven't taken you to your dashboard. Please try again. If it happens again, email ${supportEmail} and we'll sort it out.`;
  return "Please tick the box to continue.";
}
