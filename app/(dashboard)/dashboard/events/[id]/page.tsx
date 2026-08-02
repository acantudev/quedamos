// app/(dashboard)/dashboard/events/[id]/page.tsx
import { db } from '@/lib/db'
import { events, venues, eventAttendees, eventMessages, users } from '@/lib/db/schema'
import { createClient } from '@/lib/supabase/server'
import { eq, and } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { notFound } from 'next/navigation'
import { Calendar, MapPin, Users, CheckCircle, ArrowLeft, Edit, Trash2 } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { deleteEvent } from '@/app/actions/events'
import Link from 'next/link'
import EventChat from '@/components/event-chat'
import ClientEventMap from '@/components/client-event-map'

async function toggleRsvp(formData: FormData) {
  'use server'

  const eventId = formData.get('eventId') as string
  const isAttending = formData.get('isAttending') === 'true'

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  if (isAttending) {
    await db.delete(eventAttendees).where(and(eq(eventAttendees.userId, user.id), eq(eventAttendees.eventId, eventId)))
  } else {
    // 1. Ensure the user exists in the public schema users table to satisfy foreign keys
    await db
      .insert(users)
      .values({
        id: user.id,
        email: user.email ?? '',
        givenName: user.user_metadata?.given_name || user.email?.split('@')[0] || 'User',
        lastname: user.user_metadata?.family_name || '',
        interests: [],
      })
      .onConflictDoNothing()

    // 2. Insert the RSVP attendee record
    await db
      .insert(eventAttendees)
      .values({
        userId: user.id,
        eventId,
      })
      .onConflictDoNothing({
        target: [eventAttendees.userId, eventAttendees.eventId],
      })
  }

  revalidatePath(`/dashboard/events/${eventId}`)
  revalidatePath('/dashboard')
  revalidatePath('/dashboard/my-plans')
}

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params
  const eventId = resolvedParams.id

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // 1. Fetch event details with venue & location coordinates
  const [event] = await db
    .select({
      id: events.id,
      title: events.title,
      description: events.description,
      startTime: events.startTime,
      endTime: events.endTime,
      maxCapacity: events.maxCapacity,
      userId: events.userId,
      venueName: venues.name,
      venueLocation: venues.location, // [latitude, longitude]
    })
    .from(events)
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(eq(events.id, eventId))

  if (!event) {
    notFound()
  }

  // 2. Check if current user is attending
  const [userRsvp] = await db
    .select()
    .from(eventAttendees)
    .where(and(eq(eventAttendees.userId, user.id), eq(eventAttendees.eventId, eventId)))

  const isAttending = !!userRsvp
  const isOrganizer = event.userId === user.id

  // 3. Fetch all attendees for this event
  const attendees = await db
    .select({
      id: users.id,
      givenName: users.givenName,
      lastname: users.lastname,
    })
    .from(eventAttendees)
    .innerJoin(users, eq(eventAttendees.userId, users.id))
    .where(eq(eventAttendees.eventId, eventId))

  // 4. Fetch chat messages strictly if authorized
  let messages: { id: string; content: string; createdAt: string; userId: string }[] = []
  if (isAttending || isOrganizer) {
    const rawMessages = await db
      .select({
        id: eventMessages.id,
        content: eventMessages.content,
        createdAt: eventMessages.createdAt,
        userId: eventMessages.userId,
      })
      .from(eventMessages)
      .where(eq(eventMessages.eventId, eventId))
      .orderBy(eventMessages.createdAt)

    messages = rawMessages.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    }))
  }

  return (
    <div className="mx-auto max-w-4xl flex flex-col gap-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground mb-4"
          >
            <ArrowLeft className="size-4" />
            Back to Discover
          </Link>
          <div className="flex flex-col gap-2">
            <h1 className="font-heading text-3xl font-bold tracking-tight">{event.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-2">
              <div className="flex items-center gap-1.5">
                <Calendar className="size-4 text-primary" />
                <span>
                  {new Date(event.startTime).toLocaleDateString()} at{' '}
                  {new Date(event.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              {event.venueName && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="size-4 text-primary" />
                  <span>{event.venueName}</span>
                </div>
              )}
              {event.maxCapacity && (
                <div className="flex items-center gap-1.5">
                  <Users className="size-4 text-primary" />
                  <span>Max Capacity: {event.maxCapacity}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {isOrganizer && (
          <div className="flex items-center gap-2">
            <Link
              href={`/dashboard/events/${event.id}/edit`}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <Edit className="mr-1.5 size-4" />
              Edit
            </Link>
            <form action={deleteEvent}>
              <input type="hidden" name="eventId" value={event.id} />
              <button type="submit" className={buttonVariants({ variant: 'destructive', size: 'sm' })}>
                <Trash2 className="mr-1.5 size-4" />
                Delete
              </button>
            </form>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Info & Chat */}
        <div className="md:col-span-2 flex flex-col gap-6">
          <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-heading text-lg font-semibold">About this meetup</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
              {event.description || 'No description provided for this meetup.'}
            </p>
          </div>

          {/* Strict Server-Side Gating for Chat Component */}
          {isAttending || isOrganizer ? (
            <EventChat eventId={event.id} currentUserId={user.id} initialMessages={messages} />
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center bg-muted/20">
              <h3 className="font-heading text-base font-semibold">RSVP to join the discussion</h3>
              <p className="text-xs text-muted-foreground mt-1">
                You must RSVP to this meetup to participate in the live event group chat.
              </p>
            </div>
          )}
        </div>

        {/* Sidebar / RSVP Action, Map & Attendee List */}
        <div className="flex flex-col gap-6">
          {!isOrganizer && (
            <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col gap-4">
              <h3 className="font-heading text-base font-semibold">RSVP Status</h3>
              <form action={toggleRsvp}>
                <input type="hidden" name="eventId" value={event.id} />
                <input type="hidden" name="isAttending" value={isAttending ? 'true' : 'false'} />
                <button
                  type="submit"
                  className={buttonVariants({
                    variant: isAttending ? 'outline' : 'default',
                    className: 'w-full',
                  })}
                >
                  {isAttending ? (
                    <>
                      <CheckCircle className="mr-2 size-4 text-primary" />
                      You&apos;re Attending
                    </>
                  ) : (
                    'RSVP to Meetup'
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Venue Location Map Widget */}
          {event.venueLocation && event.venueLocation.length === 2 && (
            <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-3">
              <h3 className="font-heading text-base font-semibold flex items-center gap-2">
                <MapPin className="size-4 text-primary" />
                {event.venueName || 'Location'}
              </h3>
              <ClientEventMap lat={event.venueLocation[0]} lng={event.venueLocation[1]} />
            </div>
          )}

          <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col gap-3">
            <h3 className="font-heading text-base font-semibold">Attendees ({attendees.length})</h3>
            {attendees.length === 0 ? (
              <p className="text-xs text-muted-foreground">Be the first to RSVP!</p>
            ) : (
              <ul className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
                {attendees.map((attendee) => (
                  <li key={attendee.id} className="text-sm text-muted-foreground flex items-center gap-2">
                    <span className="size-2 rounded-full bg-primary" />
                    {attendee.givenName || attendee.lastname
                      ? `${attendee.givenName || ''} ${attendee.lastname || ''}`.trim()
                      : 'Community Member'}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
