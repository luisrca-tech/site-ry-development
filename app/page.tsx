import { SmoothScroll } from '@/components/naranja/SmoothScroll'
import { Band } from '@/components/site/home/band/Band'
import { Cta } from '@/components/site/home/cta/Cta'
import { Fullimg } from '@/components/site/home/fullimg/Fullimg'
import { Hero } from '@/components/site/home/hero/Hero'
import { Stack } from '@/components/site/home/stack/Stack'
import { Why } from '@/components/site/home/why/Why'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/')

export default function Home() {
  return (
    <div className="wrap">
      <div className="page">
        <div className="pg on" id="home-3" data-fx="3">
          <Hero />
          <Why />
          <Stack />
          <Band />
          <Fullimg />
          <Cta />
        </div>
      </div>
      <SmoothScroll />
    </div>
  )
}
