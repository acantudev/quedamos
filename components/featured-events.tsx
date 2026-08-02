// components/featured-events.tsx
'use client'

import Image from 'next/image'
import { CalendarDays, MapPin, Users } from 'lucide-react'

import { Card, CardContent, CardFooter, CardHeader } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { AuthModal } from './auth-modal'

const events = [
  {
    img: '/event-1.png',
    category: 'Social',
    title: 'Sunset on the rooftop + networking',
    date: 'Fri 25 Jul · 19:30',
    location: 'Malasaña, Madrid',
    attendees: 48,
    spots: '12 spots available',
  },
  {
    img: '/event-2.png',
    category: 'Creative',
    title: 'Pottery workshop for beginners',
    date: 'Sat 26 Jul · 11:00',
    location: 'Gràcia, Barcelona',
    attendees: 16,
    spots: '4 spots available',
  },
  {
    img: '/event-3.png',
    category: 'Sports',
    title: 'Morning running club + coffee',
    date: 'Sun 27 Jul · 09:00',
    location: 'Parque del Retiro, Madrid',
    attendees: 63,
    spots: 'Unlimited spots',
  },
]

export function FeaturedEvents() {
  return (
    <section id="events" className="bg-secondary/60">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-3">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              Plans happening nearby
            </h2>
            <p className="max-w-lg text-muted-foreground text-pretty">
              A look at the most popular meetups of this week. Join with a click.
            </p>
          </div>
          <Button variant="outline" className="shrink-0">
            View all events
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {events.map((event) => (
            <Card
              key={event.title}
              className="overflow-hidden pt-0 transition-transform duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative aspect-16/10 w-full overflow-hidden">
                <Image
                  src={event.img || '/placeholder.svg'}
                  alt={event.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <Badge className="absolute top-3 left-3 bg-background text-foreground shadow-sm">
                  {event.category}
                </Badge>
              </div>
              <CardHeader>
                <h3 className="font-heading text-lg font-bold leading-snug text-balance">{event.title}</h3>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-2">
                  <CalendarDays className="size-4 text-primary" />
                  {event.date}
                </span>
                <span className="flex items-center gap-2">
                  <MapPin className="size-4 text-primary" />
                  {event.location}
                </span>
                <span className="flex items-center gap-2">
                  <Users className="size-4 text-primary" />
                  {event.attendees} attendees · {event.spots}
                </span>
              </CardContent>
              <CardFooter>
                <AuthModal defaultTab="signup" trigger={<Button className="w-full">RSVP · Join</Button>} />
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
