// app/(dashboard)/dashboard/profile/page.tsx
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { createClient } from '@/lib/supabase/server'
import { eq } from 'drizzle-orm'
import { updateProfile } from '@/app/actions/profile'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { User, Heart } from 'lucide-react'

export default async function ProfilePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch user record from Drizzle
  const [dbUser] = await db.select().from(users).where(eq(users.id, user.id))

  const interestsString = dbUser?.interests ? dbUser.interests.join(', ') : ''

  return (
    <div className="mx-auto max-w-2xl flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Your Profile</h1>
        <p className="text-muted-foreground">Manage your personal information and community interests.</p>
      </div>

      <form action={updateProfile} className="rounded-xl border bg-card p-6 shadow-sm">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="givenName">First Name</FieldLabel>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="givenName"
                name="givenName"
                defaultValue={dbUser?.givenName || ''}
                placeholder="Your first name"
                className="pl-9"
                required
              />
            </div>
          </Field>

          <Field>
            <FieldLabel htmlFor="lastname">Last Name</FieldLabel>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="lastname"
                name="lastname"
                defaultValue={dbUser?.lastname || ''}
                placeholder="Your last name"
                className="pl-9"
                required
              />
            </div>
          </Field>

          <Field>
            <FieldLabel htmlFor="interests">Interests (comma separated)</FieldLabel>
            <div className="relative">
              <Heart className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="interests"
                name="interests"
                defaultValue={interestsString}
                placeholder="e.g. tech, board games, hiking, anime"
                className="pl-9"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Separate your interests with commas to help us match you with relevant meetups.
            </p>
          </Field>

          <Button type="submit" size="default" className="w-full mt-4">
            Save Changes
          </Button>
        </FieldGroup>
      </form>
    </div>
  )
}
