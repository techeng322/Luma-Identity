import Link from 'next/link'

export function BottomSection() {
  return (
    <section className="min-h-20 md:h-24 py-4 md:py-0 px-4 md:px-6 bg-transparent relative z-10 border-t border-gray-300">
      <div className="max-w-7xl mx-auto h-full">
        <div className="flex flex-col md:flex-row items-center justify-center md:justify-between h-full gap-3 md:gap-4">
          <div className="flex gap-4 md:gap-6 text-xs md:text-sm text-gray-600">
            <Link href="/terms" className="hover:text-blue-600 transition-colors">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-blue-600 transition-colors">
              Privacy
            </Link>
          </div>
          <p className="text-xs text-gray-500 text-center md:text-left">
            © 2025 Luma Identity. All rights reserved.
          </p>
        </div>
      </div>
    </section>
  )
}

