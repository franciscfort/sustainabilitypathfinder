// Email nudges sent through Resend: the 5-email series after sign-up and the "we miss you" note.
// Who is due which email is decided in the database (get_due_email_nudges); this file writes and sends it.
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2'

const GATEWAY_URL = 'https://connector-gateway.lovable.dev/resend'
const SITE_URL = 'https://sustainabilitypathfinder.com'
const SPRINT_URL = 'https://scpportfolioprojects.com/'
// Must be an address on a domain verified in the connected Resend account.
const FROM = 'Sustainability Career Pathfinder <hello@mail.sustainabilitypathfinder.com>'

export type NudgeKind = 'welcome' | 'first_skill' | 'starter_project' | 'progress_check' | 'sprint_invite' | 'reengage'

export interface DueNudge {
  user_id: string
  email: string
  full_name: string | null
  kind: NudgeKind
  unsubscribe_token: string
  focus_path: string | null
}

// Same wording as the assessment's skill list (src/data/careerPaths.ts); other skills are stored by name.
const SKILL_LABELS: Record<string, string> = {
  research: 'Research & Report Writing',
  'data-analysis': 'Data Analysis',
  'project-management': 'Project Management',
  communications: 'Communications & Storytelling',
  'social-media': 'Social Media & Community Building',
  finance: 'Finance / Economics',
  design: 'Design / No-Code Tools',
  technical: 'Software / Technical Skills',
  'supply-chain': 'Supply Chain & Logistics',
  facilitation: 'Facilitation & Workshop Design',
  'public-speaking': 'Public Speaking & Presentation',
  'grant-writing': 'Grant Writing',
  'proposal-development': 'Proposal Development',
  'stakeholder-engagement': 'Stakeholder Engagement',
  'community-mobilization': 'Community Mobilization',
  'partnership-development': 'Partnership Development',
  'monitoring-evaluation': 'Monitoring & Evaluation',
  'curriculum-development': 'Curriculum Development',
  fundraising: 'Fundraising',
  'program-management': 'Program Management',
}

const esc = (s: unknown) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
const safeUrl = (u: unknown) => (typeof u === 'string' && /^https?:\/\/\S+$/i.test(u) ? u : null)

interface Content { subject: string; heading: string; paragraphs: string[]; cta: { label: string; url: string } }

function render(c: Content, firstName: string, unsubscribeUrl: string): string {
  const text = 'font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#606A64;margin:0 0 16px;'
  return `<!doctype html><html lang="en"><body style="margin:0;padding:0;background:#ffffff;">
<div style="max-width:560px;margin:0 auto;padding:28px 24px;">
  <p style="font-family:Helvetica,Arial,sans-serif;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:#5C7064;margin:0 0 20px;">Sustainability Career Pathfinder</p>
  <h1 style="font-family:Helvetica,Arial,sans-serif;font-size:22px;line-height:1.3;color:#1E4A3D;margin:0 0 16px;">${esc(c.heading)}</h1>
  <p style="${text}">Hi ${esc(firstName || 'there')},</p>
  ${c.paragraphs.map((p) => `<p style="${text}">${p}</p>`).join('\n  ')}
  <p style="margin:24px 0;"><a href="${esc(c.cta.url)}" style="display:inline-block;background:#1E4A3D;color:#ffffff;font-family:Helvetica,Arial,sans-serif;font-size:14px;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:999px;">${esc(c.cta.label)}</a></p>
  <p style="${text}">Rooting for you,<br>The Sustainability Career Pathfinder team</p>
  <hr style="border:none;border-top:1px solid #E8E7E2;margin:28px 0 16px;">
  <p style="font-family:Helvetica,Arial,sans-serif;font-size:12px;line-height:1.6;color:#5C7064;margin:0;">
    You're getting this because you have an account at <a href="${SITE_URL}" style="color:#5C7064;">sustainabilitypathfinder.com</a>.
    <a href="${esc(unsubscribeUrl)}" style="color:#5C7064;">Unsubscribe</a> or change this any time under Settings on your dashboard.<br>
    GreenBridge Africa Innovations Ltd, No 11 Edeki Street, Abuja, Nigeria.
  </p>
</div></body></html>`
}

