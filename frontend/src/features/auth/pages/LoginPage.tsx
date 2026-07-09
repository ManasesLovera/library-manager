import { type FormEvent, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useLogin } from '@/features/auth/api/useAuth'
import { Button } from '@/components/ui/Button'
import { Input, Label, FieldError } from '@/components/ui/Input'
import { ApiError } from '@/types/api'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const login = useLogin()
  const navigate = useNavigate()
  const location = useLocation()

  const from = (location.state as { from?: { pathname?: string } })?.from?.pathname ?? '/'

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    login.mutate(
      { email, password },
      { onSuccess: () => navigate(from, { replace: true }) },
    )
  }

  const errorMessage = login.error instanceof ApiError ? login.error.message : undefined

  return (
    <div className="flex min-h-screen items-center justify-center bg-teal-tint px-4">
      <div className="w-full max-w-md rounded-md bg-white p-8 shadow-md">
        <div className="mb-6 font-wordmark text-3xl font-light text-ink">library manager</div>
        <h1 className="text-h2 mb-1 text-ink">Welcome back</h1>
        <p className="mb-6 text-base text-ink-muted">Log in to your account.</p>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <FieldError>{errorMessage}</FieldError>

          <Button type="submit" disabled={login.isPending} className="mt-2 w-full">
            {login.isPending ? 'Logging in…' : 'Log in'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-muted">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-bold text-teal">
            Register
          </Link>
        </p>
      </div>
    </div>
  )
}
