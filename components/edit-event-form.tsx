// components/edit-event-form.tsx
'use client'

import { useState } from 'react'
import { updateEvent } from '@/app/actions/events'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import Link from 'next/link'
import { Calendar, MapPin, Users, Type, FileText, ArrowLeft } from 'lucide-react'
import dynamic from 'next/dynamic'

const MapPicker = dynamic(() => import('@/components/map-picker'), {
  ssr: false,
  loading: () => (
    <div className="h-[250px] w-full rounded-md border bg-muted/20 animate-pulse flex items-center justify-center text-xs text-muted-foreground">
      Loading map picker...
    </div>
  ),
})

interface EventData {
  id: string
  title: string
  description: string | null
  startTime: Date
  endTime: Date | null
  maxCapacity: number | null
  venueName: string | null
  venueLocation: number[] | null
}

interface EditEventFormProps {
  event: EventData
  initialLat: number
  initialLng: number
}

// Format dates for datetime-local input (YYYY-MM-DDTHH:mm)
const formatForInput = (date: Date | null) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toISOString().slice(0, 16)
}

export default function EditEventForm({ event, initialLat, initialLng }: EditEventFormProps) {
  const [lat, setLat] = useState<number>(initialLat)
  const [lng, setLng] = useState<number>(initialLng)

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

          <Field>
            <FieldLabel>Venue Location on Map</FieldLabel>
            <p className="text-xs text-muted-foreground mb-2">Click on the map to update the venue location pin.</p>
            <MapPicker
              defaultLat={initialLat}
              defaultLng={initialLng}
              onLocationChange={(newLat, newLng) => {
                setLat(newLat)
                setLng(newLng)
              }}
            />
            {/* Hidden coordinate inputs passed to the update action */}
            <input type="hidden" name="latitude" value={lat} />
            <input type="hidden" name="longitude" value={lng} />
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
