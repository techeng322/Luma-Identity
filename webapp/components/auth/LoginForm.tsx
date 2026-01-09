'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema } from '@/lib/utils/validation'
import { InputField, Button } from '@/shared/UI'
import { useAuth } from '@/hooks/useAuth'
import Link from 'next/link'

interface LoginFormData {
  email: string
  password: string
}

export function LoginForm() {
  const { handleLogin, error, loading } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = (data: LoginFormData) => {
    handleLogin(data)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <InputField
        label="Email"
        type="email"
        {...register('email')}
        error={errors.email?.message}
      />
      <InputField
        label="Password"
        type="password"
        {...register('password')}
        error={errors.password?.message}
      />
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </Button>
      <p className="text-center text-sm text-neutral-400">
        Don't have an account?{' '}
        <Link href="/app/register" className="text-cyan-400 hover:underline">
          Register
        </Link>
      </p>
    </form>
  )
}

