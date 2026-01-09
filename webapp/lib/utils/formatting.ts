import { format, formatDistanceToNow } from 'date-fns'

export function formatMessageTime(date: string): string {
  return format(new Date(date), 'HH:mm')
}

export function formatChatTime(date: string): string {
  const messageDate = new Date(date)
  const now = new Date()
  const diffDays = Math.floor(
    (now.getTime() - messageDate.getTime()) / (1000 * 60 * 60 * 24)
  )

  if (diffDays === 0) return format(messageDate, 'HH:mm')
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return format(messageDate, 'EEE')
  return format(messageDate, 'MMM d')
}

export function formatRelativeTime(date: string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

