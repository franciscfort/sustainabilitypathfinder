// Runs once a day on a schedule: sends each opted-in person the one email they are due, if any.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { authenticateCronRequest } from '../_shared/cron-auth.ts'
import { sendNudge, type DueNudge } from '../_shared/nudges.ts'

Deno.serve(async (req) => {
  const denied = authenticateCronRequest(req)
  if (denied) return denied

  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
    const { data, error } = await admin.rpc('get_due_email_nudges')
    if (error) throw new Error(`Could not read who is due an email: ${error.message}`)

    const counts: Record<string, number> = {}
    const failures: string[] = []
    for (const nudge of (data ?? []) as DueNudge[]) {
      try {
        const result = await sendNudge(admin, nudge)
        const key = result.sent ? nudge.kind : 'skipped'
        counts[key] = (counts[key] ?? 0) + 1
        if (!result.sent && result.reason && result.reason !== 'already_sent') failures.push(`${nudge.kind}: ${result.reason}`)
      } catch (e) {
        failures.push(`${nudge.kind}: ${e instanceof Error ? e.message : String(e)}`)
      }
    }
    if (failures.length) console.error('Some emails were not sent:', failures.slice(0, 10))
    return json({ due: (data ?? []).length, counts, failures: failures.slice(0, 10) }, failures.length ? 502 : 200)
  } catch (e) {
    console.error(e)
    return json({ error: e instanceof Error ? e.message : 'Unknown error' }, 500)
  }
})
