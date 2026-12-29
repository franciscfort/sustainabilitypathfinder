# Project rules

- Anonymous visitors reach the database only through SECURITY DEFINER functions; tables they write to have no direct read. Why: prevents enumeration of other people's data.
- Account-owned tables are queried directly from the browser under own-row RLS (`user_id = auth.uid()`), with `user_id` defaulted in the database. Why: the signed-in user is the access boundary, so no extra function layer is needed.
- Roles live in `user_roles` and are checked on the server with `has_role()`; admin reads go through one aggregate-only function. Why: admins must never receive individual rows.
- Auth state comes from `AuthProvider` / `useAuth` (inside BrowserRouter); Google sign-in goes through `@/integrations/lovable`, never the Supabase OAuth call. Why: managed sign-in only works through that helper.
- Result reshaping for accounts (fit score, starter tasks and skills) lives in `src/lib/accountData.ts` and must not alter `careerMatcher.ts`. Why: matching logic is fixed by the owner.
