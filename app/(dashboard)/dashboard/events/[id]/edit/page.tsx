// app/(dashboard)/dashboard/events/[id]/edit/page.tsx
import { db } from '@/lib/db'
import { events, venues } from '@/lib/db/schema'
import { createClient } from '@/lib/supabase/server'
import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import { updateEvent } from '@/app/actions/events'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import Link from 'next/link'
import { Calendar, MapPin, Users, Type, FileText, ArrowLeft } from 'lucide-react'

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params
  const eventId = resolvedParams.id

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch event details with venue
  const [event] = await db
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
    .where(eq(events.id, eventId))

  if (!event) {
    notFound()
  }

  // Format dates for datetime-local input (YYYY-MM-DDTHH:mm)
  const formatForInput = (date: Date | null) => {
    if (!date) return ''
    const d = new Date(date)
    return d.toISOString().slice(0, 16)
  }

  return (
    <div className="mx-auto max-w-2xl flex flex-col gap-6">
      <div>
        <Link
          href={`/dashboard/events/${event.id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="size-4" />
          Back to Event
        </Link>
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-3xl font-bold tracking-tight">Edit Meetup</h1>
          <p className="text-muted-foreground">Update your community gathering details.</p>
        </div>
      </div>

      <form action={updateEvent} className="rounded-xl border bg-card p-6 shadow-sm flex flex-col gap-6">
        <input type="hidden" name="eventId" value={event.id} />

        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="title">Event Title</FieldLabel>
            <div className="relative">
              <Type className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="title" name="title" defaultValue={event.title} className="pl-9" required />
            </div>
          </Field>

          <Field>
            <FieldLabel htmlFor="description">Description</FieldLabel>
            <div className="relative">
              <FileText className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
              <textarea
                id="description"
                name="description"
                rows={4}
                defaultValue={event.description || ''}
                className="w-full rounded-md border border-input bg-background px-3 py-2 pl-9 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
          </Field>

          <Field>
            <FieldLabel htmlFor="venueName">Venue Name</FieldLabel>
            <div className="relative">
              <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="venueName" name="venueName" defaultValue={event.venueName || ''} className="pl-9" required />
            </div>
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="startTime">Start Time</FieldLabel>
              <div className="relative">
                <Calendar className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="startTime"
                  name="startTime"
                  type="datetime-local"
                  defaultValue={formatForInput(event.startTime)}
                  className="pl-9"
                  required
                />
              </div>
            </Field>

            <Field>
              <FieldLabel htmlFor="endTime">End Time (Optional)</FieldLabel>
              <div className="relative">
                <Calendar className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="endTime"
                  name="endTime"
                  type="datetime-local"
                  defaultValue={formatForInput(event.endTime)}
                  className="pl-9"
                />
              </div>
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="maxCapacity">Max Capacity (Optional)</FieldLabel>
            <div className="relative">
              <Users className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="maxCapacity"
                name="maxCapacity"
                type="number"
                defaultValue={event.maxCapacity ?? ''}
                className="pl-9"
              />
            </div>
          </Field>
        </FieldGroup>

        <div className="flex items-center gap-4 pt-2">
          <Button type="submit" className="flex-1">
            Save Changes
          </Button>
          <Link
            href={`/dashboard/events/${event.id}`}
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
