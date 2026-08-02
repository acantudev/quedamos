// components/testimonials-section.tsx
'use client'

import * as React from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react'

import { Card, CardContent } from './ui/card'
import { Button } from './ui/button'

const testimonials = [
  {
    quote:
      'I moved to Madrid without knowing anyone. In quedamos I found a hiking group and now they are my best friends. Every weekend we have a plan.',
    name: 'Lucía Fernández',
    role: 'Member since 2023 · Madrid',
    avatar: '/avatar-1.png',
  },
  {
    quote:
      'I was looking for people to play board games with and ended up starting my own community of 200 people. The app makes organizing so easy.',
    name: 'David Okafor',
    role: 'Organizer · Barcelona',
    avatar: '/avatar-2.png',
  },
  {
    quote:
      'The Tuesday coffee chats changed my routine. I met incredible people with whom I share real interests. 100% recommended.',
    name: 'Mei Tanaka',
    role: 'Member since 2022 · Valencia',
    avatar: '/avatar-3.png',
  },
]

export function TestimonialsSection() {
  const [current, setCurrent] = React.useState(0)

  const go = (dir: number) => setCurrent((c) => (c + dir + testimonials.length) % testimonials.length)

  return (
    <section id="testimonials" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
      <div className="mb-10 flex flex-col gap-3 text-center">
        <h2 className="font-heading text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
          Friendships that started here
        </h2>
        <p className="mx-auto max-w-lg text-muted-foreground text-pretty">
          Thousands of people have already found their tribe. Here are some of their stories.
        </p>
      </div>

      {/* Mobile: carousel */}
      <div className="md:hidden">
        <Card className="relative">
          <CardContent className="flex flex-col gap-5 pt-6">
            <Quote className="size-8 text-primary/30" />
            <p className="text-lg leading-relaxed text-pretty">{testimonials[current].quote}</p>
            <div className="flex items-center gap-3">
              <span className="size-11 overflow-hidden rounded-full">
                <Image
                  src={testimonials[current].avatar || '/placeholder.svg'}
                  alt={testimonials[current].name}
                  width={44}
                  height={44}
                  className="size-full object-cover"
                />
              </span>
              <div>
                <p className="font-semibold text-foreground">{testimonials[current].name}</p>
                <p className="text-sm text-muted-foreground">{testimonials[current].role}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="mt-4 flex items-center justify-center gap-3">
          <Button variant="outline" size="icon" onClick={() => go(-1)} aria-label="Anterior">
            <ChevronLeft className="size-5" />
          </Button>
          <span className="text-sm text-muted-foreground">
            {current + 1} / {testimonials.length}
          </span>
          <Button variant="outline" size="icon" onClick={() => go(1)} aria-label="Siguiente">
            <ChevronRight className="size-5" />
          </Button>
        </div>
      </div>

      {/* Desktop: grid */}
      <div className="hidden gap-6 md:grid md:grid-cols-3">
        {testimonials.map((t) => (
          <Card key={t.name} className="h-full">
            <CardContent className="flex h-full flex-col gap-5 pt-6">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-accent text-accent" />
                ))}
              </div>
              <p className="flex-1 leading-relaxed text-pretty">{t.quote}</p>
              <div className="flex items-center gap-3">
                <span className="size-11 overflow-hidden rounded-full">
                  <Image
                    src={t.avatar || '/placeholder.svg'}
                    alt={t.name}
                    width={44}
                    height={44}
                    className="size-full object-cover"
                  />
                </span>
                <div>
                  <p className="font-semibold text-foreground">{t.name}</p>
                  <p className="text-sm text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
