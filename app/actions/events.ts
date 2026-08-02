// app/actions/events.ts
'use server'

import { db } from '@/lib/db'
import { events, venues } from '@/lib/db/schema'
import { createClient } from '@/lib/supabase/server'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createEvent(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const venueName = formData.get('venueName') as string
  const startTimeStr = formData.get('startTime') as string
  const endTimeStr = formData.get('endTime') as string
  const maxCapacityStr = formData.get('maxCapacity') as string

  if (!title || !venueName || !startTimeStr) {
    throw new Error('Missing required fields')
  }

  try {
    const [newVenue] = await db
      .insert(venues)
      .values({
        name: venueName,
        location: [0, 0],
      })
      .returning({ id: venues.id })

    await db.insert(events).values({
      venueId: newVenue.id,
      title,
      description: description || '',
      startTime: new Date(startTimeStr),
      endTime: endTimeStr ? new Date(endTimeStr) : new Date(startTimeStr),
      isPublic: true,
      maxCapacity: maxCapacityStr ? parseInt(maxCapacityStr, 10) : undefined,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create event.'
    throw new Error(message)
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/my-events')
  redirect('/dashboard/my-events')
}

export async function updateEvent(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const eventId = formData.get('eventId') as string
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const venueName = formData.get('venueName') as string
  const startTimeStr = formData.get('startTime') as string
  const endTimeStr = formData.get('endTime') as string
  const maxCapacityStr = formData.get('maxCapacity') as string

  if (!eventId || !title || !venueName || !startTimeStr) {
    throw new Error('Missing required fields')
  }

  try {
    // 1. Fetch existing event to find its venueId
    const [existingEvent] = await db.select({ venueId: events.venueId }).from(events).where(eq(events.id, eventId))

    if (existingEvent && existingEvent.venueId) {
      // Update venue name
      await db.update(venues).set({ name: venueName }).where(eq(venues.id, existingEvent.venueId))
    }

    // 2. Update event details
    await db
      .update(events)
      .set({
        title,
        description: description || '',
        startTime: new Date(startTimeStr),
        endTime: endTimeStr ? new Date(endTimeStr) : new Date(startTimeStr),
        maxCapacity: maxCapacityStr ? parseInt(maxCapacityStr, 10) : null,
      })
      .where(eq(events.id, eventId))
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update event.'
    throw new Error(message)
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/my-events')
  revalidatePath(`/dashboard/events/${eventId}`)
  redirect(`/dashboard/events/${eventId}`)
}

export async function deleteEvent(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const eventId = formData.get('eventId') as string

  if (!eventId) {
    throw new Error('Missing event ID')
  }

  try {
    await db.delete(events).where(eq(events.id, eventId))
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete event.'
    throw new Error(message)
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/my-events')
  redirect('/dashboard/my-events')
}
