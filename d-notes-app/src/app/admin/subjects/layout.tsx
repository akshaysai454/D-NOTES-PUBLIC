// Force all admin/subjects/* routes to be dynamic (server-rendered at request time)
// so Supabase credentials are available at runtime, not build time.
export const dynamic = 'force-dynamic'

export default function SubjectsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
