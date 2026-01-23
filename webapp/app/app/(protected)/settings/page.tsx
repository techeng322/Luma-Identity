'use client'

import { useAuthStore } from '@/store/auth-store'
import { InputField, Button, Avatar } from '@/shared/UI'
import { useState, useEffect, useRef } from 'react'
import { updateProfile } from '@/lib/api/users'

export default function SettingsPage() {
  const { user, setUser } = useAuthStore()
  const [displayName, setDisplayName] = useState(user?.display_name || '')
  const [phoneNumber, setPhoneNumber] = useState(user?.phone_number || '')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (user) {
      setDisplayName(user.display_name || '')
      setPhoneNumber(user.phone_number || '')
    }
  }, [user])

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setError('Please select a valid image file (PNG, JPG, GIF, or WEBP)')
      return
    }

    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('Image size must be less than 2MB')
      return
    }

    setAvatarFile(file)
    setError(null)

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

  const handleSave = async () => {
    if (!displayName.trim()) {
      setError('Display name is required')
      return
    }

    setSaving(true)
    setError(null)
    setSuccess(false)

    try {
      const updateData: {
        display_name: string
        phone_number?: string | null
        avatarFile?: File
      } = {
        display_name: displayName.trim(),
      }
      
      // Include phone_number - send null if empty to clear it
      if (phoneNumber.trim()) {
        updateData.phone_number = phoneNumber.trim()
      } else {
        updateData.phone_number = null
      }

      // Include avatar file if selected
      if (avatarFile) {
        updateData.avatarFile = avatarFile
      }

      const updatedUser = await updateProfile(updateData)
      setUser(updatedUser)
      setAvatarFile(null)
      setAvatarPreview(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err: any) {
      console.error('Error updating profile:', err)
      const errorMessage = err.response?.data?.error || err.message || 'Failed to update profile'
      setError(errorMessage)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="space-y-2 mb-8">
        <h1 className="text-4xl font-bold gradient-text tracking-tight">
          Settings
        </h1>
        <p className="text-gray-600">
          Manage your account and preferences
        </p>
      </div>
      <div className="card p-8 space-y-6">
        {/* Avatar Section */}
        <div className="space-y-4">
          <label className="block text-sm font-medium text-gray-700">
            Avatar
          </label>
          <div className="flex items-center gap-4">
            <Avatar
              src={avatarPreview || user?.avatar || undefined}
              name={user?.display_name || ''}
              size={80}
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
                className="cursor-pointer inline-block px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-gray-700"
              >
                {avatarFile ? 'Change Avatar' : 'Upload Avatar'}
              </label>
              {(avatarFile || avatarPreview) && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
          <p className="text-xs text-gray-500">
            Upload a PNG, JPG, GIF, or WEBP image (max 2MB)
          </p>
        </div>

        <InputField
          label="Email"
          type="email"
          value={user?.email || ''}
          disabled
        />
        <InputField
          label="Display Name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
        <InputField
          label="Phone Number"
          type="tel"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder="Optional"
        />
        {error && <p className="text-red-500 text-sm">{error}</p>}
        {success && (
          <p className="text-green-500 text-sm">Profile updated successfully!</p>
        )}
        <Button type="button" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  )
}

