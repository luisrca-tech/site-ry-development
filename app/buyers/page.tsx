import { SmoothScroll } from '@/components/naranja/SmoothScroll'
import { Hero } from '@/components/site/buyers/hero/Hero'
import { Footer } from '@/components/site/layout/footer/Footer'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/buyers')

export default function Buyers() {
  return (
    <div className="wrap">
      <div className="page">
        <div className="pg on" id="home-3" data-page="buyers" data-fx="3">
          <Hero />
          <Footer />
        </div>
      </div>
      <SmoothScroll />
    </div>
  )
}
