// components/auth-modal.tsx
'use client'

import * as React from 'react'
import { useActionState } from 'react'
import { Mail, Lock, User } from 'lucide-react'

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Field, FieldGroup, FieldLabel } from './ui/field'
import { GoogleIcon } from './google-icon'
import { signInWithGoogle, signInWithEmail, signUpWithEmail } from '@/app/actions/auth'

type AuthModalProps = {
  trigger: React.ReactElement
  defaultTab?: 'signin' | 'signup'
}

type AuthResult = { error?: string; success?: string } | null

export function AuthModal({ trigger, defaultTab = 'signin' }: AuthModalProps) {
  const [tab, setTab] = React.useState<string>(defaultTab)

  // Use server action hooks for clean response/error handling
  const [signInState, signInAction, isSigningIn] = useActionState<AuthResult, FormData>(
    async (_prevState, formData) => await signInWithEmail(formData),
    null
  )

  const [signUpState, signUpAction, isSigningUp] = useActionState<AuthResult, FormData>(
    async (_prevState, formData) => await signUpWithEmail(formData),
    null
  )

  return (
    <Dialog>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center">
          <div className="mb-1 flex size-12 items-center justify-center rounded-full bg-primary/10">
            <span className="font-heading text-xl font-extrabold text-primary">q</span>
          </div>
          <DialogTitle className="font-heading text-xl font-bold">
            {tab === 'signin' ? 'Welcome back' : 'Join quedamos'}
          </DialogTitle>
          <DialogDescription className="text-center">
            {tab === 'signin' ? 'Sign in to discover plans near you.' : 'Create your account and find your tribe.'}
          </DialogDescription>
        </DialogHeader>

        <form action={signInWithGoogle} noValidate>
          <Button variant="outline" className="w-full" size="lg" type="submit">
            <GoogleIcon className="size-5" data-icon="inline-start" />
            Continue with Google
          </Button>
        </form>

        <div className="relative my-1 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-xs font-medium text-muted-foreground">or with your email</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full">
            <TabsTrigger value="signin">Sign in</TabsTrigger>
            <TabsTrigger value="signup">Sign up</TabsTrigger>
          </TabsList>

          <TabsContent value="signin" className="pt-4">
            <form action={signInAction}>
              <FieldGroup>
                {signInState?.error && (
                  <p className="text-xs text-center text-destructive bg-destructive/10 p-2 rounded-md">
                    {signInState.error}
                  </p>
                )}
                <Field>
                  <FieldLabel htmlFor="signin-email">Email</FieldLabel>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="signin-email"
                      name="email"
                      type="email"
                      placeholder="you@email.com"
                      className="pl-9"
                      required
                    />
                  </div>
                </Field>
                <Field>
                  <FieldLabel htmlFor="signin-password">Password</FieldLabel>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="signin-password"
                      name="password"
                      type="password"
                      placeholder="••••••••"
                      className="pl-9"
                      minLength={6}
                      required
                    />
                  </div>
                </Field>
                <Button type="submit" size="lg" className="w-full" disabled={isSigningIn}>
                  {isSigningIn ? 'Signing in...' : 'Sign in'}
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Forgot your password?{' '}
                  <button type="button" className="font-medium text-primary underline-offset-4 hover:underline">
                    Reset it
                  </button>
                </p>
              </FieldGroup>
            </form>
          </TabsContent>

          <TabsContent value="signup" className="pt-4">
            <form action={signUpAction} noValidate>
              <FieldGroup>
                {signUpState?.error && (
                  <p className="text-xs text-center text-destructive bg-destructive/10 p-2 rounded-md">
                    {signUpState.error}
                  </p>
                )}
                {signUpState?.success && (
                  <p className="text-xs text-center text-green-600 bg-green-50 p-2 rounded-md">{signUpState.success}</p>
                )}
                <Field>
                  <FieldLabel htmlFor="signup-name">Name</FieldLabel>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input id="signup-name" name="fullName" placeholder="Your name" className="pl-9" required />
                  </div>
                </Field>
                <Field>
                  <FieldLabel htmlFor="signup-email">Email</FieldLabel>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="signup-email"
                      name="email"
                      type="email"
                      placeholder="you@email.com"
                      className="pl-9"
                      required
                    />
                  </div>
                </Field>
                <Field>
                  <FieldLabel htmlFor="signup-password">Password</FieldLabel>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="signup-password"
                      name="password"
                      type="password"
                      placeholder="Create a password (min. 6 characters)"
                      className="pl-9"
                      minLength={6}
                      required
                    />
                  </div>
                </Field>
                <Button type="submit" size="lg" className="w-full" disabled={isSigningUp}>
                  {isSigningUp ? 'Creating account...' : 'Create account'}
                </Button>
                <p className="text-center text-xs text-muted-foreground text-balance">
                  By signing up you agree to our Terms and Privacy Policy.
                </p>
              </FieldGroup>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
