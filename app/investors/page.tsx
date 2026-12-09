import { SmoothScroll } from '@/components/naranja/SmoothScroll'
import { Hero } from '@/components/site/investors/hero/Hero'
import { Xs } from '@/components/site/investors/xs/Xs'
import { Footer } from '@/components/site/layout/footer/Footer'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/investors')

export default function Investors() {
  return (
    <div className="wrap">
      <div className="page">
        <div className="pg on" id="home-3" data-page="investors" data-fx="3">
          <Hero />
          <Xs />
          <Footer />
        </div>
      </div>
      <SmoothScroll />
    </div>
  )
}
