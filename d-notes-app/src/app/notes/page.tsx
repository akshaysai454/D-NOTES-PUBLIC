import { createClient } from '@/lib/supabase/server'
import StudentSubjectsClient from './SubjectsClient'

export const dynamic = 'force-dynamic'

export default async function StudentNotesPage() {
  const supabase = await createClient()

  const { data: subjects } = await supabase
    .from('subjects')
    .select('id, name, description, created_at')
    .order('created_at', { ascending: true })

  // Get note counts per subject
  const { data: noteCounts } = await supabase
    .from('notes')
    .select('subject_id')

  const countMap: Record<string, number> = {}
  for (const n of noteCounts ?? []) {
    countMap[n.subject_id] = (countMap[n.subject_id] ?? 0) + 1
  }

  return <StudentSubjectsClient subjects={subjects ?? []} noteCounts={countMap} />
}
