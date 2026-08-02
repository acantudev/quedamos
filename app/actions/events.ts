// app/actions/events.ts
'use server'

import { db } from '@/lib/db'
import { events, venues, eventAttendees, eventMessages } from '@/lib/db/schema'
import { createClient } from '@/lib/supabase/server'
import { eq, and } from 'drizzle-orm'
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
  const latStr = formData.get('latitude') as string
  const lngStr = formData.get('longitude') as string
  const startTimeStr = formData.get('startTime') as string
  const endTimeStr = formData.get('endTime') as string
  const maxCapacityStr = formData.get('maxCapacity') as string

  if (!title || !venueName || !startTimeStr || !latStr || !lngStr) {
    throw new Error('Missing required fields')
  }

  const latitude = parseFloat(latStr)
  const longitude = parseFloat(lngStr)

  try {
    const [newVenue] = await db
      .insert(venues)
      .values({
        name: venueName,
        location: [latitude, longitude],
      })
      .returning({ id: venues.id })

    await db.insert(events).values({
      userId: user.id,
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
    const [existingEvent] = await db
      .select({ venueId: events.venueId, userId: events.userId })
      .from(events)
      .where(eq(events.id, eventId))

    if (!existingEvent || existingEvent.userId !== user.id) {
      throw new Error('Unauthorized')
    }

    if (existingEvent.venueId) {
      await db.update(venues).set({ name: venueName }).where(eq(venues.id, existingEvent.venueId))
    }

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
    const [existingEvent] = await db.select({ userId: events.userId }).from(events).where(eq(events.id, eventId))
    if (!existingEvent || existingEvent.userId !== user.id) {
      throw new Error('Unauthorized')
    }

    await db.delete(events).where(eq(events.id, eventId))
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete event.'
    throw new Error(message)
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/my-events')
  redirect('/dashboard/my-events')
}

export async function sendEventMessage(formData: FormData) {
  'use server'

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const eventId = formData.get('eventId') as string
  const content = formData.get('content') as string

  if (!eventId || !content?.trim()) {
    throw new Error('Missing message content or event ID')
  }

  // 1. Verify attendance or organizer status via Drizzle
  const [eventRecord] = await db.select({ userId: events.userId }).from(events).where(eq(events.id, eventId))
  const isOrganizer = eventRecord?.userId === user.id

  let isAttending = false
  if (!isOrganizer) {
    const [attendeeRecord] = await db
      .select()
      .from(eventAttendees)
      .where(and(eq(eventAttendees.userId, user.id), eq(eventAttendees.eventId, eventId)))
    isAttending = !!attendeeRecord
  }

  // 2. Hard block execution if unauthorized
  if (!isOrganizer && !isAttending) {
    throw new Error('You must RSVP to participate in this chat.')
  }

  // 3. Insert directly using Drizzle to enforce backend security rules uniformly
  try {
    await db.insert(eventMessages).values({
      eventId,
      userId: user.id,
      content: content.trim(),
    })
  } catch (error) {
    console.error('Failed to insert message via Drizzle:', error)
    throw new Error('Failed to send message.')
  }

  revalidatePath(`/dashboard/events/${eventId}`)
}
