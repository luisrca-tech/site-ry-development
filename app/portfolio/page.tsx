import { SmoothScroll } from '@/components/naranja/SmoothScroll'
import { Hero } from '@/components/site/portfolio/hero/Hero'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/portfolio')

export default function Portfolio() {
  return (
    <div className="wrap">
      <div className="page">
        <div className="pg on" id="home-3" data-page="portfolio" data-fx="3">
          <Hero />
        </div>
      </div>
      <SmoothScroll />
    </div>
  )
}
