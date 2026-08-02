// app/page.tsx
import { SiteHeader } from '../components/site-header'
import { HeroSection } from '../components/hero-section'
import { CategoriesSection } from '../components/categories-section'
import { FeaturedEvents } from '../components/featured-events'
import { TestimonialsSection } from '../components/testimonials-section'
import { SiteFooter } from '../components/site-footer'

export default function Page() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <HeroSection />
        <CategoriesSection />
        <FeaturedEvents />
        <TestimonialsSection />
      </main>
      <SiteFooter />
    </div>
  )
}
