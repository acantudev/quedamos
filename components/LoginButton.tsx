// components/LoginButton.tsx
'use client'

import { signInWithGoogle } from '../app/actions/auth'

export default function LoginButton() {
  return (
    <form action={signInWithGoogle}>
      <button
        type="submit"
        className="px-4 py-2 bg-white text-black font-medium rounded-lg border border-gray-300 shadow-sm hover:bg-gray-50 transition-colors"
      >
        Sign in with Google
      </button>
    </form>
  )
}
