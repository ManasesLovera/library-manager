import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRegister } from '@/features/auth/api/useAuth'
import { Button } from '@/components/ui/Button'
import { Input, Label, FieldError } from '@/components/ui/Input'
import { ApiError } from '@/types/api'

export function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const register = useRegister()
  const navigate = useNavigate()

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    register.mutate(
      { name, email, password },
      { onSuccess: () => navigate('/', { replace: true }) },
    )
  }

  const errorMessage = register.error instanceof ApiError ? register.error.message : undefined

  return (
    <div className="flex min-h-screen items-center justify-center bg-teal-tint px-4">
      <div className="w-full max-w-md rounded-md bg-white p-8 shadow-md">
        <div className="mb-6 font-wordmark text-3xl font-light text-ink">library manager</div>
        <h1 className="text-h2 mb-1 text-ink">Create your account</h1>
        <p className="mb-6 text-base text-ink-muted">
          Self-registration creates a reader account.
        </p>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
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
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <FieldError>{errorMessage}</FieldError>

          <Button type="submit" disabled={register.isPending} className="mt-2 w-full">
            {register.isPending ? 'Creating account…' : 'Create account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-teal">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
