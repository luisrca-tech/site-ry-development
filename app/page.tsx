import { SmoothScroll } from '@/components/naranja/SmoothScroll'
import { Band } from '@/components/site/home/band/Band'
import { Build } from '@/components/site/home/build/Build'
import { Cta } from '@/components/site/home/cta/Cta'
import { Fullimg } from '@/components/site/home/fullimg/Fullimg'
import { Hero } from '@/components/site/home/hero/Hero'
import { Investors } from '@/components/site/home/investors/Investors'
import { Stack } from '@/components/site/home/stack/Stack'
import { Why } from '@/components/site/home/why/Why'
import { Footer } from '@/components/site/layout/footer/Footer'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/')

export default function Home() {
  return (
    <div className="wrap">
      <div className="page">
        <div className="pg on" id="home-3" data-page="home" data-fx="3">
          <Hero />
          <Why />
          <Stack />
          <Band />
          <Cta />
          <Fullimg />
          <Investors />
          <Build />
          <Footer />
        </div>
      </div>
      <SmoothScroll />
    </div>
  )
}
