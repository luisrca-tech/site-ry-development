'use client'

import Link from 'next/link'
import { type CSSProperties, type MouseEvent, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './footer.css'

const D = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
const linha = (i: number) => ({ '--i': i }) as CSSProperties

const EMAIL = 'hello@[domain TBC]'

const LINKS = [
  { href: '/', rotulo: 'Home' },
  { href: '/investors', rotulo: 'Investors' },
  { href: '/buyers', rotulo: 'Buyers' },
  { href: '/portfolio', rotulo: 'Portfolio' },
  { href: '/contact', rotulo: 'Contact' },
]

function Roll({ texto }: { texto: string }) {
  return (
    <span className="roll" aria-hidden="true">
      {Array.from(texto).map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static label, index is the stagger
        <span className="c" data-c={c} style={linha(i)} key={i}>
          {c}
        </span>
      ))}
    </span>
  )
}

const semDestino = (e: MouseEvent) => e.preventDefault()

function Ancora({ href, rotulo, className }: { href: string; rotulo: string; className: string }) {
  return (
    <Link
      className={className}
      href={href}
      data-roll=""
      aria-label={rotulo}
      onClick={href === '#' ? semDestino : undefined}
    >
      <Roll texto={rotulo} />
    </Link>
  )
}

const ANEL = [
  'M68.6895 10.6828L73.7227 4.46472L76.9949 7.11337C77.436 7.47044 77.738 7.84492 77.9009 8.23681C78.0638 8.62871 78.1028 9.02536 78.0179 9.42676C77.9379 9.82212 77.7463 10.2071 77.443 10.5818C77.1055 10.9987 76.7184 11.2855 76.2816 11.442C75.8448 11.5986 75.3955 11.61 74.9337 11.4762L74.1462 15.0996L73.0403 14.2045L73.8063 10.8487L71.649 9.10249L69.7047 11.5045L68.6895 10.6828ZM72.3387 8.25046L74.5141 10.0113C74.8404 10.2755 75.1695 10.3818 75.5012 10.3302C75.839 10.2836 76.1473 10.0881 76.4261 9.74364C76.5973 9.53214 76.7023 9.32209 76.7412 9.11347C76.7849 8.89882 76.763 8.69107 76.6755 8.49023C76.5881 8.28939 76.4325 8.09848 76.2089 7.9175L74.0335 6.15663L72.3387 8.25046Z',
  'M82.462 23.4331L85.3566 21.8723L88.0256 16.8957L88.7341 18.2095L86.6985 21.9039L86.7262 21.9553L90.9203 22.264L91.6011 23.5265L85.9765 23.0219L83.0819 24.5827L82.462 23.4331Z',
  'M90.124 46.2023L98.0089 47.5534L97.487 50.5993C97.3478 51.4115 97.0873 52.0807 96.7053 52.6068C96.3309 53.1342 95.8263 53.5013 95.1914 53.708C94.5629 53.9237 93.7927 53.9535 92.8809 53.7972C91.9767 53.6423 91.2603 53.3578 90.7318 52.9439C90.2019 52.5376 89.8445 52.0228 89.6594 51.3995C89.482 50.7775 89.463 50.0604 89.6021 49.2482L90.124 46.2023ZM91.0069 47.6787L90.7075 49.4258C90.6379 49.8319 90.6299 50.2012 90.6833 50.5338C90.7354 50.874 90.8542 51.1704 91.0397 51.423C91.2238 51.6833 91.4753 51.896 91.7941 52.0611C92.1192 52.2351 92.5154 52.3622 92.9829 52.4422L93.2243 52.4836C93.6993 52.565 94.1153 52.5771 94.4722 52.52C94.8354 52.4718 95.1471 52.3556 95.4074 52.1715C95.6664 51.995 95.8771 51.755 96.0395 51.4516C96.2006 51.1558 96.316 50.8048 96.3856 50.3987L96.6849 48.6516L91.0069 47.6787Z',
  'M86.8928 62.8552L93.6066 67.205L90.2333 72.4117L89.2937 71.8029L91.9569 67.6924L90.0876 66.4813L87.7034 70.1612L86.7639 69.5525L89.1481 65.8726L87.1222 64.56L84.4209 68.7293L83.4814 68.1205L86.8928 62.8552Z',
  'M75.97 77.5391L82.9222 82.4754L81.7577 83.2722L76.9673 79.7816C76.8826 79.7266 76.789 79.6587 76.6867 79.578C76.5844 79.4973 76.4843 79.4198 76.3863 79.3455C76.2928 79.2776 76.209 79.2172 76.1351 79.1641L76.087 79.1971C76.1096 79.2852 76.1356 79.3852 76.165 79.4969C76.1943 79.6087 76.2259 79.7237 76.2597 79.8419C76.2935 79.9601 76.325 80.0751 76.3544 80.1868L77.8983 85.9128L76.7723 86.6833L74.6995 78.4084L75.97 77.5391Z',
  'M64.1995 85.1514L65.8232 92.9847L59.7484 94.2439L59.5212 93.1477L64.3171 92.1536L63.865 89.9726L59.5716 90.8626L59.3443 89.7663L63.6378 88.8764L63.1478 86.5127L58.2834 87.521L58.0562 86.4248L64.1995 85.1514Z',
  'M48.156 88.1207L46.7725 96L45.486 95.7741L46.674 89.009L42.7459 88.3192L42.9415 87.2051L48.156 88.1207Z',
  'M30.8876 83.1895C31.5838 83.6304 32.107 84.1411 32.4571 84.7217C32.8006 85.2981 32.946 85.9332 32.8933 86.6267C32.834 87.3161 32.5568 88.0517 32.0618 88.8333C31.5627 89.6214 31.0163 90.1864 30.4226 90.5282C29.8181 90.8724 29.1819 91.0124 28.5139 90.9483C27.8394 90.88 27.154 90.6254 26.4578 90.1845C25.7485 89.7353 25.222 89.2225 24.8785 88.646C24.535 88.0696 24.3929 87.4367 24.4522 86.7472C24.5007 86.0602 24.7746 85.3227 25.2737 84.5345C25.7687 83.7529 26.3184 83.19 26.9229 82.8458C27.5208 82.4975 28.1537 82.3554 28.8216 82.4195C29.4896 82.4836 30.1783 82.7403 30.8876 83.1895ZM30.2949 84.1254C29.9336 83.8967 29.5839 83.7442 29.2457 83.668C28.9008 83.5877 28.5687 83.589 28.2493 83.672C27.9233 83.7508 27.6133 83.9134 27.3193 84.1597C27.0187 84.4019 26.7395 84.7265 26.4816 85.1338L26.3443 85.3505C26.0781 85.7709 25.8998 86.1687 25.8094 86.5439C25.7125 86.915 25.698 87.2648 25.7661 87.5931C25.8277 87.9174 25.9684 88.2182 26.1885 88.4956C26.4019 88.7688 26.6893 89.0198 27.0505 89.2485C27.4052 89.4732 27.755 89.6256 28.0998 89.7059C28.438 89.7821 28.7702 89.7808 29.0961 89.702C29.4156 89.619 29.7223 89.4543 30.0163 89.208C30.3103 88.9617 30.5904 88.6284 30.8566 88.208L30.9939 87.9913C31.2518 87.5841 31.4292 87.1949 31.5262 86.8238C31.6231 86.4527 31.6408 86.1051 31.5793 85.7808C31.5112 85.4524 31.3704 85.1516 31.157 84.8784C30.9369 84.601 30.6496 84.3501 30.2949 84.1254Z',
  'M19.2375 75.5288L12.6054 80.0023L10.3752 76.6959C10.0578 76.2254 9.88182 75.7768 9.84716 75.3501C9.81251 74.9233 9.89769 74.5283 10.1027 74.1649C10.297 73.7994 10.6035 73.4754 11.0225 73.1928C11.4414 72.9102 11.8685 72.7441 12.3038 72.6943C12.7327 72.6488 13.1428 72.7285 13.5342 72.9334C13.9212 73.1318 14.2691 73.4598 14.5778 73.9175L16.0515 76.1024L18.5071 74.446L19.2375 75.5288ZM15.1234 76.7284L13.6823 74.5918C13.4518 74.2502 13.1683 74.0523 12.8316 73.9981C12.4906 73.9374 12.1364 74.031 11.769 74.2788C11.5241 74.444 11.3461 74.625 11.2351 74.8218C11.1176 75.023 11.0681 75.2346 11.0865 75.4565C11.105 75.6785 11.1968 75.912 11.362 76.1569L12.8032 78.2935L15.1234 76.7284Z',
  'M10.4906 61.8701L2.60867 63.2387L2.25955 61.228L6.77391 58.87C6.9038 58.8001 7.05285 58.7268 7.22104 58.6503C7.38924 58.5737 7.55044 58.5024 7.70464 58.4361C7.85752 58.3622 7.99324 58.3032 8.1118 58.2589L8.09584 58.167C7.97829 58.1716 7.83576 58.1688 7.66825 58.1584C7.50075 58.148 7.32558 58.139 7.14276 58.1313C6.9586 58.1159 6.78594 58.0985 6.62477 58.0792L1.58925 57.3675L1.24612 55.3913L9.128 54.0227L9.34944 55.2981L5.02934 56.0482C4.73827 56.0987 4.43504 56.1474 4.11966 56.1943C3.80428 56.2411 3.52337 56.282 3.27693 56.3169C3.03049 56.3518 2.8728 56.3753 2.80386 56.3872L2.81982 56.4792C2.90674 56.4798 3.05892 56.4929 3.27638 56.5182C3.48484 56.5373 3.70929 56.5575 3.94972 56.5789C4.19015 56.6003 4.39928 56.6231 4.57711 56.6475L9.71451 57.4007L9.91201 58.5381L5.34069 60.9771C5.20314 61.0483 5.03944 61.128 4.84959 61.2162C4.65975 61.3044 4.46608 61.3933 4.26857 61.4828C4.07107 61.5723 3.89139 61.6509 3.72952 61.7184L3.74548 61.8103C3.92799 61.7708 4.15328 61.7277 4.42137 61.6811C4.68814 61.6269 4.95873 61.5721 5.23315 61.5165C5.49991 61.4623 5.74053 61.4166 5.955 61.3794L10.2751 60.6292L10.4906 61.8701Z',
  'M7.74967 43.8196L0 41.8348L1.53926 35.8249L2.62376 36.1026L1.40856 40.8473L3.56626 41.3999L4.65416 37.1523L5.73866 37.4301L4.65076 41.6777L6.98922 42.2766L8.22179 37.4641L9.30629 37.7419L7.74967 43.8196Z',
  'M12.1546 28.1221L5.81585 23.2419L6.58417 22.2439L12.7842 22.4108C12.8496 22.4023 12.9328 22.4026 13.0337 22.4116C13.1394 22.4145 13.2428 22.4205 13.3437 22.4295C13.4447 22.4386 13.5238 22.4504 13.5812 22.4652L13.6168 22.419C13.5244 22.3478 13.435 22.279 13.3488 22.2127C13.2625 22.1463 13.1763 22.0799 13.0901 22.0135L9.11676 18.9544L9.88508 17.9565L16.2239 22.8367L15.484 23.7977L9.20937 23.6322C9.0975 23.6246 8.95767 23.6151 8.78988 23.6036C8.61592 23.5874 8.48392 23.5741 8.39386 23.5636L8.35829 23.6098C8.44453 23.6762 8.53386 23.745 8.62626 23.8161C8.7125 23.8825 8.8049 23.9537 8.90346 24.0296L12.923 27.1242L12.1546 28.1221Z',
  'M24.5162 13.9136L21.1212 7.9293L18.8187 9.23551L18.2663 8.26179L24.0275 4.99337L24.5799 5.9671L22.2572 7.28482L25.6522 13.2692L24.5162 13.9136Z',
  'M48.7651 2.97368C48.4774 2.97456 48.2207 2.91315 47.9949 2.78945C47.7768 2.65795 47.6013 2.48356 47.4685 2.26629C47.3434 2.04121 47.2804 1.78485 47.2796 1.4972C47.2786 1.20178 47.3401 0.945034 47.4638 0.726973C47.5953 0.501115 47.7696 0.325658 47.9869 0.200605C48.212 0.0677528 48.4684 0.000887682 48.756 9.22166e-06C49.0514 -0.000892981 49.3082 0.0644052 49.5263 0.195904C49.7521 0.319604 49.9276 0.493992 50.0526 0.719067C50.1855 0.936344 50.2523 1.19269 50.2532 1.48812C50.2541 1.77577 50.1888 2.03252 50.0573 2.25838C49.9336 2.47644 49.7592 2.6519 49.5342 2.78475C49.3169 2.9098 49.0605 2.97278 48.7651 2.97368Z',
]

