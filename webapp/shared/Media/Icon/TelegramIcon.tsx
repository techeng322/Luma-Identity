interface TelegramIconProps {
  className?: string
}

export function TelegramIcon({ className }: TelegramIconProps = {}) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161l-1.83 8.725c-.138.625-.537.778-1.084.481l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295-.002 0-.003 0-.005 0l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.12l-6.87 4.326-2.96-.924c-.64-.203-.658-.64-.135-.954l11.566-4.458c.538-.196 1.006.128.832.941z"/>
    </svg>
  )
}

