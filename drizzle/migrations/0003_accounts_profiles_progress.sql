-- ===== assessments: new columns =====
ALTER TABLE public.assessments
  ADD COLUMN IF NOT EXISTS taken_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS answers jsonb,
  ADD COLUMN IF NOT EXISTS top_matches jsonb,
  ADD COLUMN IF NOT EXISTS skills_have text[],
  ADD COLUMN IF NOT EXISTS skills_missing text[],
  ADD COLUMN IF NOT EXISTS personality_traits text[];

UPDATE public.assessments SET taken_at = created_at WHERE taken_at <> created_at;

CREATE INDEX IF NOT EXISTS assessments_user_id_created_idx ON public.assessments (user_id, created_at DESC);

DROP POLICY IF EXISTS "No direct read on assessments" ON public.assessments;
CREATE POLICY "No anonymous read on assessments" ON public.assessments
  FOR SELECT TO anon USING (false);
CREATE POLICY "Users read own assessments" ON public.assessments
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
GRANT SELECT ON public.assessments TO authenticated;

-- ===== create_assessment: optional new fields, records the signed-in user =====
DROP FUNCTION public.create_assessment(jsonb, text[], text[], jsonb, jsonb, text, text, text, text, text, text);

CREATE FUNCTION public.create_assessment(
  _personality_answers jsonb, _passion_areas text[], _current_skills text[],
  _career_matches jsonb, _recommended_skills jsonb, _session_id text,
  _gender text DEFAULT NULL, _country text DEFAULT NULL, _career_stage text DEFAULT NULL,
  _experience_level text DEFAULT NULL, _current_goal text DEFAULT NULL,
  _answers jsonb DEFAULT NULL, _top_matches jsonb DEFAULT NULL,
  _skills_missing text[] DEFAULT NULL, _personality_traits text[] DEFAULT NULL
)
RETURNS TABLE(id uuid, share_id text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF _session_id IS NULL OR length(_session_id) > 100 THEN
    RAISE EXCEPTION 'Invalid session ID';
  END IF;
  IF _gender IS NOT NULL AND _gender NOT IN ('female','male','non-binary','prefer-not-to-say') THEN
    RAISE EXCEPTION 'Invalid gender value';
  END IF;
  IF _country IS NOT NULL AND _country !~ '^[A-Z]{2}$' THEN
    RAISE EXCEPTION 'Invalid country code';
  END IF;
  IF _career_stage IS NOT NULL AND _career_stage NOT IN (
    'student','recent-graduate','early-career','mid-career','senior','career-switcher','entrepreneur','ngo-development'
  ) THEN
    RAISE EXCEPTION 'Invalid career stage';
  END IF;
  IF _experience_level IS NOT NULL AND _experience_level NOT IN (
    'beginner','basic-awareness','intermediate','advanced','expert'
  ) THEN
    RAISE EXCEPTION 'Invalid experience level';
  END IF;
  IF _current_goal IS NOT NULL AND _current_goal NOT IN (
    'break-in','identify-path','develop-skills','transition','advance','consultant','build-business','find-jobs','strengthen-esg','carbon-climate-finance'
  ) THEN
    RAISE EXCEPTION 'Invalid current goal';
  END IF;
  IF _top_matches IS NOT NULL AND (jsonb_typeof(_top_matches) <> 'array' OR jsonb_array_length(_top_matches) > 5) THEN
    RAISE EXCEPTION 'Invalid top matches';
  END IF;
  IF coalesce(array_length(_skills_missing, 1), 0) > 30 OR coalesce(array_length(_personality_traits, 1), 0) > 30 THEN
    RAISE EXCEPTION 'Too many values';
  END IF;
  IF _answers IS NOT NULL AND length(_answers::text) > 10000 THEN
    RAISE EXCEPTION 'Answers too large';
  END IF;

  IF NOT public.check_rate_limit('assessments', _session_id, 10, 60) THEN
    RAISE EXCEPTION 'Rate limit exceeded';
  END IF;

  RETURN QUERY
  INSERT INTO assessments (
    personality_answers, passion_areas, current_skills,
    career_matches, recommended_skills, session_id,
    gender, country, career_stage, experience_level, current_goal,
    user_id, answers, top_matches, skills_have, skills_missing, personality_traits
  ) VALUES (
    _personality_answers, _passion_areas, _current_skills,
    _career_matches, _recommended_skills, _session_id,
    _gender, _country, _career_stage, _experience_level, _current_goal,
    auth.uid(), _answers, _top_matches, _current_skills, _skills_missing, _personality_traits
  )
  RETURNING assessments.id, assessments.share_id;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.create_assessment(jsonb, text[], text[], jsonb, jsonb, text, text, text, text, text, text, jsonb, jsonb, text[], text[]) FROM public;
GRANT EXECUTE ON FUNCTION public.create_assessment(jsonb, text[], text[], jsonb, jsonb, text, text, text, text, text, text, jsonb, jsonb, text[], text[]) TO anon, authenticated, service_role;

-- ===== claim an anonymous assessment for the signed-in user =====
CREATE FUNCTION public.claim_assessment(_assessment_id uuid, _session_id text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _n int;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Not signed in';
  END IF;
  IF _assessment_id IS NULL OR _session_id IS NULL OR length(_session_id) > 100 THEN
    RETURN false;
  END IF;
  UPDATE assessments
     SET user_id = _uid
   WHERE id = _assessment_id
     AND session_id = _session_id
     AND user_id IS NULL;
  GET DIAGNOSTICS _n = ROW_COUNT;
  RETURN _n > 0;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.claim_assessment(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.claim_assessment(uuid, text) TO authenticated, service_role;

-- ===== profiles =====
CREATE TABLE public.profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text CHECK (full_name IS NULL OR length(full_name) <= 120),
  country text CHECK (country IS NULL OR country ~ '^[A-Z]{2}$'),
  gender text CHECK (gender IS NULL OR gender IN ('female','male','non-binary','prefer-not-to-say')),
  education_level text CHECK (education_level IS NULL OR education_level IN ('secondary','diploma','bachelors','masters','doctorate','other')),
  career_stage text CHECK (career_stage IS NULL OR career_stage IN ('student','early_career','career_switcher','mid_career','senior')),
  consent_research boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own profile" ON public.profiles
  FOR ALL TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  BEGIN
    INSERT INTO public.profiles (user_id, full_name)
    VALUES (
      NEW.id,
      left(nullif(trim(coalesce(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', '')), ''), 120)
    )
    ON CONFLICT (user_id) DO NOTHING;
  EXCEPTION WHEN OTHERS THEN
    -- never block sign-up; the app creates the profile during onboarding if it is missing
    NULL;
  END;
  RETURN NEW;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ===== skill_progress =====
CREATE TABLE public.skill_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  path text NOT NULL CHECK (length(path) BETWEEN 1 AND 100),
  skill text NOT NULL CHECK (length(skill) BETWEEN 1 AND 100),
  status text NOT NULL DEFAULT 'missing' CHECK (status IN ('have','building','missing')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, path, skill)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skill_progress TO authenticated;
GRANT ALL ON public.skill_progress TO service_role;
ALTER TABLE public.skill_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own skill progress" ON public.skill_progress
  FOR ALL TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- ===== roadmap_tasks =====
CREATE TABLE public.roadmap_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  path text NOT NULL CHECK (length(path) BETWEEN 1 AND 100),
  phase smallint NOT NULL CHECK (phase IN (30, 60, 90)),
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  type text NOT NULL CHECK (type IN ('course','certification','project','networking')),
  url text CHECK (url IS NULL OR (length(url) <= 500 AND url ~* '^https?://')),
  done boolean NOT NULL DEFAULT false,
  done_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, path, phase, title)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.roadmap_tasks TO authenticated;
GRANT ALL ON public.roadmap_tasks TO service_role;
ALTER TABLE public.roadmap_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own roadmap tasks" ON public.roadmap_tasks
  FOR ALL TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- ===== outcomes =====
CREATE TABLE public.outcomes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  type text NOT NULL CHECK (type IN ('course_completed','certification','interview','internship','job','freelance_gig')),
  note text CHECK (note IS NULL OR length(note) <= 500),
  date date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX outcomes_user_date_idx ON public.outcomes (user_id, date DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.outcomes TO authenticated;
GRANT ALL ON public.outcomes TO service_role;
ALTER TABLE public.outcomes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own outcomes" ON public.outcomes
  FOR ALL TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- ===== roles =====
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- ===== admin totals (counts only) =====
CREATE FUNCTION public.get_admin_stats()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _result jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Not allowed';
  END IF;

  SELECT jsonb_build_object(
    'accounts', (SELECT count(*) FROM profiles),
    'onboarded', (SELECT count(*) FROM profiles WHERE country IS NOT NULL AND education_level IS NOT NULL AND career_stage IS NOT NULL),
    'research_consents', (SELECT count(*) FROM profiles WHERE consent_research),
    'assessments_total', (SELECT count(*) FROM assessments),
    'assessments_saved', (SELECT count(*) FROM assessments WHERE user_id IS NOT NULL),
    'tasks_total', (SELECT count(*) FROM roadmap_tasks),
    'tasks_done', (SELECT count(*) FROM roadmap_tasks WHERE done),
    'outcomes_total', (SELECT count(*) FROM outcomes),
    'by_country', (SELECT coalesce(jsonb_agg(jsonb_build_object('label', k, 'count', c) ORDER BY c DESC, k), '[]'::jsonb)
                   FROM (SELECT coalesce(country, 'Not set') k, count(*) c FROM profiles GROUP BY 1) s),
    'by_career_stage', (SELECT coalesce(jsonb_agg(jsonb_build_object('label', k, 'count', c) ORDER BY c DESC, k), '[]'::jsonb)
                   FROM (SELECT coalesce(career_stage, 'Not set') k, count(*) c FROM profiles GROUP BY 1) s),
    'by_gender', (SELECT coalesce(jsonb_agg(jsonb_build_object('label', k, 'count', c) ORDER BY c DESC, k), '[]'::jsonb)
                   FROM (SELECT coalesce(gender, 'Not set') k, count(*) c FROM profiles GROUP BY 1) s),
    'by_education', (SELECT coalesce(jsonb_agg(jsonb_build_object('label', k, 'count', c) ORDER BY c DESC, k), '[]'::jsonb)
                   FROM (SELECT coalesce(education_level, 'Not set') k, count(*) c FROM profiles GROUP BY 1) s),
    'by_top_path', (SELECT coalesce(jsonb_agg(jsonb_build_object('label', k, 'count', c) ORDER BY c DESC, k), '[]'::jsonb)
                   FROM (SELECT coalesce(career_matches->0->'career'->>'title', 'Unknown') k, count(*) c FROM assessments GROUP BY 1) s),
    'outcomes_by_type', (SELECT coalesce(jsonb_agg(jsonb_build_object('label', k, 'count', c) ORDER BY c DESC, k), '[]'::jsonb)
                   FROM (SELECT type k, count(*) c FROM outcomes GROUP BY 1) s)
  ) INTO _result;

  RETURN _result;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.get_admin_stats() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_admin_stats() TO authenticated, service_role;