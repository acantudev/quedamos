// app/actions/profile.ts
'use server'

import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { createClient } from '@/lib/supabase/server'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const givenName = formData.get('givenName') as string
  const lastname = formData.get('lastname') as string
  const interestsRaw = formData.get('interests') as string

  const interests = interestsRaw
    ? interestsRaw
        .split(',')
        .map((i) => i.trim())
        .filter(Boolean)
    : []

  try {
    await db
      .update(users)
      .set({
        givenName,
        lastname,
        interests,
      })
      .where(eq(users.id, user.id))

    revalidatePath('/dashboard/profile')
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update profile.'
    throw new Error(message)
  }
}
