CREATE OR REPLACE FUNCTION public.delete_account_data(_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Missing account';
  END IF;

  -- Only entries tied to this account's own assessments. A matching email address alone
  -- is not proof of ownership, so it must never decide what gets deleted.
  DELETE FROM public.email_captures c
  WHERE c.assessment_id IN (SELECT a.id FROM public.assessments a WHERE a.user_id = _user_id);

  DELETE FROM public.roadmap_tasks WHERE user_id = _user_id;
  DELETE FROM public.skill_progress WHERE user_id = _user_id;
  DELETE FROM public.outcomes WHERE user_id = _user_id;
  DELETE FROM public.email_nudge_log WHERE user_id = _user_id;
  DELETE FROM public.assessments WHERE user_id = _user_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.delete_account_data(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_account_data(uuid) TO service_role;