async function buildContent(admin: SupabaseClient, n: DueNudge): Promise<Content> {
  const dashboard = `${SITE_URL}/dashboard`
  const { data: latest } = await admin
    .from('assessments')
    .select('top_matches')
    .eq('user_id', n.user_id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  const matches = (Array.isArray(latest?.top_matches) ? latest!.top_matches : []) as { pathId?: string; path?: string }[]
  const focus = matches.find((m) => m.pathId && m.pathId === n.focus_path) ?? matches[0] ?? null
  const pathId = focus?.pathId ?? null
  const pathName = focus?.path ? esc(focus.path) : null
  const noResults: Content = {
    subject: 'Your sustainability career path is waiting',
    heading: 'Find your path in about 5 minutes',
    paragraphs: ['You have an account, but no saved results yet. Take the free assessment and we will match you to the sustainability careers that fit you, then build your personal roadmap.'],
    cta: { label: 'Take the assessment', url: `${SITE_URL}/assessment` },
  }

  switch (n.kind) {
    case 'welcome':
      if (!pathName) return { ...noResults, subject: 'Welcome to the Sustainability Career Pathfinder', heading: 'Welcome aboard' }
      return {
        subject: 'Welcome! Your career report is ready',
        heading: 'Welcome aboard',
        paragraphs: [
          `Your results are saved. Your top match is <strong style="color:#1E4A3D;">${pathName}</strong>.`,
          'Your dashboard has your personal 30/60/90-day roadmap, a skill gap tracker and a report you can download as a PDF and keep.',
        ],
        cta: { label: 'Open my dashboard and report', url: dashboard },
      }

    case 'first_skill': {
      if (!pathId) return noResults
      const [{ data: skill }, { data: resource }] = await Promise.all([
        admin.from('skill_progress').select('skill').eq('user_id', n.user_id).eq('path', pathId).eq('status', 'missing').order('skill').limit(1).maybeSingle(),
        (/^[a-z0-9-]+$/.test(pathId) ? admin.from('resources').select('title, url').or(`path.eq.${pathId},path.is.null`) : admin.from('resources').select('title, url').is('path', null)).eq('cost', 'free').order('path', { nullsFirst: false }).order('title').limit(1).maybeSingle(),
      ])
      const skillName = skill?.skill ? esc(SKILL_LABELS[skill.skill] ?? skill.skill) : null
      const link = safeUrl(resource?.url)
      const paragraphs = [
        skillName
          ? `For ${pathName}, one skill on your list is still marked as missing: <strong style="color:#1E4A3D;">${skillName}</strong>. It is a good first one to build.`
          : `The fastest way forward in ${pathName} is to pick one skill and start building it this week. Your skill gap tracker shows where you stand.`,
      ]
      if (link && resource?.title) paragraphs.push(`A free place to start: <a href="${esc(link)}" style="color:#1E4A3D;font-weight:bold;">${esc(resource.title)}</a>.`)
      paragraphs.push('When you start, mark the skill as "Building" on your dashboard so you can see your progress.')
      return { subject: skill?.skill ? `Your first skill to build: ${SKILL_LABELS[skill.skill] ?? skill.skill}` : 'Your first skill to build', heading: 'Your first skill to build', paragraphs, cta: { label: 'Open my skill tracker', url: `${dashboard}#skills` } }
    }

    case 'starter_project': {
      if (!pathId) return noResults
      const { data: project } = await admin.from('starter_projects').select('title, summary, est_hours').eq('path', pathId).maybeSingle()
      const paragraphs = project
        ? [
            `Employers want to see real work. Here is a starter portfolio project for ${pathName}:`,
            `<strong style="color:#1E4A3D;">${esc(project.title)}</strong><br>${esc(project.summary)}${project.est_hours ? `<br>About ${esc(project.est_hours)} hours.` : ''}`,
            'You can build it at your own pace or alongside others in the Portfolio Project Sprint.',
          ]
        : [
            `Employers want to see real work. Pick one real problem in ${pathName}, work through it, and write up what you did so people can see how you think.`,
            'You can build it at your own pace or alongside others in the Portfolio Project Sprint.',
          ]
      return { subject: `A starter project for ${focus!.path}`, heading: 'A starter project for your path', paragraphs, cta: { label: 'See how to start', url: SPRINT_URL } }
    }

    case 'progress_check': {
      if (!pathId) return noResults
      const { data: tasks } = await admin.from('roadmap_tasks').select('title, done, phase').eq('user_id', n.user_id).eq('path', pathId).order('phase').order('created_at').limit(200)
      const all = tasks ?? []
      const done = all.filter((t) => t.done).length
      const next = all.find((t) => !t.done)
      const percent = all.length ? Math.round((done / all.length) * 100) : 0
      const paragraphs = all.length
        ? [`Two weeks in: your ${pathName} roadmap is <strong style="color:#1E4A3D;">${percent}% complete</strong> (${done} of ${all.length} tasks).`]
        : [`Two weeks in: your ${pathName} roadmap is ready and waiting on your dashboard.`]
      if (next) paragraphs.push(`One task to tick off next: <strong style="color:#1E4A3D;">${esc(next.title)}</strong>.`)
      else if (all.length) paragraphs.push('You have ticked off every task. That is a real achievement. Log it as a win and think about your next step.')
      paragraphs.push('Small steps count. Even one task this week keeps you moving.')
      return { subject: 'How is your roadmap going?', heading: 'A quick progress check', paragraphs, cta: { label: 'Open my roadmap', url: `${dashboard}#roadmap` } }
    }

    case 'sprint_invite':
      return {
        subject: 'Join the next Portfolio Project Sprint cohort',
        heading: 'Ready to build something real?',
        paragraphs: [
          `The Portfolio Project Sprint is where Pathfinder users turn their roadmap into a finished project${pathName ? ` in ${pathName}` : ''}, with guidance and a group to build alongside.`,
          'You are invited to join the next cohort, or to start self-paced whenever suits you.',
        ],
        cta: { label: 'See the next cohort', url: SPRINT_URL },
      }

    case 'reengage':
      return {
        subject: 'Your roadmap is still here',
        heading: 'Pick up where you left off',
        paragraphs: [
          `It has been a little while since you visited your dashboard. No pressure: your results${pathName ? ` for ${pathName}` : ''}, roadmap and skills are saved exactly as you left them.`,
          'One small task this week is enough to get moving again.',
        ],
        cta: { label: 'Back to my dashboard', url: dashboard },
      }
  }
}

/** Sends one due email. The log row is written first so the same email can never go out twice. */
export async function sendNudge(admin: SupabaseClient, n: DueNudge): Promise<{ sent: boolean; reason?: string }> {
  const lovableKey = Deno.env.get('LOVABLE_API_KEY')
  const resendKey = Deno.env.get('RESEND_API_KEY')
  if (!lovableKey || !resendKey) throw new Error('Email sending is not configured: RESEND_API_KEY or LOVABLE_API_KEY is missing')

  const { data: claim, error: claimError } = await admin.from('email_nudge_log').insert({ user_id: n.user_id, kind: n.kind }).select('id').maybeSingle()
  if (claimError) {
    if (claimError.code === '23505') return { sent: false, reason: 'already_sent' }
    throw new Error(`Could not record the email: ${claimError.message}`)
  }
  const release = async () => { if (claim?.id) await admin.from('email_nudge_log').delete().eq('id', claim.id) }

  try {
    const content = await buildContent(admin, n)
    const unsubscribeUrl = `${SITE_URL}/unsubscribe?token=${n.unsubscribe_token}`
    const firstName = (n.full_name ?? '').trim().split(/\s+/)[0] ?? ''
    const response = await fetch(`${GATEWAY_URL}/emails`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${lovableKey}`, 'X-Connection-Api-Key': resendKey },
      body: JSON.stringify({
        from: FROM,
        to: [n.email],
        subject: content.subject,
        html: render(content, firstName, unsubscribeUrl),
        headers: { 'List-Unsubscribe': `<${unsubscribeUrl}>` },
        tags: [{ name: 'nudge', value: n.kind }],
      }),
    })
    if (!response.ok) {
      const body = await response.text()
      await release()
      console.error(`Resend request failed for ${n.kind} [${response.status}]: ${body}`)
      return { sent: false, reason: `resend_${response.status}: ${body.slice(0, 300)}` }
    }
    return { sent: true }
  } catch (e) {
    await release()
    throw e
  }
}
