// Removes one account completely: first everything saved for it, then the sign-in record
// (which also removes its profile, roles and email preferences).
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2'

export async function removeAccount(admin: SupabaseClient, userId: string): Promise<void> {
  const { error } = await admin.rpc('delete_account_data', { _user_id: userId })
  if (error) throw new Error(`Could not delete the account's data: ${error.message}`)

  const { error: authError } = await admin.auth.admin.deleteUser(userId)
  if (authError) throw new Error(`Could not delete the sign-in record: ${authError.message}`)
}
