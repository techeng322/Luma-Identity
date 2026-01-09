import Link from 'next/link'

export function BottomSection() {
  return (
    <section className="h-24 px-6 bg-transparent relative z-10 border-t border-neutral-800/50">
      <div className="max-w-7xl mx-auto h-full">
        <div className="flex flex-col md:flex-row items-center justify-between h-full gap-4">
          <div className="flex gap-6 text-sm text-neutral-400">
            <Link href="/terms" className="hover:text-cyan-400 transition-colors">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-cyan-400 transition-colors">
              Privacy
            </Link>
          </div>
          <p className="text-xs text-neutral-500">
            © 2025 Luma Identity. All rights reserved.
          </p>
        </div>
      </div>
    </section>
  )
}

