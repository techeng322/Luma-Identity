import Link from 'next/link'
import { AnimatedBackground } from '@/shared/UI/AnimatedBackground'
import { Header } from '@/components/Header'

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col relative bg-[#0a0a0a]">
      <AnimatedBackground />
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-6 py-20 relative z-10">
        <Link href="/" className="text-cyan-400 hover:text-cyan-300 mb-8 inline-block transition-colors">
          ← Back to Home
        </Link>
        <div className="space-y-2 mb-12">
          <h1 className="text-5xl font-bold gradient-text tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-neutral-400 text-lg">
            Your privacy and data security are our top priorities
          </p>
        </div>
        <div className="space-y-8">
          <section className="card p-6">
            <h2 className="text-2xl font-semibold mb-4 gradient-text">1. Information We Collect</h2>
            <p className="text-neutral-300 leading-relaxed">
              We collect information that you provide directly to us, such as when you create an
              account, subscribe to our newsletter, or contact us.
            </p>
          </section>
          <section className="card p-6">
            <h2 className="text-2xl font-semibold mb-4 gradient-text">2. How We Use Your Information</h2>
            <p className="text-neutral-300 leading-relaxed">
              We use the information we collect to provide, maintain, and improve our services, to
              process transactions, and to communicate with you.
            </p>
          </section>
          <section className="card p-6">
            <h2 className="text-2xl font-semibold mb-4 gradient-text">3. Information Sharing</h2>
            <p className="text-neutral-300 leading-relaxed">
              We do not sell, trade, or otherwise transfer your personal information to third
              parties without your consent, except as described in this policy.
            </p>
          </section>
          <section className="card p-6">
            <h2 className="text-2xl font-semibold mb-4 gradient-text">4. Data Security</h2>
            <p className="text-neutral-300 leading-relaxed">
              We implement appropriate security measures to protect your personal information against
              unauthorized access, alteration, disclosure, or destruction.
            </p>
          </section>
        </div>
      </main>
    </div>
  )
}

