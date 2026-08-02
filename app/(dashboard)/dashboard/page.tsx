// app/(dashboard)/dashboard/page.tsx
import { db } from '@/lib/db'
import { events, venues, eventAttendees, users } from '@/lib/db/schema'
import { createClient } from '@/lib/supabase/server'
import { eq, and } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { Calendar, MapPin, Users, CheckCircle, Search, SlidersHorizontal } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Link from 'next/link'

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
    await db
      .insert(eventAttendees)
      .values({
        userId: user.id,
        eventId,
      })
      .onConflictDoNothing()
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/my-plans')
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const resolvedSearchParams = await searchParams
  const query = resolvedSearchParams?.q || ''
  const filterByInterests = resolvedSearchParams?.filter === 'interests'

  // 1. Fetch current user profile interests if filtering is enabled
  let userInterests: string[] = []
  if (filterByInterests) {
    const [profile] = await db.select({ interests: users.interests }).from(users).where(eq(users.id, user.id))

    if (profile?.interests) {
      // Handle case where interests might already be returned as string[] or string
      const rawInterests = profile.interests
      const interestString = Array.isArray(rawInterests) ? rawInterests.join(',') : String(rawInterests)

      userInterests = interestString
        .split(',')
        .map((i: string) => i.trim().toLowerCase())
        .filter(Boolean)
    }
  }

  // 2. Fetch public events with their venues
  const allEvents = await db
    .select({
      id: events.id,
      title: events.title,
      description: events.description,
      startTime: events.startTime,
      endTime: events.endTime,
      maxCapacity: events.maxCapacity,
      venueName: venues.name,
    })
    .from(events)
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(eq(events.isPublic, true))

  // Filter events in memory based on search query and user interests
  const filteredEvents = allEvents.filter((event) => {
    const title = event.title.toLowerCase()
    const description = (event.description || '').toLowerCase()
    const venue = (event.venueName || '').toLowerCase()

    // Text search filter
    if (query) {
      const q = query.toLowerCase()
      if (!title.includes(q) && !description.includes(q) && !venue.includes(q)) {
        return false
      }
    }

    // Interest-based filter
    if (filterByInterests && userInterests.length > 0) {
      const matchesInterest = userInterests.some(
        (interest: string) => title.includes(interest) || description.includes(interest)
      )
      if (!matchesInterest) return false
    }

    return true
  })

  // 3. Fetch events the current user is attending
  const userRsvps = await db
    .select({ eventId: eventAttendees.eventId })
    .from(eventAttendees)
    .where(eq(eventAttendees.userId, user.id))

  const rsvpSet = new Set(userRsvps.map((r) => r.eventId))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Discover Meetups</h1>
        <p className="text-muted-foreground">Explore upcoming community gatherings and reserve your spot.</p>
      </div>

      {/* Search & Filter Form */}
      <form method="GET" className="flex flex-col sm:flex-row items-center gap-2">
        <div className="relative flex-1 w-full">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={query}
            placeholder="Search by title, description, or venue..."
            className="pl-9 w-full"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {filterByInterests ? (
            <Link
              href={query ? `/dashboard?q=${encodeURIComponent(query)}` : '/dashboard'}
              className={buttonVariants({ variant: 'default', className: 'flex-1 sm:flex-none' })}
            >
              <SlidersHorizontal className="mr-2 size-4" />
              All Events
            </Link>
          ) : (
            <Link
              href={
                query ? `/dashboard?q=${encodeURIComponent(query)}&filter=interests` : '/dashboard?filter=interests'
              }
              className={buttonVariants({ variant: 'outline', className: 'flex-1 sm:flex-none' })}
            >
              <SlidersHorizontal className="mr-2 size-4" />
              Match My Interests
            </Link>
          )}
          <button type="submit" className={buttonVariants({ variant: 'secondary' })}>
            Search
          </button>
          {(query || filterByInterests) && (
            <Link href="/dashboard" className={buttonVariants({ variant: 'ghost' })}>
              Clear
            </Link>
          )}
        </div>
      </form>

      {filteredEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
          <h3 className="font-heading text-lg font-semibold">No meetups found</h3>
          <p className="text-sm text-muted-foreground mt-1 mb-4">
            {filterByInterests
              ? 'No events match your profile interests. Try viewing all events or updating your profile.'
              : query
                ? 'Try adjusting your search query.'
                : 'Be the first to host a gathering for the community!'}
          </p>
          <Link href="/dashboard/events/new" className={buttonVariants({ variant: 'default' })}>
            Host a Meetup
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filteredEvents.map((event) => {
            const isAttending = rsvpSet.has(event.id)

            return (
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
                    {event.maxCapacity && (
                      <div className="flex items-center gap-2">
                        <Users className="size-4" />
                        <span>Max Capacity: {event.maxCapacity}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t pt-4">
                  <span className="text-xs font-medium text-muted-foreground">Community Event</span>
                  <form action={toggleRsvp}>
                    <input type="hidden" name="eventId" value={event.id} />
                    <input type="hidden" name="isAttending" value={isAttending ? 'true' : 'false'} />
                    <button
                      type="submit"
                      className={buttonVariants({
                        variant: isAttending ? 'outline' : 'default',
                        size: 'sm',
                      })}
                    >
                      {isAttending ? (
                        <>
                          <CheckCircle className="mr-1.5 size-4 text-primary" />
                          Attending
                        </>
                      ) : (
                        'RSVP'
                      )}
                    </button>
                  </form>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
