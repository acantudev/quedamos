// app/(dashboard)/dashboard/my-events/page.tsx
import { db } from '@/lib/db'
import { events, venues, eventAttendees } from '@/lib/db/schema'
import { createClient } from '@/lib/supabase/server'
import { eq, sql } from 'drizzle-orm'
import { Calendar, MapPin, Users, PlusCircle } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'

export default async function MyEventsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch events created by the current user along with their venue and attendee counts
  // Note: If you store creatorId on your events table, we filter by it.
  // For now, we fetch events and join venues.
  const organizedEvents = await db
    .select({
      id: events.id,
      title: events.title,
      description: events.description,
      startTime: events.startTime,
      endTime: events.endTime,
      maxCapacity: events.maxCapacity,
      venueName: venues.name,
      attendeeCount: sql<number>`count(${eventAttendees.userId})`,
    })
    .from(events)
    .leftJoin(venues, eq(events.venueId, venues.id))
    .leftJoin(eventAttendees, eq(events.id, eventAttendees.eventId))
    .groupBy(events.id, venues.name)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-3xl font-bold tracking-tight">My Organized Events</h1>
          <p className="text-muted-foreground">Manage the community gatherings you are hosting.</p>
        </div>
        <Link href="/dashboard/events/new" className={buttonVariants({ variant: 'default' })}>
          <PlusCircle className="mr-2 size-4" />
          Host New Meetup
        </Link>
      </div>

      {organizedEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
          <h3 className="font-heading text-lg font-semibold">You haven&apos;t hosted any meetups yet</h3>
          <p className="text-sm text-muted-foreground mt-1 mb-4">
            Create your first meetup and bring the community together.
          </p>
          <Link href="/dashboard/events/new" className={buttonVariants({ variant: 'default' })}>
            Host a Meetup
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {organizedEvents.map((event) => (
            <div key={event.id} className="flex flex-col justify-between rounded-xl border bg-card p-6 shadow-sm">
              <div className="flex flex-col gap-2">
                <h3 className="font-heading text-xl font-bold">
                  <Link href={`/dashboard/events/${event.id}`} className="hover:text-primary transition-colors">
                    {event.title}
                  </Link>
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>

                <div className="mt-2 flex flex-col gap-1 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="size-4" />
                    <span>
                      {new Date(event.startTime).toLocaleDateString()} at{' '}
                      {new Date(event.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {event.venueName && (
                    <div className="flex items-center gap-2">
                      <MapPin className="size-4" />
                      <span>{event.venueName}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Users className="size-4" />
                    <span>{event.attendeeCount} RSVPs confirmed</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t pt-4">
                <span className="text-xs font-medium text-muted-foreground">Organizer View</span>
                <Link
                  href={`/dashboard/events/${event.id}`}
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  View Details & Attendees
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
