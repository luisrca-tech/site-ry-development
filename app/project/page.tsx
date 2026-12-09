import { SmoothScroll } from '@/components/naranja/SmoothScroll'
import { Hero } from '@/components/site/project/hero/Hero'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/project')

export default function Project() {
  return (
    <div className="wrap">
      <div className="page">
        <div className="pg on" id="home-3" data-page="project" data-fx="3">
          <Hero />
        </div>
      </div>
      <SmoothScroll />
    </div>
  )
}
