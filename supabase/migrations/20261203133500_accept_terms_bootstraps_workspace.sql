-- 3 Dec 2026 (applied to production by Claude from the TGL Ops session; recorded here so the repo matches).
-- Bug: a brand-new user has no tenant_members row until the dashboard bootstraps one, but the consent gate runs
-- first, so tv_accept_terms updated zero rows and /consent looped forever (found in the stranger sign-up test).
-- Fix: accepting the terms creates the workspace first (tv_bootstrap_tenant is idempotent) and fails loudly if
-- nothing was recorded. Replaces the version in 20261110190000_legal_day32.sql.
create or replace function public.tv_accept_terms(p_version text)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_rows int;
begin
  if auth.uid() is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  perform public.tv_bootstrap_tenant(null);
  update public.tenant_members set terms_version = p_version, terms_accepted_at = now() where user_id = auth.uid();
  get diagnostics v_rows = row_count;
  if v_rows = 0 then raise exception 'terms not recorded: no workspace membership'; end if;
end
$function$;
revoke execute on function public.tv_accept_terms(text) from public, anon;
grant execute on function public.tv_accept_terms(text) to authenticated;

-- Also worth changing in app/consent/actions.ts: check the RPC's error and show it, instead of redirecting to
-- /dashboard regardless (that is why the loop was silent):
--   const { error } = await supabase.rpc("tv_accept_terms", { p_version: LEGAL_VERSION });
--   if (error) redirect("/consent?error=2");
