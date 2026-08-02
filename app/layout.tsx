// app/layout.tsx
import type { Metadata, Viewport } from 'next'
import { Inter, Plus_Jakarta_Sans, Geist } from 'next/font/google'
import './globals.css'
import { cn } from '../lib/utils'

const geist = Geist({subsets:['latin'],variable:'--font-sans'})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'quedamos — Encuentra tu tribu, haz planes',
  description:
    'Descubre meetups locales, únete a grupos que comparten tus intereses y haz nuevos amigos. Board game nights, hikes, coffee chats y mucho más cerca de ti.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="es"
      className={cn('light', 'bg-background', inter.variable, jakarta.variable, 'font-sans', "font-sans", geist.variable)}
    >
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
