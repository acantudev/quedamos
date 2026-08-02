// components/categories-section.tsx
import Image from 'next/image'
import { Code2, Dices, Mountain, Coffee, Music, Camera } from 'lucide-react'

const categories = [
  { name: 'Tech & Code', count: '82 groups', icon: Code2, img: '/cat-tech.png' },
  { name: 'Board games', count: '64 groups', icon: Dices, img: '/cat-boardgames.png' },
  { name: 'Hiking & Outdoor Activities', count: '97 groups', icon: Mountain, img: '/cat-hiking.png' },
  { name: 'Coffee & Culture', count: '58 groups', icon: Coffee, img: '/cat-coffee.png' },
  { name: 'Music & Dance', count: '73 groups', icon: Music, img: '/hero-dancing.png' },
  { name: 'Photography & Art', count: '41 groups', icon: Camera, img: '/event-2.png' },
]

export function CategoriesSection() {
  return (
    <section id="categories" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
      <div className="mb-10 flex flex-col gap-3 text-center">
        <h2 className="font-heading text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
          Explore what you love, find your people
        </h2>
        <p className="mx-auto max-w-lg text-muted-foreground text-pretty">
          From game nights to mountain hikes. Pick a category and find people who share your interests.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {categories.map((cat) => {
          const Icon = cat.icon
          return (
            <a
              key={cat.name}
              href="#events"
              className="group relative flex aspect-4/3 flex-col justify-end overflow-hidden rounded-2xl p-5 shadow-sm ring-1 ring-border transition-transform duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <Image
                src={cat.img || '/placeholder.svg'}
                alt=""
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/25 to-foreground/5" />
              <div className="relative flex flex-col gap-2">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-heading text-lg font-bold text-background">{cat.name}</h3>
                  <p className="text-sm text-background/80">{cat.count}</p>
                </div>
              </div>
            </a>
          )
        })}
      </div>
    </section>
  )
}
