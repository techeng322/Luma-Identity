'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema } from '@/lib/utils/validation'
import { InputField, Button, Avatar } from '@/shared/UI'
import { useAuth } from '@/hooks/useAuth'
import Link from 'next/link'
import { useState, useRef } from 'react'

interface RegisterFormData {
  email: string
  password: string
  display_name: string
  phone_number?: string
  confirm_password: string
}

export function RegisterForm() {
  const { handleRegister, error, loading } = useAuth()
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const displayName = watch('display_name', '')

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return
    }

    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      return
    }

    setAvatarFile(file)

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveAvatar = () => {
    setAvatarFile(null)
    setAvatarPreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const onSubmit = (data: RegisterFormData) => {
    const { confirm_password, ...registerData } = data
    handleRegister({
      ...registerData,
      avatarFile: avatarFile || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Avatar Section */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-neutral-300">
          Avatar (Optional)
        </label>
        <div className="flex items-center gap-4">
          <Avatar
            src={avatarPreview || undefined}
            name={displayName || 'User'}
            size={60}
          />
          <div className="flex flex-col gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
              id="avatar-upload"
            />
            <label
              htmlFor="avatar-upload"
              className="cursor-pointer inline-block px-3 py-1.5 text-xs bg-white hover:bg-neutral-700 rounded-lg transition-colors"
            >
              {avatarFile ? 'Change' : 'Upload'}
            </label>
            {avatarFile && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                className="text-xs text-red-400 hover:text-red-300"
              >
                Remove
              </button>
            )}
          </div>
        </div>
        <p className="text-xs text-neutral-500">
          PNG, JPG, GIF, or WEBP (max 2MB)
        </p>
      </div>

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