export function Footer() {
  const raiz = useRef<HTMLElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    const sec = raiz.current
    if (!sec) return
    const alvos = [...sec.querySelectorAll<HTMLElement>('.rv')]
    sec.querySelector('.stamp')?.classList.add('on')
    const h = titulo.current
    if (prefereMenosMovimento() || !('IntersectionObserver' in window)) {
      for (const el of alvos) el.classList.add('in')
      h?.classList.add('go', 'done')
      return
    }
    const timers: ReturnType<typeof setTimeout>[] = []
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          io.unobserve(el)
          el.classList.add('in')
          const dl = Number.parseFloat(el.style.getPropertyValue('--d')) || 0
          timers.push(
            setTimeout(() => {
              el.classList.remove('rv', 'in')
              el.style.removeProperty('--d')
            }, dl + 1700),
          )
        }
      },
      { threshold: 0 },
    )
    for (const el of alvos) io.observe(el)

    const ioTitulo = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        ioTitulo.disconnect()
        h?.classList.add('go')
        timers.push(setTimeout(() => h?.classList.add('done'), 2600))
      },
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
    )
    if (h) ioTitulo.observe(h)
    return () => {
      io.disconnect()
      ioTitulo.disconnect()
      for (const t of timers) clearTimeout(t)
    }
  }, [])

  useEffect(() => {
    const sec = raiz.current
    if (!sec) return
    const atualizar = () => {
      const vh = window.innerHeight
      const prev = sec.previousElementSibling
      const topo = prev ? prev.getBoundingClientRect().bottom : sec.getBoundingClientRect().top
      const p = Math.min(1, Math.max(0, (vh - topo) / Math.max(1, Math.min(sec.offsetHeight, vh))))
      sec.style.setProperty('--fd', (0.6 * (1 - p)).toFixed(3))
    }
    atualizar()
    window.addEventListener('scroll', atualizar, { passive: true })
    window.addEventListener('resize', atualizar)
    return () => {
      window.removeEventListener('scroll', atualizar)
      window.removeEventListener('resize', atualizar)
    }
  }, [])

  useEffect(() => {
    if (!copiado) return
    const t = setTimeout(() => setCopiado(false), 1500)
    return () => clearTimeout(t)
  }, [copiado])

  const copiar = () => {
    try {
      navigator.clipboard.writeText(EMAIL)
    } catch {}
    setCopiado(true)
  }

  return (
    <footer className="foot f3" ref={raiz}>
      <h2
        className="disp ttl rv sp"
        style={D(0)}
        ref={titulo}
      >
        <span className="ln" data-sp="1">
          <span style={linha(0)}>Homes</span>
        </span>{' '}
        <span className="ln" data-sp="1">
          <span style={linha(1)}>thought</span>
        </span>{' '}
        <span className="ln">
          <span style={linha(2)}>through.</span>
        </span>
      </h2>
      <svg
        className="stamp rv"
        role="img"
        aria-label="Ry Development"
        viewBox="0 0 98 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={D(0)}
      >
        <path
          d="M36.2528 67.1955L54.9998 26.9754H61.4771L42.7802 67.1955H36.2528Z"
          fill="#1F1202"
        />
        <g className="ring">
          {ANEL.map((d) => (
            <path d={d} fill="#1F1202" key={d.slice(0, 24)} />
          ))}
        </g>
      </svg>
      <div className="fcol c1 rv" style={D(0)}>
        <h3>Explore</h3>
        {LINKS.map((l) => (
          <Ancora className="fl" href={l.href} rotulo={l.rotulo} key={l.rotulo} />
        ))}
      </div>
      <div className="fcol c2 rv" style={D(120)}>
        <h4>Contact</h4>
        <button
          type="button"
          className={`copy fl${copiado ? ' done' : ''}`}
          data-copy={EMAIL}
          data-roll=""
          aria-label={EMAIL}
          onClick={copiar}
        >
          <Roll texto={EMAIL} />
        </button>
        <span>(201) 000-0000</span>
      </div>
      <div className="fcol c3 rv" style={D(240)}>
        <h4>Office</h4>
        <span>15 Central Ave, Suite 202</span>
        <span>Jersey City, NJ 07306</span>
      </div>
      <span className="fbot b1 rv" style={D(0)}>
        © 2026 Ry Development
      </span>
      <Ancora className="fbot b2 fl rv" href="#" rotulo="Privacy · Terms" />
      <Ancora className="fbot b3 fl rv" href="#" rotulo="Made by Okane Marketing" />
    </footer>
  )
}
