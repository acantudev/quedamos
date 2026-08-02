// components/site-header.tsx
'use client'

import { Button } from './ui/button'
import { AuthModal } from './auth-modal'

const navLinks = [
  { label: 'Explore', href: '#categories' },
  { label: 'Events', href: '#events' },
  { label: 'Community', href: '#testimonials' },
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#" className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary font-heading text-lg font-extrabold text-primary-foreground">
            q
          </span>
          <span className="font-heading text-xl font-extrabold tracking-tight text-foreground">quedamos</span>
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Principal">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <AuthModal
            defaultTab="signup"
            trigger={
              <Button variant="ghost" className="hidden sm:inline-flex">
                Sign up
              </Button>
            }
          />
          <AuthModal defaultTab="signin" trigger={<Button>Sign in</Button>} />
        </div>
      </div>
    </header>
  )
}
