// app/(dashboard)/dashboard/events/[id]/edit/page.tsx
import { db } from '@/lib/db'
import { events, venues } from '@/lib/db/schema'
import { createClient } from '@/lib/supabase/server'
import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import EditEventForm from '@/components/edit-event-form'

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params
  const eventId = resolvedParams.id

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch event details with venue name & location coordinates [lat, lng]
  const [event] = await db
    .select({
      id: events.id,
      title: events.title,
      description: events.description,
      startTime: events.startTime,
      endTime: events.endTime,
      maxCapacity: events.maxCapacity,
      venueName: venues.name,
      venueLocation: venues.location,
    })
    .from(events)
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(eq(events.id, eventId))

  if (!event) {
    notFound()
  }

  const initialLat = event.venueLocation?.[0] ?? 19.4326
  const initialLng = event.venueLocation?.[1] ?? -99.1332

  return <EditEventForm event={event} initialLat={initialLat} initialLng={initialLng} />
}
