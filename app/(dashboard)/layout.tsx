// app/(dashboard)/layout.tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { signOut } from '@/app/actions/auth'
import Link from 'next/link'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/')
  }

  // Fetch the latest profile data from the public users table
  const [dbUser] = await db
    .select({
      givenName: users.givenName,
      lastname: users.lastname,
    })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1)

  // Construct display name, falling back to db data, then auth metadata or email
  const displayName =
    dbUser?.givenName || dbUser?.lastname
      ? `${dbUser.givenName || ''} ${dbUser.lastname || ''}`.trim()
      : user.user_metadata?.full_name || user.email

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Shared Header for Logged-In Pages */}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary font-heading text-lg font-extrabold text-primary-foreground">
              q
            </span>
            <span className="font-heading text-xl font-extrabold tracking-tight text-foreground">quedamos</span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link href="/dashboard" className="text-sm font-medium text-foreground hover:text-primary">
              Discover
            </Link>
            <Link
              href="/dashboard/my-plans"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              My Plans
            </Link>
            <Link
              href="/dashboard/my-events"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              My Events
            </Link>
            <Link
              href="/dashboard/events/new"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Host Meetup
            </Link>
            <Link href="/dashboard/profile" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Profile
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground hidden sm:inline-block">{displayName}</span>
            <form action={signOut}>
              <Button variant="outline" size="sm" type="submit">
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6">{children}</main>

      {/* Shared Footer for Logged-In Pages */}
      <footer className="border-t border-border/70 py-6 text-center text-xs text-muted-foreground">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          © {new Date().getFullYear()} quedamos. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
