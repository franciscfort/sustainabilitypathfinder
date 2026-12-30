CREATE OR REPLACE FUNCTION public.set_skill_progress_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- The "last changed" time is always the server's, never the caller's.
  IF TG_OP = 'INSERT' THEN
    NEW.updated_at := now();
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    NEW.updated_at := now();
  ELSE
    NEW.updated_at := OLD.updated_at;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.set_skill_progress_updated_at() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_skill_progress_updated_at ON public.skill_progress;
CREATE TRIGGER trg_skill_progress_updated_at
BEFORE INSERT OR UPDATE ON public.skill_progress
FOR EACH ROW EXECUTE FUNCTION public.set_skill_progress_updated_at();