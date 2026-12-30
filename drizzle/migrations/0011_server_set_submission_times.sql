CREATE OR REPLACE FUNCTION public.validate_app_rating()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  -- The submission time is always the server's, never the caller's.
  NEW.created_at := now();

  IF NEW.rating < 1 OR NEW.rating > 5 THEN
    RAISE EXCEPTION 'Rating must be between 1 and 5';
  END IF;
  IF NEW.comment IS NOT NULL AND length(NEW.comment) > 500 THEN
    RAISE EXCEPTION 'Comment too long (max 500 characters)';
  END IF;
  IF NEW.session_id IS NULL OR length(NEW.session_id) > 100 THEN
    RAISE EXCEPTION 'Invalid session ID';
  END IF;
  IF NEW.country IS NOT NULL AND (length(NEW.country) <> 2 OR NEW.country !~ '^[A-Z]{2}$') THEN
    RAISE EXCEPTION 'Invalid country code';
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.validate_email_capture()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  -- The saved time is always the server's, never the caller's.
  NEW.created_at := now();

  IF NEW.email !~ '^[a-zA-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$' THEN
    RAISE EXCEPTION 'Invalid email format';
  END IF;
  IF length(NEW.email) > 255 THEN
    RAISE EXCEPTION 'Email too long';
  END IF;
  IF NEW.country IS NOT NULL AND (length(NEW.country) <> 2 OR NEW.country !~ '^[A-Z]{2}$') THEN
    RAISE EXCEPTION 'Invalid country code';
  END IF;
  RETURN NEW;
END;
$function$;