-- Editable dashboard content: roadmap templates, recommended resources and starter projects.
CREATE TABLE public.roadmap_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  path text NOT NULL CHECK (length(path) BETWEEN 1 AND 100),
  phase smallint NOT NULL CHECK (phase IN (30, 60, 90)),
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  type text NOT NULL CHECK (type IN ('course', 'certification', 'project', 'networking')),
  url text CHECK (url IS NULL OR (length(url) <= 500 AND url ~* '^https?://')),
  sort_order integer NOT NULL DEFAULT 100,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (path, phase, title)
);

CREATE TABLE public.resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  url text NOT NULL CHECK (length(url) <= 500 AND url ~* '^https?://'),
  path text CHECK (path IS NULL OR length(path) BETWEEN 1 AND 100),
  level text NOT NULL DEFAULT 'beginner' CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  cost text NOT NULL DEFAULT 'free' CHECK (cost IN ('free', 'paid')),
  type text NOT NULL DEFAULT 'course' CHECK (type IN ('course', 'ebook', 'roadmap', 'community')),
  pinned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON COLUMN public.resources.path IS 'Career path id; NULL means the resource applies to every path.';
COMMENT ON COLUMN public.resources.pinned IS 'Always shown on the dashboard for its path (or every path when path is NULL).';
CREATE INDEX resources_path_idx ON public.resources (path);

