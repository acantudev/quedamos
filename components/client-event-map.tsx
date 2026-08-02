// components/client-event-map.tsx
'use client'

import dynamic from 'next/dynamic'

const EventMap = dynamic(() => import('@/components/event-map'), {
  ssr: false,
  loading: () => (
    <div className="h-[200px] w-full rounded-lg border bg-muted/20 animate-pulse flex items-center justify-center text-xs text-muted-foreground">
      Loading map...
    </div>
  ),
})

export default function ClientEventMap({ lat, lng }: { lat: number; lng: number }) {
  return <EventMap lat={lat} lng={lng} />
}
