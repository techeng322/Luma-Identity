'use client'

import { useAuthStore } from '@/store/auth-store'
import { InputField, Button } from '@/shared/UI'
import { useState, useEffect } from 'react'
import { updateProfile } from '@/lib/api/users'

export default function SettingsPage() {
  const { user, setUser } = useAuthStore()
  const [displayName, setDisplayName] = useState(user?.display_name || '')
  const [phoneNumber, setPhoneNumber] = useState(user?.phone_number || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (user) {
      setDisplayName(user.display_name || '')
      setPhoneNumber(user.phone_number || '')
    }
  }, [user])

  const handleSave = async () => {
    if (!displayName.trim()) {
      setError('Display name is required')
      return
    }

    setSaving(true)
    setError(null)
    setSuccess(false)

    try {
      const updateData: { display_name: string; phone_number?: string | null } = {
        display_name: displayName.trim(),
      }
      
      // Include phone_number - send null if empty to clear it
      if (phoneNumber.trim()) {
        updateData.phone_number = phoneNumber.trim()
      } else {
        updateData.phone_number = null
      }

      const updatedUser = await updateProfile(updateData)
      setUser(updatedUser)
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
        <p className="text-neutral-400">
          Manage your account and preferences
        </p>
      </div>
      <div className="card p-8 space-y-6">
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