CREATE TABLE public.starter_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  path text NOT NULL UNIQUE CHECK (length(path) BETWEEN 1 AND 100),
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  summary text NOT NULL CHECK (length(summary) BETWEEN 1 AND 1000),
  est_hours integer CHECK (est_hours IS NULL OR est_hours BETWEEN 1 AND 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.roadmap_templates, public.resources, public.starter_projects TO authenticated;
GRANT ALL ON public.roadmap_templates, public.resources, public.starter_projects TO service_role;

ALTER TABLE public.roadmap_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.starter_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in users read roadmap_templates" ON public.roadmap_templates FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins add roadmap_templates" ON public.roadmap_templates FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins edit roadmap_templates" ON public.roadmap_templates FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins delete roadmap_templates" ON public.roadmap_templates FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Signed-in users read resources" ON public.resources FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins add resources" ON public.resources FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins edit resources" ON public.resources FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins delete resources" ON public.resources FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Signed-in users read starter_projects" ON public.starter_projects FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins add starter_projects" ON public.starter_projects FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins edit starter_projects" ON public.starter_projects FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins delete starter_projects" ON public.starter_projects FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

-- Copies a path's template into the signed-in user's roadmap the first time they focus on it.
CREATE FUNCTION public.copy_roadmap_template(_path text)
RETURNS integer
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _count integer;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Not signed in';
  END IF;
  IF _path IS NULL OR length(_path) NOT BETWEEN 1 AND 100 THEN
    RAISE EXCEPTION 'Invalid path';
  END IF;
  IF EXISTS (SELECT 1 FROM public.roadmap_tasks WHERE user_id = _uid AND path = _path) THEN
    RETURN 0;
  END IF;
  INSERT INTO public.roadmap_tasks (user_id, path, phase, title, type, url, created_at)
  SELECT _uid, t.path, t.phase, t.title, t.type, t.url,
         now() + (row_number() OVER (ORDER BY t.phase, t.sort_order, t.created_at, t.id)) * interval '1 millisecond'
  FROM public.roadmap_templates t
  WHERE t.path = _path
  ON CONFLICT (user_id, path, phase, title) DO NOTHING;
  GET DIAGNOSTICS _count = ROW_COUNT;
  RETURN _count;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.copy_roadmap_template(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.copy_roadmap_template(text) TO authenticated, service_role;

INSERT INTO public.roadmap_templates (path, phase, title, type, url, sort_order) VALUES
('esg-reporting', 30, 'Read the GRI Universal Standards', 'course', NULL, 10),
('esg-reporting', 30, 'Complete CDP Disclosure training', 'course', NULL, 20),
('esg-reporting', 30, 'Study one public sustainability report end-to-end', 'course', NULL, 30),
('esg-reporting', 60, 'Take a GHG accounting short course', 'course', NULL, 40),
('esg-reporting', 60, 'Draft a mock Scope 1+2 inventory in Excel', 'project', NULL, 50),
('esg-reporting', 60, 'Start the GRI Certified course', 'certification', NULL, 60),
('esg-reporting', 90, 'Build a sample sustainability dashboard', 'project', NULL, 70),
('esg-reporting', 90, 'Network with 5 ESG professionals', 'networking', NULL, 80),
('esg-reporting', 90, 'Apply to 10 ESG analyst roles', 'networking', NULL, 90),
('esg-reporting', 60, 'Earn: GHG Protocol Corporate Standard', 'certification', NULL, 100),
('climate-policy', 30, 'Read the IPCC AR6 Synthesis Report', 'course', NULL, 10),
('climate-policy', 30, 'Track 3 policy newsletters daily', 'course', NULL, 20),
('climate-policy', 30, 'Complete Carbon Literacy training', 'course', NULL, 30),
('climate-policy', 60, 'Write 2 mock policy briefs', 'project', NULL, 40),
('climate-policy', 60, 'Attend one policy webinar weekly', 'networking', NULL, 50),
('climate-policy', 60, 'Reach out to 5 policy professionals', 'networking', NULL, 60),
('climate-policy', 90, 'Volunteer with an NGO on a policy submission', 'project', NULL, 70),
('climate-policy', 90, 'Apply to research assistant and policy roles', 'networking', NULL, 80),
('climate-policy', 60, 'Earn: Carbon Literacy Project', 'certification', NULL, 90),
('climate-communications', 30, 'Read ''Don''t Even Think About It'' by Marshall', 'course', NULL, 10),
('climate-communications', 30, 'Subscribe to 3 climate newsletters', 'course', NULL, 20),
('climate-communications', 30, 'Start a personal climate writing or social channel', 'course', NULL, 30),
('climate-communications', 60, 'Complete a free copywriting or video editing course', 'course', NULL, 40),
('climate-communications', 60, 'Publish 5 pieces of climate content', 'project', NULL, 50),
('climate-communications', 60, 'Build a portfolio site', 'project', NULL, 60),
('climate-communications', 90, 'Pitch one piece to a climate publication', 'course', NULL, 70),
('climate-communications', 90, 'Apply to communications roles in NGOs and climate startups', 'networking', NULL, 80),
('climate-communications', 60, 'Earn: Carbon Literacy Project', 'certification', NULL, 90),
('carbon-markets', 30, 'Complete MyClimate Carbon Markets 101', 'course', NULL, 10),
('carbon-markets', 30, 'Read ''Net Zero'' by Dieter Helm', 'course', NULL, 20),
('carbon-markets', 30, 'Follow 5 carbon market analysts', 'course', NULL, 30),
('carbon-markets', 60, 'Take ICROA or PRI Academy course', 'course', NULL, 40),
('carbon-markets', 60, 'Build a simple project cashflow model', 'project', NULL, 50),
('carbon-markets', 60, 'Network with 5 climate finance professionals', 'networking', NULL, 60),
('carbon-markets', 90, 'Publish an analysis of one carbon project', 'project', NULL, 70),
('carbon-markets', 90, 'Apply to climate finance and carbon analyst roles', 'networking', NULL, 80),
('carbon-markets', 60, 'Earn: PRI Academy: ESG Investing Foundations', 'certification', NULL, 90),
('renewable-energy', 30, 'Take edX ''Renewable Energy 100''', 'course', NULL, 10),
('renewable-energy', 30, 'Read ''Electrify'' by Saul Griffith', 'course', NULL, 20),
('renewable-energy', 30, 'Map the renewables value chain', 'project', NULL, 30),
('renewable-energy', 60, 'Build a basic LCOE model in Excel', 'project', NULL, 40),
('renewable-energy', 60, 'Learn QGIS basics', 'course', NULL, 50),
('renewable-energy', 60, 'Attend a renewables industry event or webinar', 'networking', NULL, 60),
('renewable-energy', 90, 'Complete one portfolio project', 'project', NULL, 70),
('renewable-energy', 90, 'Apply to developer, analyst, and engineer roles', 'networking', NULL, 80),
('renewable-energy', 60, 'Earn: Renewable Energy 100 (edX)', 'certification', NULL, 90),
('sustainability-data', 30, 'Complete Google Data Analytics intro modules', 'course', NULL, 10),
('sustainability-data', 30, 'Learn GHG Protocol basics', 'course', NULL, 20),
('sustainability-data', 30, 'Pick a climate dataset to explore', 'course', NULL, 30),
('sustainability-data', 60, 'Build a Power BI sustainability dashboard', 'project', NULL, 40),
('sustainability-data', 60, 'Take a Python for data course', 'course', NULL, 50),
('sustainability-data', 60, 'Publish one analysis post', 'project', NULL, 60),
('sustainability-data', 90, 'Build a portfolio repo on GitHub', 'project', NULL, 70),
('sustainability-data', 90, 'Apply to climate tech and ESG data roles', 'networking', NULL, 80),
('sustainability-data', 60, 'Earn: GHG Protocol Corporate Standard', 'certification', NULL, 90),
('community-sustainability', 30, 'Read ''Drawdown'' food chapters', 'course', NULL, 10),
('community-sustainability', 30, 'Take EMF circularity course', 'course', NULL, 20),
('community-sustainability', 30, 'Volunteer with a food NGO', 'project', NULL, 30),
('community-sustainability', 60, 'Complete a MEL or impact intro course', 'course', NULL, 40),
('community-sustainability', 60, 'Interview 5 practitioners', 'course', NULL, 50),
('community-sustainability', 60, 'Visit a farm or co-op', 'course', NULL, 60),
('community-sustainability', 90, 'Publish a case study', 'project', NULL, 70),
('community-sustainability', 90, 'Apply to NGO and corporate food sustainability roles', 'networking', NULL, 80),
('community-sustainability', 60, 'Earn: Circular Economy in Cities', 'certification', NULL, 90),
('sustainable-supply-chain', 30, 'Read GHG Protocol Scope 3 standard', 'course', NULL, 10),
('sustainable-supply-chain', 30, 'Study EcoVadis methodology', 'course', NULL, 20),
('sustainable-supply-chain', 30, 'Map a real supply chain', 'project', NULL, 30),
('sustainable-supply-chain', 60, 'Take CIPS Sustainable Procurement intro', 'course', NULL, 40),
('sustainable-supply-chain', 60, 'Build a spend-based Scope 3 model', 'project', NULL, 50),
('sustainable-supply-chain', 60, 'Network with 5 procurement professionals', 'networking', NULL, 60),
('sustainable-supply-chain', 90, 'Publish a supplier scorecard template', 'project', NULL, 70),
('sustainable-supply-chain', 90, 'Apply to procurement and supply chain roles', 'networking', NULL, 80),
('sustainable-supply-chain', 60, 'Earn: GHG Protocol Corporate Standard', 'certification', NULL, 90),
('circular-economy', 30, 'Complete EMF ''Circular Economy in Cities''', 'course', NULL, 10),
('circular-economy', 30, 'Read ''Cradle to Cradle''', 'course', NULL, 20),
('circular-economy', 30, 'Map one product''s material flow', 'project', NULL, 30),
('circular-economy', 60, 'Run a streamlined LCA', 'course', NULL, 40),
('circular-economy', 60, 'Study EPR regulations in one region', 'course', NULL, 50),
('circular-economy', 60, 'Reach out to 5 circular practitioners', 'networking', NULL, 60),
('circular-economy', 90, 'Publish a circular redesign case study', 'project', NULL, 70),
('circular-economy', 90, 'Apply to circular economy roles', 'networking', NULL, 80),
('circular-economy', 60, 'Earn: Circular Economy in Cities', 'certification', NULL, 90),
('environmental-consulting', 30, 'Study top 5 consulting frameworks', 'course', NULL, 10),
('environmental-consulting', 30, 'Read ''Net Positive'' by Polman & Winston', 'course', NULL, 20),
('environmental-consulting', 30, 'Take Carbon Literacy', 'course', NULL, 30),
('environmental-consulting', 60, 'Practice 5 case interviews', 'course', NULL, 40),
('environmental-consulting', 60, 'Build a sustainability strategy deck', 'project', NULL, 50),
('environmental-consulting', 60, 'Network with 10 consultants', 'networking', NULL, 60),
('environmental-consulting', 90, 'Apply to Big 4 and boutique sustainability consultancies', 'networking', NULL, 70),
('environmental-consulting', 90, 'Refresh CV with consulting framing', 'course', NULL, 80),
('environmental-consulting', 60, 'Earn: GHG Protocol Corporate Standard', 'certification', NULL, 90),
('green-building', 30, 'Study LEED Green Associate handbook', 'course', NULL, 10),
('green-building', 30, 'Tour a certified green building', 'certification', NULL, 20),
('green-building', 30, 'Read ''Drawdown'' chapters on buildings', 'project', NULL, 30),
('green-building', 60, 'Sit the LEED GA exam', 'certification', NULL, 40),
('green-building', 60, 'Learn One Click LCA basics', 'course', NULL, 50),
('green-building', 60, 'Reach out to 5 sustainability consultants', 'networking', NULL, 60),
('green-building', 90, 'Apply to sustainability consultant roles', 'networking', NULL, 70),
('green-building', 90, 'Add LEED GA badge to LinkedIn', 'networking', NULL, 80),
('green-building', 60, 'Earn: LEED Green Associate', 'certification', NULL, 90),
('biodiversity-conservation', 30, 'Take Esri GIS Fundamentals', 'course', NULL, 10),
('biodiversity-conservation', 30, 'Read TNFD framework summary', 'course', NULL, 20),
('biodiversity-conservation', 30, 'Volunteer with a local conservation group', 'project', NULL, 30),
('biodiversity-conservation', 60, 'Learn QGIS basics', 'course', NULL, 40),
('biodiversity-conservation', 60, 'Map a real habitat', 'project', NULL, 50),
('biodiversity-conservation', 60, 'Connect with 5 conservation professionals', 'networking', NULL, 60),
('biodiversity-conservation', 90, 'Publish a biodiversity case study', 'project', NULL, 70),
('biodiversity-conservation', 90, 'Apply to NGO and consulting roles', 'networking', NULL, 80),
('biodiversity-conservation', 60, 'Earn: Esri GIS Fundamentals', 'certification', NULL, 90),
('sustainable-fashion', 30, 'Complete an introductory course related to Sustainable Fashion & Textiles', 'course', NULL, 10),
('sustainable-fashion', 30, 'Read three job descriptions for Sustainable Fashion & Textiles roles', 'course', NULL, 20),
('sustainable-fashion', 60, 'Start a small portfolio project in Sustainable Fashion & Textiles', 'project', NULL, 30),
('sustainable-fashion', 60, 'Reach out to 5 professionals working in Sustainable Fashion & Textiles', 'networking', NULL, 40),
('sustainable-fashion', 90, 'Publish your portfolio project', 'project', NULL, 50),
('sustainable-fashion', 90, 'Apply to 10 roles in Sustainable Fashion & Textiles', 'networking', NULL, 60),
('water-ocean', 30, 'Complete an introductory course related to Water & Ocean Sustainability', 'course', NULL, 10),
('water-ocean', 30, 'Read three job descriptions for Water & Ocean Sustainability roles', 'course', NULL, 20),
('water-ocean', 60, 'Start a small portfolio project in Water & Ocean Sustainability', 'project', NULL, 30),
('water-ocean', 60, 'Reach out to 5 professionals working in Water & Ocean Sustainability', 'networking', NULL, 40),
('water-ocean', 90, 'Publish your portfolio project', 'project', NULL, 50),
('water-ocean', 90, 'Apply to 10 roles in Water & Ocean Sustainability', 'networking', NULL, 60),
('climate-education', 30, 'Complete an introductory course related to Climate Education & Training', 'course', NULL, 10),
('climate-education', 30, 'Read three job descriptions for Climate Education & Training roles', 'course', NULL, 20),
('climate-education', 60, 'Start a small portfolio project in Climate Education & Training', 'project', NULL, 30),
('climate-education', 60, 'Reach out to 5 professionals working in Climate Education & Training', 'networking', NULL, 40),
('climate-education', 90, 'Publish your portfolio project', 'project', NULL, 50),
('climate-education', 90, 'Apply to 10 roles in Climate Education & Training', 'networking', NULL, 60),
('education-capacity-building', 30, 'Complete Carbon Literacy training', 'course', NULL, 10),
('education-capacity-building', 30, 'Read ''Teaching Climate Change'' resources', 'course', NULL, 20),
('education-capacity-building', 30, 'Shadow or co-facilitate one workshop', 'course', NULL, 30),
('education-capacity-building', 60, 'Take an instructional design intro course', 'project', NULL, 40),
('education-capacity-building', 60, 'Design a 4-week course outline', 'project', NULL, 50),
('education-capacity-building', 60, 'Facilitate a small workshop', 'course', NULL, 60),
('education-capacity-building', 90, 'Publish a public workshop or webinar', 'project', NULL, 70),
('education-capacity-building', 90, 'Apply to education officer and L&D roles', 'networking', NULL, 80),
('education-capacity-building', 60, 'Earn: Carbon Literacy Project', 'certification', NULL, 90),
('programs-project-management', 30, 'Study Theory of Change and logframes', 'course', NULL, 10),
('programs-project-management', 30, 'Take a free project management basics course', 'project', NULL, 20),
('programs-project-management', 30, 'Read one real donor project report', 'project', NULL, 30),
('programs-project-management', 60, 'Learn PMD Pro fundamentals', 'course', NULL, 40),
('programs-project-management', 60, 'Build a full workplan + logframe for a mock project', 'project', NULL, 50),
('programs-project-management', 60, 'Practice in Asana or ClickUp', 'course', NULL, 60),
('programs-project-management', 90, 'Volunteer to coordinate a small NGO or community project', 'networking', NULL, 70),
('programs-project-management', 90, 'Apply to program officer and project coordinator roles', 'networking', NULL, 80),
('programs-project-management', 60, 'Earn: Carbon Literacy Project', 'certification', NULL, 90),
('partnerships-stakeholder-engagement', 30, 'Read UN Global Compact partnership guides', 'course', NULL, 10),
('partnerships-stakeholder-engagement', 30, 'Study 3 real corporate–NGO partnerships', 'course', NULL, 20),
('partnerships-stakeholder-engagement', 30, 'Learn stakeholder mapping', 'course', NULL, 30),
('partnerships-stakeholder-engagement', 60, 'Draft a partnership brief', 'project', NULL, 40),
('partnerships-stakeholder-engagement', 60, 'Facilitate one small stakeholder meeting', 'course', NULL, 50),
('partnerships-stakeholder-engagement', 60, 'Network with 10 engagement professionals', 'networking', NULL, 60),
('partnerships-stakeholder-engagement', 90, 'Publish a partnership case study', 'project', NULL, 70),
('partnerships-stakeholder-engagement', 90, 'Apply to engagement and partnerships roles', 'networking', NULL, 80),
('partnerships-stakeholder-engagement', 60, 'Earn: Carbon Literacy Project', 'certification', NULL, 90),
('research-knowledge-management', 30, 'Read 3 recent flagship sustainability reports (IPCC, UNEP, WRI)', 'course', NULL, 10),
('research-knowledge-management', 30, 'Learn Zotero and research methods basics', 'course', NULL, 20),
('research-knowledge-management', 30, 'Pick a research question', 'course', NULL, 30),
('research-knowledge-management', 60, 'Write a literature synthesis', 'project', NULL, 40),
('research-knowledge-management', 60, 'Draft a policy brief', 'project', NULL, 50),
('research-knowledge-management', 60, 'Publish on LinkedIn or a blog', 'networking', NULL, 60),
('research-knowledge-management', 90, 'Build a knowledge repository for one topic', 'project', NULL, 70),
('research-knowledge-management', 90, 'Apply to research and knowledge management roles', 'networking', NULL, 80),
('research-knowledge-management', 60, 'Earn: Carbon Literacy Project', 'certification', NULL, 90),
('grant-writing-mobilization', 30, 'Study GCF, GEF and Adaptation Fund guidelines', 'course', NULL, 10),
('grant-writing-mobilization', 30, 'Read 3 successful public proposals', 'course', NULL, 20),
('grant-writing-mobilization', 30, 'Take a free grant writing intro', 'course', NULL, 30),
('grant-writing-mobilization', 60, 'Draft a funder landscape scan', 'project', NULL, 40),
('grant-writing-mobilization', 60, 'Write a mock concept note', 'project', NULL, 50),
('grant-writing-mobilization', 60, 'Reach out to 5 fundraising professionals', 'networking', NULL, 60),
('grant-writing-mobilization', 90, 'Complete a full mock proposal', 'project', NULL, 70),
('grant-writing-mobilization', 90, 'Apply to grant writer and development officer roles', 'networking', NULL, 80);

INSERT INTO public.resources (title, url, path, level, cost, type, pinned) VALUES
('Sustainability Reporting Foundations', 'https://www.coursera.org/learn/sustainability-reporting', 'esg-reporting', 'beginner', 'free', 'course', false),
('Work on Climate Slack', 'https://workonclimate.org/', 'esg-reporting', 'beginner', 'free', 'community', false),
('UN SDG Academy — Sustainable Development Goals', 'https://www.edx.org/learn/sustainable-development/sdg-academy-the-sustainable-development-goals-a-global-transdisciplinary-vision-for-the-future', 'esg-reporting', 'beginner', 'free', 'course', false),
('Climate Change: From Learning to Action', 'https://unccelearn.org/course/view.php?id=43', 'esg-reporting', 'beginner', 'free', 'course', false),
('Climatebase Fellowship Network', 'https://climatebase.org/fellowship', 'esg-reporting', 'beginner', 'free', 'community', false),
('Sustainability Professionals (LinkedIn)', 'https://www.linkedin.com/groups/47373/', 'esg-reporting', 'beginner', 'free', 'community', false),
('Work on Climate Slack', 'https://workonclimate.org/', 'climate-policy', 'beginner', 'free', 'community', false),
('ClimateBase Jobs', 'https://climatebase.org/', 'climate-policy', 'beginner', 'free', 'community', false),
('UN CC:Learn — Introduction to Climate Change', 'https://unccelearn.org/course/view.php?id=10', 'climate-policy', 'beginner', 'free', 'course', false),
('UN SDG Academy — Sustainable Development Goals', 'https://www.edx.org/learn/sustainable-development/sdg-academy-the-sustainable-development-goals-a-global-transdisciplinary-vision-for-the-future', 'climate-policy', 'beginner', 'free', 'course', false),
('UNEP — Introduction to Environmental Law & Governance', 'https://unccelearn.org/course/view.php?id=49', 'climate-policy', 'beginner', 'free', 'course', false),
('UNITAR — Climate Change Diplomacy', 'https://unccelearn.org/course/view.php?id=20', 'climate-policy', 'beginner', 'free', 'course', false),
('UN CC:Learn — Introduction to Climate Change', 'https://unccelearn.org/course/view.php?id=10', 'climate-communications', 'beginner', 'free', 'course', false),
('UNITAR — Climate Change Diplomacy', 'https://unccelearn.org/course/view.php?id=20', 'climate-communications', 'beginner', 'free', 'course', false),
('Climate Change: The Science and Global Impact', 'https://www.edx.org/learn/climate-change/sdg-academy-climate-change-the-science-and-global-impact', 'climate-communications', 'beginner', 'free', 'course', false),
('Women in Climate', 'https://www.womeninclimate.co/', 'climate-communications', 'beginner', 'free', 'community', false),
('Introduction to Sports for Climate Action', 'https://www.unsdglearn.org/courses/introduction-to-sports-for-climate-action/', 'climate-communications', 'beginner', 'free', 'course', false),
('Art and the Stewardship of the Ocean', 'https://www.unsdglearn.org/courses/art-and-the-stewardship-of-the-ocean/', 'climate-communications', 'beginner', 'free', 'course', false),
('Net Zero 101: What, Why and How', 'https://unccelearn.org/course/view.php?id=185&lang=en&page=overview', 'carbon-markets', 'beginner', 'free', 'course', false),
('Introduction to Sustainable Finance', 'https://unccelearn.org/course/view.php?id=139&lang=en&page=overview', 'carbon-markets', 'beginner', 'free', 'course', false),
('Green Fiscal Policy', 'https://unccelearn.org/course/view.php?id=112&lang=en&page=overview', 'carbon-markets', 'beginner', 'free', 'course', false),
('ESG Investing Certificate', 'https://www.cfainstitute.org/programs/cfa-institute-certificate-in-esg-investing', 'carbon-markets', 'beginner', 'paid', 'course', false),
('MCJ Collective Community', 'https://www.mcjcollective.com/membership', 'carbon-markets', 'beginner', 'paid', 'community', false),
('Work on Climate Slack', 'https://workonclimate.org/', 'renewable-energy', 'beginner', 'free', 'community', false),
('ClimateBase Jobs', 'https://climatebase.org/', 'renewable-energy', 'beginner', 'free', 'community', false),
('Climate Solutions', 'https://www.edx.org/learn/sustainability/sdg-academy-climate-solutions', 'renewable-energy', 'beginner', 'free', 'course', false),
('Energy Within Environmental Constraints', 'https://www.edx.org/learn/energy/harvard-university-energy-within-environmental-constraints', 'renewable-energy', 'beginner', 'free', 'course', false),
('Climatebase Fellowship Network', 'https://climatebase.org/fellowship', 'renewable-energy', 'beginner', 'free', 'community', false),
('Gender Equality and Human Rights in Climate Action and Renewable Energy', 'https://unccelearn.org/course/view.php?id=142&lang=en&page=overview', 'renewable-energy', 'beginner', 'free', 'course', false),
('ClimateBase Jobs', 'https://climatebase.org/', 'sustainability-data', 'beginner', 'free', 'community', false),
('Introduction to Official Statistics', 'https://statistics.unsdglearn.org/courses/introduction-to-official-statistics/', 'sustainability-data', 'beginner', 'free', 'course', false),
('Geospatial Information Technology in Fragile Contexts', 'https://www.unsdglearn.org/courses/geospatial-information-technology-in-fragile-contexts/', 'sustainability-data', 'beginner', 'free', 'course', false),
('Environmental SDG Indicators', 'https://www.unsdglearn.org/courses/environmental-sdg-indicators/', 'sustainability-data', 'beginner', 'free', 'course', false),
('Understanding Data and Statistics Better — for More Effective SDG Decision Making', 'https://www.unsdglearn.org/courses/understanding-data-and-statistics-better-for-more-effective-sdg-decision-making/', 'sustainability-data', 'beginner', 'free', 'course', false),
('Power BI for Sustainability Dashboards', 'https://www.udemy.com/topic/power-bi/', 'sustainability-data', 'beginner', 'paid', 'course', false),
('UN SDG Academy — Sustainable Development Goals', 'https://www.edx.org/learn/sustainable-development/sdg-academy-the-sustainable-development-goals-a-global-transdisciplinary-vision-for-the-future', 'community-sustainability', 'beginner', 'free', 'course', false),
('Sustainable Cities', 'https://www.edx.org/learn/sustainability/sdg-academy-sustainable-cities', 'community-sustainability', 'beginner', 'free', 'course', false),
('FAO elearning Academy', 'https://elearning.fao.org/', 'community-sustainability', 'beginner', 'free', 'course', false),
('Human Rights, Human Wrongs', 'https://sdgacademy.org/course/human-rights-human-wrongs/', 'community-sustainability', 'beginner', 'free', 'course', false),
('Gender Equality and Human Rights in Climate Action and Renewable Energy', 'https://unccelearn.org/course/view.php?id=142&lang=en&page=overview', 'community-sustainability', 'beginner', 'free', 'course', false),
('Advancing Sustainable Development in Practice', 'https://unccelearn.org/course/view.php?id=181&lang=en&page=overview', 'community-sustainability', 'beginner', 'free', 'course', false),
('Ellen MacArthur Foundation Learning Hub', 'https://ellenmacarthurfoundation.org/learning-hub', 'sustainable-supply-chain', 'beginner', 'free', 'course', false),
('Circular Economy: An Introduction', 'https://www.edx.org/learn/sustainability/delft-university-of-technology-circular-economy-an-introduction', 'sustainable-supply-chain', 'beginner', 'free', 'course', false),
('Plastic Waste and the Basel Convention', 'https://unccelearn.org/course/view.php?id=131&lang=en&page=overview', 'sustainable-supply-chain', 'beginner', 'free', 'course', false),
('OECD e-Learning Academy on Responsible Business Conduct', 'https://www.oecd.org/en/topics/sub-issues/due-diligence-guidance-for-responsible-business-conduct/oecd-e-learning-academy-on-responsible-business-conduct.html', 'sustainable-supply-chain', 'beginner', 'free', 'course', false),
('Practical Methods to Implement and Uphold the FPOS for Producers', 'https://statistics.unsdglearn.org/courses/practical-methods-to-implement-and-uphold-the-fpos-for-producers/', 'sustainable-supply-chain', 'beginner', 'free', 'course', false),
('Ellen MacArthur Foundation Learning Hub', 'https://ellenmacarthurfoundation.org/learning-hub', 'circular-economy', 'beginner', 'free', 'course', false),
('Climate Solutions', 'https://www.edx.org/learn/sustainability/sdg-academy-climate-solutions', 'circular-economy', 'beginner', 'free', 'course', false),
('Circular Economy: An Introduction', 'https://www.edx.org/learn/sustainability/delft-university-of-technology-circular-economy-an-introduction', 'circular-economy', 'beginner', 'free', 'course', false),
('Sustainable Fashion', 'https://www.coursera.org/learn/sustainable-fashion', 'circular-economy', 'beginner', 'free', 'course', false),
('Plastic Waste and the Basel Convention', 'https://unccelearn.org/course/view.php?id=131&lang=en&page=overview', 'circular-economy', 'beginner', 'free', 'course', false),
('UNEP — Introduction to Environmental Law & Governance', 'https://unccelearn.org/course/view.php?id=49', 'environmental-consulting', 'beginner', 'free', 'course', false),
('Sustainability Professionals (LinkedIn)', 'https://www.linkedin.com/groups/47373/', 'environmental-consulting', 'beginner', 'free', 'community', false),
('Plastic Waste and the Basel Convention', 'https://unccelearn.org/course/view.php?id=131&lang=en&page=overview', 'environmental-consulting', 'beginner', 'free', 'course', false),
('OECD e-Learning Academy on Responsible Business Conduct', 'https://www.oecd.org/en/topics/sub-issues/due-diligence-guidance-for-responsible-business-conduct/oecd-e-learning-academy-on-responsible-business-conduct.html', 'environmental-consulting', 'beginner', 'free', 'course', false),
('Introduction to Environmental Governance', 'https://elearning.informea.org/course/info.php?id=33', 'environmental-consulting', 'beginner', 'free', 'course', false),
('Business Sustainability Management', 'https://www.cisl.cam.ac.uk/education/online-courses/business-sustainability-management', 'environmental-consulting', 'beginner', 'paid', 'course', false),
('Sustainable Cities', 'https://www.edx.org/learn/sustainability/sdg-academy-sustainable-cities', 'green-building', 'beginner', 'free', 'course', false),
('Infrastructure Asset Management for Sustainable Development', 'https://www.unsdglearn.org/courses/infrastructure-asset-management-for-sustainable-development/', 'green-building', 'beginner', 'free', 'course', false),
('Renewable Energy and Green Building Entrepreneurship', 'https://www.coursera.org/learn/green-building-entrepreneur', 'green-building', 'beginner', 'free', 'course', false),
('Conservation of Biodiversity (NPTEL)', 'https://onlinecourses.nptel.ac.in/noc23_bt23/preview', 'biodiversity-conservation', 'beginner', 'free', 'course', false),
('Wildlife Conservation', 'https://www.coursera.org/learn/wildlife-conservation', 'biodiversity-conservation', 'beginner', 'free', 'course', false),
('FAO elearning Academy', 'https://elearning.fao.org/', 'biodiversity-conservation', 'beginner', 'free', 'course', false),
('Introduction to Environmental Governance', 'https://elearning.informea.org/course/info.php?id=33', 'biodiversity-conservation', 'beginner', 'free', 'course', false),
('Geospatial Information Technology in Fragile Contexts', 'https://www.unsdglearn.org/courses/geospatial-information-technology-in-fragile-contexts/', 'biodiversity-conservation', 'beginner', 'free', 'course', false),
('Strengthening Climate Adaptation and Resilience', 'https://www.unsdglearn.org/courses/strengthening-climate-adaptation-and-resilience/', 'biodiversity-conservation', 'beginner', 'free', 'course', false),
('Ellen MacArthur Foundation Learning Hub', 'https://ellenmacarthurfoundation.org/learning-hub', 'sustainable-fashion', 'beginner', 'free', 'course', false),
('Circular Economy: An Introduction', 'https://www.edx.org/learn/sustainability/delft-university-of-technology-circular-economy-an-introduction', 'sustainable-fashion', 'beginner', 'free', 'course', false),
('Sustainable Fashion', 'https://www.coursera.org/learn/sustainable-fashion', 'sustainable-fashion', 'beginner', 'free', 'course', false),
('Art and the Stewardship of the Ocean', 'https://www.unsdglearn.org/courses/art-and-the-stewardship-of-the-ocean/', 'water-ocean', 'beginner', 'free', 'course', false),
('Marine & Ocean Conservation Specialization', 'https://www.coursera.org/learn/oceanography', 'water-ocean', 'beginner', 'free', 'course', false),
('Conservation Careers Community', 'https://www.conservation-careers.com/', 'water-ocean', 'beginner', 'free', 'community', false),
('UN CC:Learn — Introduction to Climate Change', 'https://unccelearn.org/course/view.php?id=10', 'climate-education', 'beginner', 'free', 'course', false),
('Climate Change: The Science and Global Impact', 'https://www.edx.org/learn/climate-change/sdg-academy-climate-change-the-science-and-global-impact', 'climate-education', 'beginner', 'free', 'course', false),
('Climate Change: From Learning to Action', 'https://unccelearn.org/course/view.php?id=43', 'climate-education', 'beginner', 'free', 'course', false),
('Inclusive Learning Design', 'https://www.unsdglearn.org/courses/inclusive-learning-design/', 'climate-education', 'beginner', 'free', 'course', false),
('Introduction to Sports for Climate Action', 'https://www.unsdglearn.org/courses/introduction-to-sports-for-climate-action/', 'climate-education', 'beginner', 'free', 'course', false),
('Art and the Stewardship of the Ocean', 'https://www.unsdglearn.org/courses/art-and-the-stewardship-of-the-ocean/', 'climate-education', 'beginner', 'free', 'course', false),
('Advancing Sustainable Development in Practice', 'https://unccelearn.org/course/view.php?id=181&lang=en&page=overview', 'education-capacity-building', 'beginner', 'free', 'course', false),
('Inclusive Learning Design', 'https://www.unsdglearn.org/courses/inclusive-learning-design/', 'education-capacity-building', 'beginner', 'free', 'course', false),
('Mainstreaming the 2030 Agenda for Sustainable Development', 'https://www.unsdglearn.org/courses/mainstreaming-the-2030-agenda-for-sustainable-development/', 'education-capacity-building', 'beginner', 'free', 'course', false),
('Design for Learning', 'https://www.coursera.org/learn/instructional-design-foundations', 'education-capacity-building', 'beginner', 'free', 'course', false),
('Gender Equality and Human Rights in Climate Action and Renewable Energy', 'https://unccelearn.org/course/view.php?id=142&lang=en&page=overview', 'programs-project-management', 'beginner', 'free', 'course', false),
('Advancing Sustainable Development in Practice', 'https://unccelearn.org/course/view.php?id=181&lang=en&page=overview', 'programs-project-management', 'beginner', 'free', 'course', false),
('Anticipatory Governance: Systems Thinking & Strategic Foresight for SDG-Aligned Integrated Planning', 'https://www.unsdglearn.org/courses/anticipatory-governance-systems-thinking-strategic-foresight-for-sdg-aligned-integrated-planning/', 'programs-project-management', 'beginner', 'free', 'course', false),
('Strengthening Stakeholder Engagement for the Implementation and Review of the 2030 Agenda', 'https://www.unsdglearn.org/courses/strengthening-stakeholder-engagement-for-the-implementation-and-review-of-the-2030-agenda/', 'programs-project-management', 'beginner', 'free', 'course', false),
('Mainstreaming the 2030 Agenda for Sustainable Development', 'https://www.unsdglearn.org/courses/mainstreaming-the-2030-agenda-for-sustainable-development/', 'programs-project-management', 'beginner', 'free', 'course', false),
('Infrastructure Asset Management for Sustainable Development', 'https://www.unsdglearn.org/courses/infrastructure-asset-management-for-sustainable-development/', 'programs-project-management', 'beginner', 'free', 'course', false),
('Developing Skills for Women Leadership in Climate Action', 'https://www.unsdglearn.org/courses/developing-skills-for-women-leadership-in-climate-action/', 'partnerships-stakeholder-engagement', 'beginner', 'free', 'course', false),
('Strengthening Stakeholder Engagement for the Implementation and Review of the 2030 Agenda', 'https://www.unsdglearn.org/courses/strengthening-stakeholder-engagement-for-the-implementation-and-review-of-the-2030-agenda/', 'partnerships-stakeholder-engagement', 'beginner', 'free', 'course', false),
('Mastering International Climate Negotiations: All You Need to Know', 'https://www.unsdglearn.org/courses/mastering-international-climate-negotiations-all-you-need-to-know/', 'partnerships-stakeholder-engagement', 'beginner', 'free', 'course', false),
('KM4Dev Community', 'https://www.km4dev.org/', 'research-knowledge-management', 'beginner', 'free', 'community', false),
('Advancing Sustainable Development in Practice', 'https://unccelearn.org/course/view.php?id=181&lang=en&page=overview', 'research-knowledge-management', 'beginner', 'free', 'course', false),
('Anticipatory Governance: Systems Thinking & Strategic Foresight for SDG-Aligned Integrated Planning', 'https://www.unsdglearn.org/courses/anticipatory-governance-systems-thinking-strategic-foresight-for-sdg-aligned-integrated-planning/', 'research-knowledge-management', 'beginner', 'free', 'course', false),
('Practical Methods to Implement and Uphold the FPOS for Producers', 'https://statistics.unsdglearn.org/courses/practical-methods-to-implement-and-uphold-the-fpos-for-producers/', 'research-knowledge-management', 'beginner', 'free', 'course', false),
('Introduction to Official Statistics', 'https://statistics.unsdglearn.org/courses/introduction-to-official-statistics/', 'research-knowledge-management', 'beginner', 'free', 'course', false),
('Geospatial Information Technology in Fragile Contexts', 'https://www.unsdglearn.org/courses/geospatial-information-technology-in-fragile-contexts/', 'research-knowledge-management', 'beginner', 'free', 'course', false),
('Introduction to Sustainable Finance', 'https://unccelearn.org/course/view.php?id=139&lang=en&page=overview', 'grant-writing-mobilization', 'beginner', 'free', 'course', false),
('SDG-aligned Budgeting', 'https://www.unsdglearn.org/courses/sdg-aligned-budgeting/', 'grant-writing-mobilization', 'beginner', 'free', 'course', false),
('Candid Learning — Grant Writing Courses', 'https://learning.candid.org/', 'grant-writing-mobilization', 'beginner', 'free', 'course', false),
('AFP — Association of Fundraising Professionals', 'https://afpglobal.org/', 'grant-writing-mobilization', 'beginner', 'free', 'community', false),
('Your Career in Sustainability 2026', 'https://nestuge.com/kl8oyapok', NULL, 'beginner', 'paid', 'ebook', true),
('Africa Carbon Market Career Roadmap', 'https://nestuge.com/lki3emsce', 'carbon-markets', 'beginner', 'paid', 'roadmap', true);

INSERT INTO public.starter_projects (path, title, summary, est_hours) VALUES
('esg-reporting', 'Build a sample sustainability report', 'Pick a public company and reproduce a 20-page sustainability report using GRI Standards.', NULL),
('climate-policy', 'Write a policy brief', 'Pick a current climate bill and write a 2-page brief on its strengths and gaps.', NULL),
('climate-communications', 'Build a climate campaign', 'Design a 6-week campaign for a real local issue, including assets and KPIs.', NULL),
('carbon-markets', 'Carbon credit deep-dive', 'Analyze a specific carbon project (REDD+ or DAC) and write an investor memo.', NULL),
('renewable-energy', 'Solar site pre-feasibility', 'Pick a real location and produce a basic solar pre-feasibility study.', NULL),
('sustainability-data', 'ESG data pipeline', 'Build a small pipeline ingesting emissions data and producing a dashboard.', NULL),
('community-sustainability', 'Regenerative farm case', 'Profile a regenerative farm and quantify its outcomes.', NULL),
('sustainable-supply-chain', 'Supplier engagement plan', 'Design a tiered engagement plan for a 200-supplier portfolio.', NULL),
('circular-economy', 'Circular redesign', 'Redesign one everyday product using circular principles and document tradeoffs.', NULL),
('environmental-consulting', 'Sustainability strategy deck', 'Build a 15-slide sustainability strategy for a mock client.', NULL),
('green-building', 'LEED Green Associate study plan', 'Create and execute a 6-week LEED GA study plan.', NULL),
('biodiversity-conservation', 'Habitat baseline report', 'Produce a baseline biodiversity report for a small site using public data.', NULL),
('education-capacity-building', 'Design a 4-week climate course', 'Build a full outline, slides, and activities for a beginner climate course.', NULL),
('programs-project-management', 'Build a project workplan', 'Design a full workplan, budget and logframe for a mock climate project.', NULL),
('partnerships-stakeholder-engagement', 'Stakeholder map', 'Map stakeholders around a real sustainability issue with influence/interest analysis.', NULL),
('research-knowledge-management', 'Policy brief', 'Write a 4-page evidence-based brief on a climate or sustainability topic.', NULL),
('grant-writing-mobilization', 'Mock GCF concept note', 'Draft a Green Climate Fund concept note for a climate project.', NULL);
