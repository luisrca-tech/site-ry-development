import { SmoothScroll } from '@/components/naranja/SmoothScroll'
import { Hero } from '@/components/site/project/hero/Hero'
import { Footer } from '@/components/site/layout/footer/Footer'
import { Look2 } from '@/components/site/project/look2/Look2'
import { Pjimg } from '@/components/site/project/pjimg/Pjimg'
import { Pjg } from '@/components/site/project/pjg/Pjg'
import { Xs } from '@/components/site/project/xs/Xs'
import { Xs2 } from '@/components/site/project/xs-2/Xs2'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/project')

export default function Project() {
  return (
    <div className="wrap">
      <div className="page">
        <div className="pg on" id="home-3" data-page="project" data-fx="3">
          <Hero />
          <Pjimg />
          <Xs />
          <Pjg />
          <Xs2 />
          <Look2 />
          <Footer />
        </div>
      </div>
      <SmoothScroll />
    </div>
  )
}
