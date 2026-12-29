DROP POLICY IF EXISTS "Rate-limited assessment creation" ON public.assessments;
CREATE POLICY "Rate-limited assessment creation" ON public.assessments
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    session_id IS NOT NULL
    AND check_rate_limit('assessments'::text, session_id, 10, 60)
    AND (user_id IS NULL OR user_id = (select auth.uid()))
  );