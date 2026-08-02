// components/site-footer.tsx
'use client'

import { Button } from './ui/button'
import { AuthModal } from './auth-modal'
import { GoogleIcon } from './google-icon'
import { signInWithGoogle } from '@/app/actions/auth'

const columns = [
  { title: 'Product', links: ['Explore', 'Categories', 'Events', 'Organizers'] },
  { title: 'Company', links: ['About us', 'Blog', 'Jobs', 'Press'] },
  { title: 'Support', links: ['Help', 'Contact', 'Community', 'Status'] },
]

export function SiteFooter() {
  return (
    <footer className="bg-foreground text-background">
      {/* Final CTA */}
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-center gap-6 rounded-3xl bg-primary p-10 text-center text-primary-foreground sm:p-14">
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            Your next friendship is just a plan away
          </h2>
          <p className="max-w-md text-primary-foreground/90 text-pretty">
            Join quedamos for free and start discovering the community that’s waiting for you.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <form action={signInWithGoogle}>
              <Button size="lg" variant="secondary" className="w-full" type="submit">
                <GoogleIcon className="size-5" data-icon="inline-start" />
                Sign up with Google
              </Button>
            </form>
            <AuthModal
              defaultTab="signup"
              trigger={
                <Button
                  size="lg"
                  variant="outline"
                  className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                >
                  Use email and password
                </Button>
              }
            />
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6">
        <div className="grid gap-8 border-t border-background/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary font-heading text-lg font-extrabold text-primary-foreground">
                q
              </span>
              <span className="font-heading text-xl font-extrabold tracking-tight">quedamos</span>
            </div>
            <p className="max-w-xs text-sm text-background/70 text-pretty">
              Find your tribe and make plans with real people near you.
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title} className="flex flex-col gap-3">
              <h3 className="font-heading text-sm font-bold">{col.title}</h3>
              <ul className="flex flex-col gap-2">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-background/70 transition-colors hover:text-background">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-10 text-center text-sm text-background/60">
          © {new Date().getFullYear()} quedamos. Made with love for the local communities.
        </p>
      </div>
    </footer>
  )
}
