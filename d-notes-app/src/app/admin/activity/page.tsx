import { createClient } from '@/lib/supabase/server'
import ActivityClient from './ActivityClient'

export const dynamic = 'force-dynamic'

export default async function ActivityPage() {
  const supabase = await createClient()

  const { data: uploads } = await supabase
    .from('notes')
    .select('id, title, file_type, uploaded_at, subjects(name), profiles(email)')
    .order('uploaded_at', { ascending: false })
    .limit(50)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <ActivityClient uploads={(uploads ?? []) as any} />
}
