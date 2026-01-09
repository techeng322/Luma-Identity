import Link from 'next/link'
import { AnimatedBackground } from '@/shared/UI/AnimatedBackground'
import { Header } from '@/components/Header'

export default function TermsPage() {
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
            Terms of Service
          </h1>
          <p className="text-neutral-400 text-lg">
            Please read these terms carefully before using our service
          </p>
        </div>
        <div className="space-y-8">
          <section className="card p-6">
            <h2 className="text-2xl font-semibold mb-4 gradient-text">1. Acceptance of Terms</h2>
            <p className="text-neutral-300 leading-relaxed">
              By accessing and using this website, you accept and agree to be bound by the terms
              and provision of this agreement.
            </p>
          </section>
          <section className="card p-6">
            <h2 className="text-2xl font-semibold mb-4 gradient-text">2. Use License</h2>
            <p className="text-neutral-300 leading-relaxed">
              Permission is granted to temporarily access the materials on our website for personal,
              non-commercial transitory viewing only.
            </p>
          </section>
          <section className="card p-6">
            <h2 className="text-2xl font-semibold mb-4 gradient-text">3. Disclaimer</h2>
            <p className="text-neutral-300 leading-relaxed">
              The materials on our website are provided on an 'as is' basis. We make no warranties,
              expressed or implied, and hereby disclaim and negate all other warranties.
            </p>
          </section>
          <section className="card p-6">
            <h2 className="text-2xl font-semibold mb-4 gradient-text">4. Limitations</h2>
            <p className="text-neutral-300 leading-relaxed">
              In no event shall we or our suppliers be liable for any damages arising out of the use
              or inability to use the materials on our website.
            </p>
          </section>
        </div>
      </main>
    </div>
  )
}

