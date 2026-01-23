import { Header } from '@/components/Header'
import { Hero } from '@/components/Hero'
import { Features } from '@/components/Features'
import { HowItWorks } from '@/components/HowItWorks'
import { Benefits } from '@/components/Benefits'
import { CTA } from '@/components/CTA'
import { BottomSection } from '@/components/BottomSection'
import { AnimatedBackground } from '@/shared/UI/AnimatedBackground'
import { Cursor } from '@/components/Cursor'
import { ClickRipple } from '@/components/ClickRipple'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col overflow-x-hidden relative">
      {/* <AnimatedBackground /> */}
      <Cursor />
      <ClickRipple />
      <Header />
      <div>
        <Hero />
        <Features />
        <HowItWorks />
        <Benefits />
        <CTA />
        <BottomSection />
      </div>
    </main>
  )
}

