// Runs once a month on a schedule: deletes accounts nobody has signed in to or visited for 5 years.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { authenticateCronRequest } from '../_shared/cron-auth.ts'
import { removeAccount } from '../_shared/account.ts'

Deno.serve(async (req) => {
  const denied = authenticateCronRequest(req)
  if (denied) return denied

  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
    const { data, error } = await admin.rpc('get_inactive_account_ids')
    if (error) throw new Error(`Could not read inactive accounts: ${error.message}`)

    let deleted = 0
    const failures: string[] = []
    for (const row of (data ?? []) as { user_id: string }[]) {
      try {
        await removeAccount(admin, row.user_id)
        deleted += 1
      } catch (e) {
        failures.push(e instanceof Error ? e.message : String(e))
      }
    }
    if (failures.length) console.error('Some inactive accounts were not deleted:', failures.slice(0, 10))
    return json({ inactive: (data ?? []).length, deleted, failures: failures.slice(0, 10) }, failures.length ? 502 : 200)
  } catch (e) {
    console.error(e)
    return json({ error: e instanceof Error ? e.message : 'Unknown error' }, 500)
  }
})
