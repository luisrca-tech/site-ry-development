import { SmoothScroll } from '@/components/naranja/SmoothScroll'
import { Hero } from '@/components/site/investors/hero/Hero'
import { Fullimg } from '@/components/site/investors/fullimg/Fullimg'
import { Band } from '@/components/site/investors/band/Band'
import { Inv } from '@/components/site/investors/inv/Inv'
import { Xs } from '@/components/site/investors/xs/Xs'
import { Xs2 } from '@/components/site/investors/xs-2/Xs2'
import { Xs3 } from '@/components/site/investors/xs-3/Xs3'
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
          <Inv />
          <Fullimg />
          <Band />
          <Xs2 />
          <Xs3 />
          <Footer />
        </div>
      </div>
      <SmoothScroll />
    </div>
  )
}
