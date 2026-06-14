import { createClient } from '@/lib/supabase/server'
import StudentNotesClient from './NotesClient'

export const dynamic = 'force-dynamic'

export default async function StudentSubjectNotesPage({ params }: { params: { subjectId: string } }) {
  const supabase = await createClient()
  const { subjectId } = await params

  const [subjectRes, notesRes] = await Promise.all([
    supabase.from('subjects').select('id, name, description').eq('id', subjectId).single(),
    supabase
      .from('notes')
      .select('id, title, description, file_url, file_type, uploaded_at, profiles(email)')
      .eq('subject_id', subjectId)
      .order('uploaded_at', { ascending: false }),
  ])

  return (
    <StudentNotesClient
      subject={subjectRes.data}
      notes={(notesRes.data ?? []) as any}
    />
  )
}
