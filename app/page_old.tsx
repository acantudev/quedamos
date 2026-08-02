// app/page_old.tsx
import UserProfile from '../components/UserProfile'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-3xl font-bold mb-8">My App</h1>
      <UserProfile />
    </main>
  )
}
