// Called from Settings: deletes the signed-in person's own account and everything saved for it.
// The account is taken from their sign-in token, never from the request body.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@3'
import { removeAccount } from '../_shared/account.ts'

const Body = z.object({ confirm: z.literal(true) })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

  try {
    if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
    const token = /^Bearer (.+)$/.exec(req.headers.get('authorization') ?? '')?.[1]
    if (!token) return json({ error: 'Not signed in' }, 401)

    const parsed = Body.safeParse(await req.json().catch(() => null))
    if (!parsed.success) return json({ error: 'Please confirm the deletion', fields: parsed.error.flatten().fieldErrors }, 400)

    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
    const { data: auth, error: authError } = await admin.auth.getUser(token)
    if (authError || !auth?.user) return json({ error: 'Not signed in' }, 401)

    await removeAccount(admin, auth.user.id)
    return json({ deleted: true })
  } catch (e) {
    console.error(e)
    return json({ error: e instanceof Error ? e.message : 'Unknown error' }, 500)
  }
})
