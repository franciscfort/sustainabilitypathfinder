ALTER TABLE public.profiles ALTER COLUMN email_nudges SET DEFAULT false;

CREATE INDEX IF NOT EXISTS assessments_user_id_idx ON public.assessments (user_id) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS roadmap_tasks_user_id_idx ON public.roadmap_tasks (user_id);
CREATE INDEX IF NOT EXISTS skill_progress_user_id_idx ON public.skill_progress (user_id);
CREATE INDEX IF NOT EXISTS outcomes_user_id_idx ON public.outcomes (user_id);

-- Removes everything saved for one account. The sign-in record itself is removed by the server function that calls this.
CREATE OR REPLACE FUNCTION public.delete_account_data(_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _email text;
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Missing account';
  END IF;

  SELECT lower(u.email) INTO _email FROM auth.users u WHERE u.id = _user_id;

  DELETE FROM public.email_captures c
  WHERE c.assessment_id IN (SELECT a.id FROM public.assessments a WHERE a.user_id = _user_id)
     OR (_email IS NOT NULL AND lower(c.email) = _email);

  DELETE FROM public.roadmap_tasks WHERE user_id = _user_id;
  DELETE FROM public.skill_progress WHERE user_id = _user_id;
  DELETE FROM public.outcomes WHERE user_id = _user_id;
  DELETE FROM public.email_nudge_log WHERE user_id = _user_id;
  DELETE FROM public.assessments WHERE user_id = _user_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.delete_account_data(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_account_data(uuid) TO service_role;

-- Accounts with no sign-in and no dashboard visit for 5 years. Admin accounts are never listed.
CREATE OR REPLACE FUNCTION public.get_inactive_account_ids()
RETURNS TABLE(user_id uuid)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.id
  FROM auth.users u
  LEFT JOIN public.profiles p ON p.user_id = u.id
  WHERE GREATEST(COALESCE(u.last_sign_in_at, u.created_at), COALESCE(p.last_seen_at, u.created_at)) < now() - interval '5 years'
    AND NOT EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = u.id AND r.role = 'admin')
  ORDER BY u.created_at
  LIMIT 200;
$$;

REVOKE EXECUTE ON FUNCTION public.get_inactive_account_ids() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_inactive_account_ids() TO service_role;

-- Monthly clean-up: assessments saved to an account now stay until the account is deleted.
SELECT cron.schedule(
  'retention-5y-cleanup',
  '0 3 1 * *',
  $job$
    DELETE FROM public.email_captures WHERE created_at < now() - interval '5 years';
    DELETE FROM public.assessments WHERE created_at < now() - interval '5 years' AND user_id IS NULL;
  $job$
);