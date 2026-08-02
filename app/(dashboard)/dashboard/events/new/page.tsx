// app/(dashboard)/dashboard/events/new/page.tsx
'use client'

import { useState } from 'react'
import { createEvent } from '@/app/actions/events'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import Link from 'next/link'
import { Calendar, MapPin, Users, Type, FileText } from 'lucide-react'
import dynamic from 'next/dynamic'

// Dynamically import MapPicker to avoid SSR window errors with Leaflet
const MapPicker = dynamic(() => import('@/components/map-picker'), {
  ssr: false,
  loading: () => (
    <div className="h-[250px] w-full rounded-md border bg-muted/20 animate-pulse flex items-center justify-center text-xs text-muted-foreground">
      Loading map picker...
    </div>
  ),
})

export default function NewEventPage() {
  const [lat, setLat] = useState<number>(19.4326)
  const [lng, setLng] = useState<number>(-99.1332)

  return (
    <div className="mx-auto max-w-2xl flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Host a Meetup</h1>
        <p className="text-muted-foreground">Create a community gathering for others to discover and attend.</p>
      </div>

      <form action={createEvent} className="rounded-xl border bg-card p-6 shadow-sm flex flex-col gap-6">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="title">Event Title</FieldLabel>
            <div className="relative">
              <Type className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="title"
                name="title"
                placeholder="e.g. Frontend Architecture & Coffee"
                className="pl-9"
                required
              />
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
                placeholder="What will happen at this meetup?"
                className="w-full rounded-md border border-input bg-background px-3 py-2 pl-9 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
          </Field>

          <Field>
            <FieldLabel htmlFor="venueName">Venue Name</FieldLabel>
            <div className="relative">
              <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="venueName"
                name="venueName"
                placeholder="e.g. Centro Cultural Cafe"
                className="pl-9"
                required
              />
            </div>
          </Field>

          <Field>
            <FieldLabel>Pick Venue Location on Map</FieldLabel>
            <p className="text-xs text-muted-foreground mb-2">
              Click anywhere on the map to drop the pin for your event location.
            </p>
            <MapPicker
              defaultLat={lat}
              defaultLng={lng}
              onLocationChange={(newLat, newLng) => {
                setLat(newLat)
                setLng(newLng)
              }}
            />
            {/* Hidden inputs to pass selected coordinates to the server action */}
            <input type="hidden" name="latitude" value={lat} />
            <input type="hidden" name="longitude" value={lng} />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="startTime">Start Time</FieldLabel>
              <div className="relative">
                <Calendar className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="startTime" name="startTime" type="datetime-local" className="pl-9" required />
              </div>
            </Field>

            <Field>
              <FieldLabel htmlFor="endTime">End Time (Optional)</FieldLabel>
              <div className="relative">
                <Calendar className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="endTime" name="endTime" type="datetime-local" className="pl-9" />
              </div>
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="maxCapacity">Max Capacity (Optional)</FieldLabel>
            <div className="relative">
              <Users className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="maxCapacity" name="maxCapacity" type="number" placeholder="e.g. 25" className="pl-9" />
            </div>
          </Field>
        </FieldGroup>

        <div className="flex items-center gap-4 pt-2">
          <Button type="submit" className="flex-1">
            Publish Meetup
          </Button>
          <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
