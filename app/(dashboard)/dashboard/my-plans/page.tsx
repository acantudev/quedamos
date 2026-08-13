// app/(dashboard)/dashboard/my-plans/page.tsx
import { db } from '@/lib/db'
import { eventAttendees, events, venues } from '@/lib/db/schema'
import { createClient } from '@/lib/supabase/server'
import { eq } from 'drizzle-orm'
import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'
import { Calendar, MapPin } from 'lucide-react'

export default async function MyPlansPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch registered events using Drizzle query
  const rsvps = await db
    .select({
      eventId: events.id,
      title: events.title,
      description: events.description,
      startTime: events.startTime,
      endTime: events.endTime,
      joinedAt: eventAttendees.joinedAt,
      venueName: venues.name,
    })
    .from(eventAttendees)
    .innerJoin(events, eq(eventAttendees.eventId, events.id))
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(eq(eventAttendees.userId, user.id))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-3xl font-bold tracking-tight">My Plans</h1>
        <p className="text-muted-foreground">Meetups and community gatherings you are currently attending.</p>
      </div>

      {!rsvps || rsvps.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
          <h3 className="font-heading text-lg font-semibold">No plans yet</h3>
          <p className="text-sm text-muted-foreground mt-1 mb-4">
            Explore active community meetups and reserve your spot.
          </p>
          <Link href="/dashboard" className={buttonVariants({ variant: 'default' })}>
            Discover Events
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {rsvps.map((rsvp) => (
            <div key={rsvp.eventId} className="flex flex-col justify-between rounded-xl border bg-card p-6 shadow-sm">
              <div className="flex flex-col gap-2">
                <span className="inline-block w-fit rounded-md bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  Confirmed RSVP
                </span>
                <h3 className="font-heading text-xl font-bold">{rsvp.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{rsvp.description}</p>
                <div className="mt-2 flex flex-col gap-1 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="size-4" />
                    <span>
                      {new Date(rsvp.startTime).toLocaleDateString()} at{' '}
                      {new Date(rsvp.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {rsvp.venueName && (
                    <div className="flex items-center gap-2">
                      <MapPin className="size-4" />
                      <span>{rsvp.venueName}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between border-t pt-4">
                <span className="text-xs text-muted-foreground">
                  Joined {new Date(rsvp.joinedAt).toLocaleDateString()}
                </span>
                <Link
                  href={`/dashboard/events/${rsvp.eventId}`}
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
