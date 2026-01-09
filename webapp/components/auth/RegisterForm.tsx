'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema } from '@/lib/utils/validation'
import { InputField, Button } from '@/shared/UI'
import { useAuth } from '@/hooks/useAuth'
import Link from 'next/link'

interface RegisterFormData {
  email: string
  password: string
  display_name: string
  phone_number?: string
  confirm_password: string
}

export function RegisterForm() {
  const { handleRegister, error, loading } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = (data: RegisterFormData) => {
    const { confirm_password, ...registerData } = data
    handleRegister(registerData)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <InputField
        label="Display Name"
        {...register('display_name')}
        error={errors.display_name?.message}
      />
      <InputField
        label="Email"
        type="email"
        {...register('email')}
        error={errors.email?.message}
      />
      <InputField
        label="Phone Number (Optional)"
        type="tel"
        {...register('phone_number')}
        error={errors.phone_number?.message}
      />
      <InputField
        label="Password"
        type="password"
        {...register('password')}
        error={errors.password?.message}
      />
      <InputField
        label="Confirm Password"
        type="password"
        {...register('confirm_password')}
        error={errors.confirm_password?.message}
      />
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Registering...' : 'Register'}
      </Button>
      <p className="text-center text-sm text-neutral-400">
        Already have an account?{' '}
        <Link href="/app/login" className="text-cyan-400 hover:underline">
          Login
        </Link>
      </p>
    </form>
  )
}

