import { SmoothScroll } from '@/components/naranja/SmoothScroll'
import { Hero } from '@/components/site/portfolio/hero/Hero'
import { Rel3 } from '@/components/site/portfolio/rel3/Rel3'
import { Xs2 } from '@/components/site/portfolio/xs-2/Xs2'
import { Numbers } from '@/components/site/portfolio/numbers/Numbers'
import { Look2 } from '@/components/site/portfolio/look2/Look2'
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
          <Rel3 />
          <Xs2 />
          <Look2 />
          <Footer />
        </div>
      </div>
      <SmoothScroll />
    </div>
  )
}
