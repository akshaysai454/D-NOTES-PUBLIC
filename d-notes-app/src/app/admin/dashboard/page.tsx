import { createClient } from '@/lib/supabase/server'
import AdminDashboardClient from './DashboardClient'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const [subjectsResult, notesResult, recentResult] = await Promise.all([
    supabase.from('subjects').select('id', { count: 'exact', head: true }),
    supabase.from('notes').select('id', { count: 'exact', head: true }),
    supabase
      .from('notes')
      .select('id, title, uploaded_at, subjects(name), profiles(email)')
      .order('uploaded_at', { ascending: false })
      .limit(5),
  ])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (
    <AdminDashboardClient
      totalSubjects={subjectsResult.count ?? 0}
      totalNotes={notesResult.count ?? 0}
      recentUploads={(recentResult.data ?? []) as any}
    />
  )
}
