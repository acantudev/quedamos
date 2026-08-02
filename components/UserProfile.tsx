// components/UserProfile.tsx
import { createClient } from '../lib/supabase/server'
import LoginButton from './LoginButton'
import { signOut } from '../app/actions/auth'

export default async function UserProfile() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return (
      <div className="flex flex-col items-center gap-4 p-6 border rounded-lg bg-gray-50 shadow-sm">
        <p className="text-gray-700">You are not logged in.</p>
        <LoginButton />
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4 p-6 border rounded-lg bg-gray-50 shadow-sm">
      <p className="text-gray-800 font-medium">Welcome back, {user.email}!</p>
      <form action={signOut}>
        <button
          type="submit"
          className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg shadow-sm hover:bg-red-700 transition-colors"
        >
          Sign Out
        </button>
      </form>
    </div>
  )
}
