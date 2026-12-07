import { SmoothScroll } from '@/components/naranja/SmoothScroll'
import { Hero } from '@/components/site/home/hero/Hero'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/')

export default function Home() {
  return (
    <div className="wrap">
      <div className="page">
        <div className="pg on" id="home-3" data-fx="3">
          <Hero />
        </div>
      </div>
      <SmoothScroll />
    </div>
  )
}
