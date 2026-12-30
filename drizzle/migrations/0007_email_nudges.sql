-- Email nudges: per-user switch (off unless the person opts in), unsubscribe token, last-seen time and a send log.
ALTER TABLE public.profiles
  ADD COLUMN email_nudges boolean NOT NULL DEFAULT false,
  ADD COLUMN unsubscribe_token uuid NOT NULL DEFAULT gen_random_uuid(),
  ADD COLUMN last_seen_at timestamptz NOT NULL DEFAULT now();
CREATE UNIQUE INDEX profiles_unsubscribe_token_key ON public.profiles (unsubscribe_token);

CREATE TABLE public.email_nudge_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('welcome', 'first_skill', 'starter_project', 'progress_check', 'sprint_invite', 'reengage')),
  sent_at timestamptz NOT NULL DEFAULT now()
);
-- Each email in the series goes out once per person; the "we miss you" email can repeat after a new quiet spell.
CREATE UNIQUE INDEX email_nudge_log_series_once ON public.email_nudge_log (user_id, kind) WHERE kind <> 'reengage';
CREATE INDEX email_nudge_log_user_kind_sent_idx ON public.email_nudge_log (user_id, kind, sent_at DESC);
GRANT ALL ON public.email_nudge_log TO service_role;
ALTER TABLE public.email_nudge_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "No direct access to email_nudge_log" ON public.email_nudge_log FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

-- Unsubscribe from the link in an email: no sign-in needed, the secret token identifies the person.
CREATE FUNCTION public.unsubscribe_email_nudges(_token uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF _token IS NULL THEN
    RETURN false;
  END IF;
  UPDATE public.profiles SET email_nudges = false WHERE unsubscribe_token = _token;
  RETURN FOUND;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.unsubscribe_email_nudges(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.unsubscribe_email_nudges(uuid) TO anon, authenticated, service_role;

-- Which email (at most one per person) is due right now. Only the email sender (service role) may call it.
CREATE FUNCTION public.get_due_email_nudges(_user_id uuid DEFAULT NULL)
RETURNS TABLE (user_id uuid, email text, full_name text, kind text, unsubscribe_token uuid, focus_path text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH base AS (
    SELECT p.user_id, u.email::text AS email, p.full_name, p.unsubscribe_token, p.focus_path,
           u.created_at AS signed_up,
           GREATEST(p.last_seen_at, COALESCE(u.last_sign_in_at, u.created_at)) AS last_seen
    FROM public.profiles p
    JOIN auth.users u ON u.id = p.user_id
    WHERE p.email_nudges
      AND u.email IS NOT NULL
      AND u.email_confirmed_at IS NOT NULL
      AND (_user_id IS NULL OR p.user_id = _user_id)
  ),
  due AS (
    SELECT b.user_id, b.email, b.full_name, k.kind, b.unsubscribe_token, b.focus_path, k.ord
    FROM base b
    CROSS JOIN (VALUES
      ('welcome', 0, 0, 3),
      ('first_skill', 1, 3, 7),
      ('starter_project', 2, 7, 14),
      ('progress_check', 3, 14, 28),
      ('sprint_invite', 4, 28, 35)
    ) AS k(kind, ord, from_day, to_day)
    WHERE now() >= b.signed_up + make_interval(days => k.from_day)
      AND now() < b.signed_up + make_interval(days => k.to_day)
      AND NOT EXISTS (SELECT 1 FROM public.email_nudge_log l WHERE l.user_id = b.user_id AND l.kind = k.kind)
    UNION ALL
    SELECT b.user_id, b.email, b.full_name, 'reengage', b.unsubscribe_token, b.focus_path, 9
    FROM base b
    WHERE b.last_seen < now() - interval '21 days'
      AND b.signed_up < now() - interval '35 days'
      AND NOT EXISTS (
        SELECT 1 FROM public.email_nudge_log l
        WHERE l.user_id = b.user_id AND l.kind = 'reengage' AND l.sent_at > b.last_seen
      )
  )
  SELECT DISTINCT ON (d.user_id) d.user_id, d.email, d.full_name, d.kind, d.unsubscribe_token, d.focus_path
  FROM due d
  ORDER BY d.user_id, d.ord
  LIMIT 500;
$$;
REVOKE EXECUTE ON FUNCTION public.get_due_email_nudges(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_due_email_nudges(uuid) TO service_role;