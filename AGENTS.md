# Project rules

- Anonymous visitors reach the database only through SECURITY DEFINER functions; tables they write to have no direct read. Why: prevents enumeration of other people's data.
- Account-owned tables are queried directly from the browser under own-row RLS (`user_id = auth.uid()`), with `user_id` defaulted in the database. Why: the signed-in user is the access boundary, so no extra function layer is needed.
- Roles live in `user_roles` and are checked on the server with `has_role()`; admin reads go through one aggregate-only function. Why: admins must never receive individual rows.
- Auth state comes from `AuthProvider` / `useAuth` (inside BrowserRouter); Google sign-in goes through `@/integrations/lovable`, never the Supabase OAuth call. Why: managed sign-in only works through that helper.
- Result reshaping for accounts (fit score, starter tasks and skills) lives in `src/lib/accountData.ts` and must not alter `careerMatcher.ts`. Why: matching logic is fixed by the owner.
- Owner-editable dashboard content lives in its own tables, readable by any signed-in user and writable only through RLS policies that call `has_role(..., 'admin')`; the dashboard reads them directly and `/admin/content` edits them. Why: content changes must not need a code change, and the browser can never be trusted to gate writes.
- A user's roadmap is filled by the `copy_roadmap_template` database function, not by browser code. Why: the copy is all-or-nothing and only happens once per path.
- Marketing-style emails (the nudge series) go through the Resend connector gateway from edge functions sharing `_shared/nudges.ts`; who is due is decided by the `get_due_email_nudges` database function (service role only), and a row in `email_nudge_log` is written before each send. Why: Lovable's built-in emails do not allow drip or re-engagement mail, and the log is what stops duplicates.
