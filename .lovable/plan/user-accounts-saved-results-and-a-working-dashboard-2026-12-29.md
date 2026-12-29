# User accounts, saved results and a working dashboard

The assessment questions and the matching logic stay exactly as they are. The assessment stays free and open without an account.

## What people will experience

1. **Take the assessment as today.** No account needed.
2. **New card on the results page:** "Save your results and get your personal roadmap" with a **Create account** button. The existing PDF, rating and toolkit buttons stay.
3. **Sign up or sign in** at a new `/auth` page with email + password or Google. A "Forgot password" link leads to a `/reset-password` page.
4. **Results follow them.** The results they just saw are attached to the new account automatically, including when they confirm their email later or sign up with Google.
5. **Onboarding (once, right after sign-up):** full name, country, education level and career stage (required), gender (optional, with "Prefer not to say"), and the checkbox "I agree that my anonymised answers can be used in Pathfinder research reports." (unticked by default).
6. **Then `/dashboard`.** Every sign-in lands there (via onboarding if it is not finished).

## The new dashboard (signed in)

- **Your matches:** top paths from the latest saved assessment with a 0-100 fit score and the reasons, plus earlier assessments by date.
- **Skills tracker:** per path, each skill marked Have / Building / Missing, changeable with one click.
- **30 / 60 / 90 day roadmap:** tasks (course, certification, project, networking) with links and a tick box; progress shown per phase. First tasks are filled in from the existing roadmap content of the top matched path, and people can add their own.
- **Outcomes log:** record a course completed, certification, interview, internship, job or freelance gig with a note and date.
- **Saved items:** the current bookmarks section stays as it is.
- **Account:** edit profile, change research consent, sign out.

Signed-out visitors to `/dashboard` keep today's view (latest match on this device and bookmarks) with the "Save your results" card on top.

The header shows **Sign in** when signed out and the account menu when signed in.

## Admin (site owner)

- An admin role, kept in its own roles table (never on the profile).
- A private `/admin` page, visible only to the admin, showing totals only: accounts, completed onboarding, research consents, assessments by country / career stage / gender / top path, task completion rate, outcomes by type. No individual rows.
- After this is built, you create your own account, tell me which email it is, and I mark that account as admin. Nobody can make themselves admin from the app.

## Build order

1. Turn on email + password and Google sign-in.
2. Database changes (below).
3. Sign-in, sign-up, password reset and Google button; session handling for the whole app.
4. "Save your results" card and attaching results to the account.
5. Onboarding page and the route guard that sends unfinished accounts there.
6. Dashboard sections: matches, skills tracker, roadmap, outcomes, account.
7. Admin totals page.
8. Tests for the rules: results attach only to the person who took them, 0-100 score conversion, onboarding required fields.
9. Check the whole flow in the running app (assessment, sign-up, onboarding, dashboard, sign-out, sign-in).

## Technical details

**One point that differs from the request:** an `assessments` table already exists (3,900+ rows) with different column names and an unused `user_id` column. Renaming or replacing it would break the live site, so it is extended rather than recreated:

- `assessments` (existing, kept): add `taken_at`, `answers` (json), `top_matches` (json: path name, fit score 0-100, reasons), `skills_have`, `skills_missing`, `personality_traits` (arrays). Old columns and old rows stay. The fit score is the existing match score scaled to 0-100 for storage and display; ranking is unchanged.
- `create_assessment` gains optional parameters for the new fields (old calls from the published site keep working) and records `user_id` when the person is already signed in.
- New `claim_assessment(assessment_id, session_id)` function: attaches an anonymous assessment to the signed-in user only when the browser's session ID matches the one that created it and it has no owner yet. The pending assessment ID is kept in the browser so it survives email confirmation and the Google redirect.

**New tables** (all with row level security, `TO authenticated`, own rows only for read, insert, update, delete; indexed on `user_id`):

- `profiles`: `user_id` (primary key, references auth users), `full_name`, `country`, `gender` (nullable), `education_level`, `career_stage` (student, early_career, career_switcher, mid_career, senior), `consent_research` (default false), `created_at`. A trigger creates the row at sign-up (name pre-filled from Google when available); onboarding counts as finished when the required fields are filled.
- `skill_progress`: `user_id`, `path`, `skill`, `status` (have, building, missing), `updated_at`; unique per user + path + skill.
- `roadmap_tasks`: `id`, `user_id`, `path`, `phase` (30, 60, 90), `title`, `type` (course, certification, project, networking), `url`, `done`, `done_at`.
- `outcomes`: `id`, `user_id`, `type` (course_completed, certification, interview, internship, job, freelance_gig), `note`, `date`.
- `user_roles` + `app_role` enum + `has_role()` helper for the admin role.

**Assessments access:** signed-in users can read only rows where `user_id` is theirs; anonymous visitors still have no direct read (share links and the existing functions keep working). Inserts still go through the rate-limited function.

**Admin totals:** one `get_admin_stats()` function that checks the admin role on the server and returns counts only.

**Sign-in:** Google through the managed Lovable Cloud sign-in; email confirmation stays on (confirmation emails use the already configured sender). Redirect back to the site root, then on to `/dashboard`.

**Unchanged:** `careerMatcher.ts`, the assessment questions, share links, email-gated PDF, ratings, Reach page, the monthly 5-year retention job.

**Project notes to update:** the saved rule "identity is only a browser ID" becomes "browser ID for anonymous visitors, accounts for saved results", and own-row policies are allowed on the new account tables.

## Needs your attention

- **Privacy Policy:** it currently lists accounts only for the Sprint. Pathfinder accounts, profile data, progress tracking and the research consent should be added. I can draft the wording for your approval as a follow-up.
- **Retention:** the 5-year deletion currently covers assessments and email captures only. Tell me how long account data should be kept.

## Optional ideas

- Move bookmarks from the device into the account so they follow people across devices.
- "Delete my account and data" button on the dashboard.
- Sign in with Lovable as a third option.
