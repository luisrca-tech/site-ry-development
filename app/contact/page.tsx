import { SmoothScroll } from '@/components/naranja/SmoothScroll'
import { Hero } from '@/components/site/contact/hero/Hero'
import { Footer } from '@/components/site/layout/footer/Footer'
import { Xs } from '@/components/site/contact/xs/Xs'
import { Xs2 } from '@/components/site/contact/xs-2/Xs2'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/contact')

export default function Contact() {
  return (
    <div className="wrap">
      <div className="page">
        <div className="pg on" id="home-3" data-page="contact" data-fx="3">
          <Hero />
          <Xs />
          <Xs2 />
          <Footer />
        </div>
      </div>
      <SmoothScroll />
    </div>
  )
}
