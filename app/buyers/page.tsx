import { SmoothScroll } from '@/components/naranja/SmoothScroll'
import { Hero } from '@/components/site/buyers/hero/Hero'
import { Fullimg } from '@/components/site/buyers/fullimg/Fullimg'
import { Pil3 } from '@/components/site/buyers/pil3/Pil3'
import { Xs2 } from '@/components/site/buyers/xs-2/Xs2'
import { Xpt } from '@/components/site/buyers/xpt/Xpt'
import { Xs } from '@/components/site/buyers/xs/Xs'
import { Xpt2 } from '@/components/site/buyers/xpt-2/Xpt2'
import { Xs3 } from '@/components/site/buyers/xs-3/Xs3'
import { Look2 } from '@/components/site/buyers/look2/Look2'
import { Band } from '@/components/site/buyers/band/Band'
import { Footer } from '@/components/site/layout/footer/Footer'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/buyers')

export default function Buyers() {
  return (
    <div className="wrap">
      <div className="page">
        <div className="pg on" id="home-3" data-page="buyers" data-fx="3">
          <Hero />
          <Xs />
          <Pil3 />
          <Fullimg />
          <Xs2 />
          <Xpt />
          <Band />
          <Xs3 />
          <Xpt2 />
          <Look2 />
          <Footer />
        </div>
      </div>
      <SmoothScroll />
    </div>
  )
}
