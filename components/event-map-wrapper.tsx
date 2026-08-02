// components/event-map-wrapper.tsx
'use client'

import dynamic from 'next/dynamic'

interface EventPin {
  id: string
  title: string
  venueName: string | null
  startTime: Date
  location: [number, number] | null
}

const EventMap = dynamic(() => import('@/components/event-map'), {
  ssr: false,
  loading: () => (
    <div className="h-[450px] w-full rounded-xl border bg-muted/25 animate-pulse flex items-center justify-center text-muted-foreground text-sm">
      Loading interactive map...
    </div>
  ),
})

export default function EventMapWrapper({ events }: { events: EventPin[] }) {
  return <EventMap events={events} />
}
