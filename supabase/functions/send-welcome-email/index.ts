// Called by the app right after sign-up questions are saved: sends the signed-in person their welcome email,
// only to their own address and only once. Takes no input from the browser.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { sendNudge, type DueNudge } from '../_shared/nudges.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

  try {
    const token = /^Bearer (.+)$/.exec(req.headers.get('authorization') ?? '')?.[1]
    if (!token) return json({ error: 'Not signed in' }, 401)
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
    const { data: auth, error: authError } = await admin.auth.getUser(token)
    if (authError || !auth?.user) return json({ error: 'Not signed in' }, 401)

    const { data, error } = await admin.rpc('get_due_email_nudges', { _user_id: auth.user.id })
    if (error) throw new Error(`Could not check the welcome email: ${error.message}`)
    const due = ((data ?? []) as DueNudge[]).find((n) => n.kind === 'welcome')
    if (!due) return json({ sent: false, reason: 'not_due' })

    const result = await sendNudge(admin, due)
    return json(result, result.sent || result.reason === 'already_sent' ? 200 : 502)
  } catch (e) {
    console.error(e)
    return json({ error: e instanceof Error ? e.message : 'Unknown error' }, 500)
  }
})
