// components/hero-section.tsx
'use client'

import * as React from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, MapPin, Search, Users, Star } from 'lucide-react'

import { Button } from './ui/button'
import { Input } from './ui/input'
import { AuthModal } from './auth-modal'
import { GoogleIcon } from './google-icon'
import { signInWithGoogle } from '@/app/actions/auth'

const slides = [
  { src: '/hero-boardgames.png', label: 'Board game nights', alt: 'Friends laughing during a board game night' },
  { src: '/hero-dancing.png', label: 'Dance classes', alt: 'Diverse group dancing salsa at a social event' },
  { src: '/hero-hiking.png', label: 'Hiking trails', alt: 'Group of friends hiking in the mountains' },
  { src: '/hero-coffee.png', label: 'Coffee chats', alt: 'Friends chatting over coffee in a cozy cafe' },
]

export function HeroSection() {
  const [current, setCurrent] = React.useState(0)

  const go = React.useCallback((dir: number) => {
    setCurrent((c) => (c + dir + slides.length) % slides.length)
  }, [])

  React.useEffect(() => {
    const timer = setInterval(() => setCurrent((c) => (c + 1) % slides.length), 4500)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:py-20">
        {/* Left: copy + search + auth teaser */}
        <div className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-accent/25 px-3 py-1 text-sm font-medium text-accent-foreground">
            <Users className="size-4" />
            12,000+ people already making plans
          </span>

          <h1 className="font-heading text-4xl font-extrabold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Find your tribe, <span className="text-primary">make plans</span>
          </h1>

          <p className="max-w-md text-lg leading-relaxed text-muted-foreground text-pretty">
            Discover local meetups, join groups that share your interests, and turn the strangers in your neighborhood
            into your next friends.
          </p>

          {/* Search / location bar */}
          <div className="rounded-2xl border border-border bg-card p-2 shadow-sm sm:flex sm:items-center sm:gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search activities or interests"
                placeholder="Search yoga, hiking, tech..."
                className="border-0 pl-9 shadow-none focus-visible:ring-0"
              />
            </div>
            <div className="relative flex-1 border-t border-border sm:border-t-0 sm:border-l">
              <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Location"
                placeholder="Austin, TX"
                className="border-0 pl-9 shadow-none focus-visible:ring-0"
              />
            </div>
            <Button size="lg" className="mt-2 w-full sm:mt-0 sm:w-auto">
              Search
            </Button>
          </div>

          {/* Auth teaser */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <form action={signInWithGoogle} className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full" type="submit">
                <GoogleIcon className="size-5" data-icon="inline-start" />
                Sign up with Google
              </Button>
            </form>
            <AuthModal
              defaultTab="signup"
              trigger={
                <Button variant="ghost" size="lg" className="w-full sm:w-auto">
                  Use email and password
                </Button>
              }
            />
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="flex -space-x-2">
              {['/avatar-1.png', '/avatar-2.png', '/avatar-3.png'].map((a) => (
                <span key={a} className="size-7 overflow-hidden rounded-full ring-2 ring-background">
                  <Image
                    src={a || '/placeholder.svg'}
                    alt=""
                    width={28}
                    height={28}
                    className="size-full object-cover"
                  />
                </span>
              ))}
            </div>
            <span className="flex items-center gap-1">
              <Star className="size-4 fill-accent text-accent" />
              <strong className="font-semibold text-foreground">4.9</strong> average rating
            </span>
          </div>
        </div>

        {/* Right: carousel */}
        <div className="relative">
          <div className="relative aspect-4/5 w-full overflow-hidden rounded-3xl bg-muted shadow-xl sm:aspect-square">
            {slides.map((slide, i) => (
              <div
                key={slide.src}
                className="absolute inset-0 transition-opacity duration-700 ease-out"
                style={{ opacity: i === current ? 1 : 0 }}
                aria-hidden={i !== current}
              >
                <Image
                  src={slide.src || '/placeholder.svg'}
                  alt={slide.alt}
                  fill
                  priority={i === 0}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/55 via-transparent to-transparent" />
                <span className="absolute top-4 left-4 rounded-full bg-background/90 px-3 py-1 text-sm font-semibold text-foreground shadow-sm">
                  {slide.label}
                </span>
              </div>
            ))}

            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4">
              <div className="flex gap-1.5">
                {slides.map((slide, i) => (
                  <button
                    key={slide.src}
                    onClick={() => setCurrent(i)}
                    aria-label={`View ${slide.label}`}
                    aria-current={i === current}
                    className={
                      i === current
                        ? 'h-2 w-6 rounded-full bg-background transition-all'
                        : 'h-2 w-2 rounded-full bg-background/60 transition-all hover:bg-background/90'
                    }
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={() => go(-1)}
                  aria-label="Previous"
                  className="rounded-full bg-background/90 hover:bg-background"
                >
                  <ChevronLeft className="size-5" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={() => go(1)}
                  aria-label="Next"
                  className="rounded-full bg-background/90 hover:bg-background"
                >
                  <ChevronRight className="size-5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Floating stat card */}
          <div className="absolute -top-4 -left-4 hidden rounded-2xl border border-border bg-card p-4 shadow-lg sm:block">
            <p className="font-heading text-2xl font-extrabold text-foreground">340+</p>
            <p className="text-xs text-muted-foreground">plans this week</p>
          </div>
        </div>
      </div>
    </section>
  )
}
