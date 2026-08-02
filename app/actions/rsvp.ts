// app/actions/rsvp.ts
'use server'

import { db } from '@/lib/db'
import { eventAttendees } from '@/lib/db/schema'
import { createClient } from '@/lib/supabase/server'
import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

export async function toggleRsvp(eventId: string, isAttending: boolean) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  // Note: user.id from Supabase auth.users maps to users.id in your Drizzle schema
  const userId = user.id

  if (isAttending) {
    await db.delete(eventAttendees).where(and(eq(eventAttendees.userId, userId), eq(eventAttendees.eventId, eventId)))
  } else {
    await db
      .insert(eventAttendees)
      .values({
        userId,
        eventId,
      })
      .onConflictDoNothing()
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/my-plans')
}
