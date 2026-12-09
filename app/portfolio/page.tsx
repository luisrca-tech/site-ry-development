import { SmoothScroll } from '@/components/naranja/SmoothScroll'
import { Hero } from '@/components/site/portfolio/hero/Hero'
import { Featured } from '@/components/site/portfolio/featured/Featured'
import { Gallery } from '@/components/site/portfolio/gallery/Gallery'
import { Numbers } from '@/components/site/portfolio/numbers/Numbers'
import { Cta } from '@/components/site/portfolio/cta/Cta'
import { Footer } from '@/components/site/layout/footer/Footer'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/portfolio')

export default function Portfolio() {
  return (
    <div className="wrap">
      <div className="page">
        <div className="pg on" id="home-3" data-page="portfolio" data-fx="3">
          <Hero />
          <Numbers />
          <Featured />
          <Gallery />
          <Cta />
          <Footer />
        </div>
      </div>
      <SmoothScroll />
    </div>
  )
}
