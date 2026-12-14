import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { PackageFeatures } from '../components/PackageCard.jsx'
import { toProjectTile } from '../data/projects.js'
import {
  ADD_ONS,
  PAYMENT_TERMS,
  formatProductPrice,
} from '../data/products.js'
import { ADMIN_WA_DISPLAY, waLink } from '../data/brand.js'
import { DEFAULT_SETTINGS } from '../data/defaults.js'
import useReveal from '../hooks/useReveal.js'
import usePageTitle from '../hooks/usePageTitle.js'

// Beranda bergaya editorial: hero lengket dengan slide bergulir, dokumentasi,
// tiga booth, empat paket, alur pemesanan, dan CTA. Checkout tetap di /paket.
const BOOTH_SLUGS = ['photobooth', 'hellobooth', 'videobooth-360']

const BOOTH_LINES = {
  photobooth: 'Cetak langsung, tamu pulang membawa foto.',
  hellobooth: 'Konsep telephone yang bikin tamu betah berpose.',
  'videobooth-360': 'Video 360 yang siap dibagikan di tempat.',
}

const BOOTH_TONES = ['lime', 'bone', 'violet']

const STEPS = [
  {
    title: 'Pilih konsep booth.',
    text: 'Pilih Photobooth, Hellobooth, Videobooth 360, atau bundling untuk resepsi Anda.',
  },
  {
    title: 'Atur detail wedding.',
    text: 'Isi tanggal, lokasi, dan durasi acara. Tambahkan layanan ekstra bila dibutuhkan.',
  },
  {
    title: 'Konfirmasi booking.',
    text: 'Tanggal terkonfirmasi setelah DP 30% dibayar. Pelunasan dilakukan H-3.',
  },
  {
    title: 'Nikmati hari wedding.',
    text: 'Tim menyiapkan booth sesuai jadwal dan membantu tamu sepanjang sesi resepsi.',
  },
]

function WorkCard({ project, number, variant }) {
  if (!project) return null

  return (
    <article className={`wf-card wf-card--${variant} wf-reveal`}>
      <Link to={`/proyek/${project.id}`} aria-label={`Lihat Acara ${project.name}`}>
        <span className="wf-card__img">
          <img src={project.image} alt={`${project.name} — ${project.tagline}`} loading="lazy" />
        </span>
        <span className="wf-card__meta">
          <span className="wf-card__name">{project.name}</span>
          <em>({String(number).padStart(2, '0')})</em>
        </span>
        <span className="wf-card__sub">{project.tagline}</span>
        <span className="wf-card__tags">
          <i>{project.category}</i>
          <i>{project.year}</i>
        </span>
      </Link>
    </article>
  )
}

function PackageTile({ product }) {
  return (
    <article className="wf-package wf-reveal" id={product.id}>
      <div className="wf-package__img">
        <img src={product.image} alt={`${product.name} — ${product.tagline}`} loading="lazy" />
      </div>
      <div className="wf-package__body">
        <p className="wf-lbl">{product.eyebrow}</p>
        <h3>{product.name}</h3>
        <p className="wf-package__desc">{product.description}</p>
        <PackageFeatures items={(product.features ?? []).slice(0, 4)} name={product.name} />
        <div className="wf-package__foot">
          <strong>{formatProductPrice(product)}</strong>
          <Link className="wf-btn wf-btn--ink wf-btn--sm" to={`/paket#${product.id}`}>
            Pilih paket <i aria-hidden="true">→</i>
          </Link>
        </div>
      </div>
    </article>
  )
}

export default function Home() {
  const { products, projects, categories, settings } = useStore()
  const heroRef = useRef(null)
  const barRef = useRef(null)
  const slidesRef = useRef([])
  const [activeSlide, setActiveSlide] = useState(0)

  useReveal()
  usePageTitle('Beranda')

  const booths = BOOTH_SLUGS.map((slug) =>
    categories.find((category) => category.slug === slug),
  ).filter(Boolean)

  const productById = (id) => products.find((product) => product.id === id)

  // Reel sepenuhnya diatur dari Pengaturan, bukan dari paket/kategori.
  const heroSlides = (
    Array.isArray(settings.heroSlides) ? settings.heroSlides : DEFAULT_SETTINGS.heroSlides
  ).filter((slide) => slide?.image || slide?.video)
  const heroKey = heroSlides
    .map((slide) => `${slide.id ?? ''}:${slide.image ?? ''}:${slide.video ?? ''}`)
    .join('|')

  const work = projects.map(toProjectTile)

  const occasions = [
    {
      title: 'Wedding & lamaran',
      text: 'Foto bersama tamu, cetak langsung, dan video 360 yang dibagikan ke grup undangan.',
      slug: 'photobooth',
      image: booths[0]?.image,
    },
    {
      title: 'Acara keluarga',
      text: 'Syukuran, ulang tahun, dan anniversary terasa lebih hangat dengan booth di tengah acara.',
      slug: 'hellobooth',
      image: booths[1]?.image,
    },
    {
      title: 'Gathering kantor',
      text: 'Hellobooth jadi ice breaker, photobooth jadi goodie bag, videobooth jadi pusat perhatian.',
      slug: 'videobooth-360',
      image: booths[2]?.image,
    },
  ].filter((row) => row.image)

  useEffect(() => {
    const section = heroRef.current
    if (!section) return undefined

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || heroSlides.length === 0) return undefined

    let frame = 0
    let shown = 0
    let target = 0
    const metrics = { top: 0, scrollable: 1, targetScale: 1, shiftEnd: 0 }
    const clamp01 = (value) => Math.min(1, Math.max(0, value))
    const easeInOut = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    const smooth = (t) => t * t * (3 - 2 * t)
    const readTarget = () => clamp01((window.scrollY - metrics.top) / metrics.scrollable)

    // Layout dibaca sekali saat mount/resize, bukan pada setiap frame scroll.
    const measure = () => {
      metrics.top = section.getBoundingClientRect().top + window.scrollY
      metrics.scrollable = Math.max(1, section.offsetHeight - window.innerHeight)

      const vw = window.innerWidth
      const vh = window.innerHeight
      const widthRatio = vw <= 560 ? 0.92 : vw <= 900 ? 0.88 : 0.62
      const topRatio = vw <= 560 ? 0.58 : vw <= 900 ? 0.57 : 0.69
      const startWidth = Math.min(vw * widthRatio, vh * 0.96)
      const startHeight = startWidth * (9 / 16)
      const startTop = vh * topRatio

      metrics.targetScale = Math.max(vw / startWidth, vh / startHeight) * 1.005
      metrics.shiftEnd = vh / 2 - (startTop + startHeight / 2)
      target = readTarget()
    }

    const render = (progress) => {
      // Ekspansi lebih awal dan lebih berasa, tapi masih mulus di awal/akhir.
      const expand = easeInOut(clamp01((progress - 0.06) / 0.24))
      const head = smooth(clamp01((progress - 0.04) / 0.18))
      const ui = clamp01((progress - 0.04) / 0.05)
      // Slide berganti sejak awal scroll supaya gambar terlihat berubah;
      // ekspansi penuh tetap selesai lebih dulu di ~30%.
      const position =
        clamp01((progress - 0.03) / 0.97) * Math.max(0, heroSlides.length - 1)
      const next = Math.min(heroSlides.length - 1, Math.round(position))
      setActiveSlide((value) => (value === next ? value : next))

      section.style.setProperty('--expand', expand.toFixed(3))
      section.style.setProperty('--head-progress', head.toFixed(3))
      section.style.setProperty('--ui-progress', ui.toFixed(3))
      section.style.setProperty(
        '--reel-scale',
        (1 + (metrics.targetScale - 1) * expand).toFixed(3),
      )
      section.style.setProperty('--reel-shift', `${(metrics.shiftEnd * expand).toFixed(1)}px`)
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress.toFixed(3)})`

      slidesRef.current.slice(0, heroSlides.length).forEach((node, index) => {
        if (!node) return
        const weight = 1 - smooth(Math.min(1, Math.abs(position - index)))
        node.style.opacity = weight.toFixed(3)
        node.style.transform = `scale(${(1 + weight * 0.08).toFixed(3)})`
      })
    }

    // Nilai yang ditampilkan mengejar posisi scroll, sehingga transisi tetap
    // halus walau pengguna menggulir cepat atau barrel mouse meloncat.
    const tick = () => {
      frame = 0
      target = readTarget()
      const delta = target - shown
      if (Math.abs(delta) < 0.0004) {
        if (shown !== target) {
          shown = target
          render(shown)
        }
        return
      }
      shown += delta * 0.22
      render(shown)
      if (!frame) frame = window.requestAnimationFrame(tick)
    }

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(tick)
    }
    const onResize = () => {
      measure()
      onScroll()
    }

    measure()
    shown = target
    render(shown)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      section.style.removeProperty('--expand')
      section.style.removeProperty('--head-progress')
      section.style.removeProperty('--ui-progress')
      section.style.removeProperty('--reel-scale')
      section.style.removeProperty('--reel-shift')
    }
  }, [heroKey])

  useEffect(() => {
    slidesRef.current.slice(0, heroSlides.length).forEach((node, index) => {
      if (!node || node.tagName !== 'VIDEO') return
      if (index === activeSlide) node.play?.().catch(() => {})
      else node.pause?.()
    })
  }, [activeSlide, heroKey, heroSlides.length])

  return (
    <div className="wf-home">
      <section className="wf-hero" ref={heroRef} aria-labelledby="wf-hero-title">
        <div className="wf-hero__stick">
          <div className="wf-hero__head">
            <p className="wf-eyebrow">
              <span className="wf-dot" aria-hidden="true" />
              Wedding photobooth · Waktu Foto
            </p>
            <h1 className="wf-hero__title" id="wf-hero-title">
              <span className="wf-line-mask">
                <span>Photobooth wedding.</span>
              </span>
              <span className="wf-line-mask">
                <span>Foto dicetak langsung.</span>
              </span>
              <span className="wf-line-mask">
                <span>Untuk setiap tamu.</span>
              </span>
            </h1>
            <div className="wf-hero__cta">
              <Link className="wf-btn wf-btn--ink" to="/paket#paket-photobooth">
                Pilih paket Photobooth <i aria-hidden="true">→</i>
              </Link>
              <span className="wf-hero__note">
                Operator &amp; asisten · Unlimited print · Frame foto wedding
              </span>
            </div>
          </div>

          <Link
            className="wf-reel"
            to={heroSlides[activeSlide]?.to ?? '/kategori'}
            aria-label={`Lihat keterangan ${heroSlides[activeSlide]?.label ?? 'booth'}`}
          >
            <div className="wf-reel__frames">
              {heroSlides.map((slide, index) => {
                const shared = {
                  key: slide.id ?? `${slide.label}-${index}`,
                  ref: (node) => {
                    slidesRef.current[index] = node
                  },
                  style: { opacity: index === 0 ? 1 : 0 },
                }
                const { key, ...mediaProps } = shared
                return slide.video ? (
                  <video
                    key={key}
                    {...mediaProps}
                    src={slide.video}
                    poster={slide.image || undefined}
                    muted
                    loop
                    playsInline
                    autoPlay
                    preload="metadata"
                    aria-label={`${slide.label} saat acara`}
                  />
                ) : (
                  <img
                    key={key}
                    {...mediaProps}
                    src={slide.image}
                    alt={`${slide.label} saat acara`}
                    fetchpriority={index === 0 ? 'high' : 'auto'}
                    loading={index === 0 ? 'eager' : 'lazy'}
                  />
                )
              })}
            </div>
            <div className="wf-reel__ui">
              <span className="wf-reel__tag">{heroSlides[activeSlide]?.label ?? 'Booth'}</span>
              <span className="wf-reel__count">
                {String(activeSlide + 1).padStart(2, '0')} / {String(heroSlides.length).padStart(2, '0')}
              </span>
              <span className="wf-reel__bar" aria-hidden="true">
                <i ref={barRef} />
              </span>
            </div>
          </Link>
        </div>
      </section>

      <section className="wf-about" aria-labelledby="wf-about-title">
        <p className="wf-lbl wf-reveal">Wedding Photobooth</p>
        <h2 className="wf-about__text" id="wf-about-title">
          <span className="wf-line-mask wf-reveal">
            <span>Tamu berpose di resepsi.</span>
          </span>
          <span className="wf-line-mask wf-reveal">
            <span>Foto dicetak langsung untuk dibawa pulang.</span>
          </span>
        </h2>
        <p className="wf-about__note wf-reveal">
          Operator &amp; asisten · Cetak tanpa batas · Template &amp; frame sesuai tema
        </p>
      </section>

      <section className="wf-work" aria-labelledby="wf-work-title">
        <div className="wf-sech wf-reveal">
          <h2 className="wf-h2" id="wf-work-title">
            Dokumentasi pilihan.
          </h2>
          <Link className="wf-btn wf-btn--line" to="/proyek">
            Semua Acara <i aria-hidden="true">→</i>
          </Link>
        </div>
        <div className="wf-cards">
          {Array.from({ length: Math.ceil(work.length / 2) }, (_, pairIndex) => (
            <div className="wf-pair" key={pairIndex}>
              {work.slice(pairIndex * 2, pairIndex * 2 + 2).map((project, cardIndex) => {
                const number = pairIndex * 2 + cardIndex + 1
                const variant = number % 2 === 1 ? 'l' : 's'

                if (pairIndex % 2 === 1) {
                  return (
                    <WorkCard
                      project={project}
                      number={number}
                      variant={variant === 'l' ? 's' : 'l'}
                      key={project.id}
                    />
                  )
                }

                return (
                  <WorkCard
                    project={project}
                    number={number}
                    variant={variant}
                    key={project.id}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </section>

      <section className="wf-services" aria-labelledby="wf-services-title">
        <h2 className="wf-services__title wf-reveal" id="wf-services-title">
          Photobooth, Hellobooth,
          <br />
          dan Videobooth 360.
        </h2>
        <div className="wf-stack">
          {booths.map((booth, index) => {
            const product = productById(booth.packageIds?.[0])
            const features = product?.features ?? []

            return (
              <article
                className={`wf-svc wf-svc--${BOOTH_TONES[index] ?? 'bone'}`}
                style={{ '--i': index, '--n': booths.length }}
                key={booth.slug}
              >
                <header className="wf-svc__head">
                  <h3>{booth.label}</h3>
                  <p className="wf-svc__line">{BOOTH_LINES[booth.slug]}</p>
                </header>
                <div className="wf-svc__foot">
                  <p className="wf-svc__body">{booth.description}</p>
                  <dl className="wf-svc__spec">
                    <div>
                      <dt>Durasi</dt>
                      <dd>Max 3 hours</dd>
                    </div>
                    <div>
                      <dt>Termasuk</dt>
                      <dd>{features.slice(0, 3).join(' · ') || booth.points?.[0]?.title}</dd>
                    </div>
                    <div>
                      <dt>Pembayaran</dt>
                      <dd>{PAYMENT_TERMS.join(' · ')}</dd>
                    </div>
                  </dl>
                  <Link className="wf-btn wf-btn--ink" to={`/kategori/${booth.slug}`}>
                    Baca keterangan <i aria-hidden="true">→</i>
                  </Link>
                </div>
                <div className="wf-svc__fig">
                  <img src={booth.gallery?.[0] ?? booth.image} alt={`${booth.label} saat acara`} loading="lazy" />
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="wf-packages" aria-labelledby="wf-packages-title">
        <div className="wf-sech wf-reveal">
          <h2 className="wf-h2" id="wf-packages-title">
            {products.length} paket wedding, satu checkout.
          </h2>
          <Link className="wf-btn wf-btn--line" to="/paket">
            Buka halaman paket <i aria-hidden="true">→</i>
          </Link>
        </div>
        <div className="wf-package-grid">
          {products.map((product) => (
            <PackageTile key={product.id} product={product} />
          ))}
        </div>
        <div className="wf-terms wf-reveal">
          <div>
            <p className="wf-lbl">Ketentuan pembayaran</p>
            <p>{PAYMENT_TERMS.join(' · ')}</p>
          </div>
          <div>
            <p className="wf-lbl">Layanan tambahan</p>
            <p>
              {ADD_ONS[0]?.label} — {ADD_ONS[0]?.detail}
            </p>
          </div>
          <Link className="wf-btn wf-btn--ink" to="/paket">
            Pilih paket <i aria-hidden="true">→</i>
          </Link>
        </div>
      </section>

      <section className="wf-process" aria-labelledby="wf-process-title">
        <div className="wf-process__inner">
          <div className="wf-process__head wf-reveal">
            <p className="wf-lbl">Cara kami bekerja</p>
            <h2 className="wf-h2" id="wf-process-title">
              Booking booth.
              <br />
              <span>Kami siapkan untuk wedding.</span>
            </h2>
          </div>
          <ol className="wf-steps">
            {STEPS.map((step, index) => (
              <li className="wf-step wf-reveal" key={step.title}>
                <h3>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  {step.title}
                </h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wf-words" aria-labelledby="wf-words-title">
        <div className="wf-words__head wf-reveal">
          <div>
            <p className="wf-lbl">Wedding photobooth</p>
            <h2 className="wf-h2" id="wf-words-title">
              Operator bantu tamu.
              <br />
              <span>Foto siap dibawa pulang.</span>
            </h2>
          </div>
          <div className="wf-score">
            <span className="wf-score__num">{booths.length}</span>
            <span className="wf-score__label">pilihan suasana booth</span>
          </div>
        </div>
        <ul className="wf-jrows">
          {occasions.map((row, index) => (
            <li className="wf-jrow wf-reveal" key={row.title}>
              <Link to={`/kategori/${row.slug}`}>
                <span className="wf-jrow__img">
                  <img src={row.image} alt={`${row.title} dengan booth Waktu Foto`} loading="lazy" />
                </span>
                <span className="wf-jrow__body">
                  <span className="wf-jrow__meta">Acara · {String(index + 1).padStart(2, '0')}</span>
                  <span className="wf-jrow__title">{row.title}</span>
                </span>
                <span className="wf-jrow__sum">{row.text}</span>
                <span className="wf-jrow__more" aria-hidden="true">
                  Baca keterangan <i>→</i>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wf-cta" id="kontak">
        <p className="wf-lbl wf-reveal">Mulai pesan</p>
        <h2 className="wf-cta__title">
          <span className="wf-line-mask wf-reveal">
            <span>Acara Anda,</span>
          </span>
          <span className="wf-line-mask wf-reveal">
            <span>dalam bingkai.</span>
          </span>
        </h2>
        <p className="wf-cta__sub wf-reveal">
          Pilih paket, isi detail acara, dan checkout langsung. DP 30%, pelunasan H-3, Add Ons
          tersedia di halaman paket.
        </p>
        <div className="wf-cta__btns wf-reveal">
          <Link className="wf-btn wf-btn--ink wf-btn--big" to="/paket">
            Pilih paket <i aria-hidden="true">→</i>
          </Link>
          <a
            className="wf-cta__mail"
            href={waLink('Halo Waktu Foto, saya ingin bertanya soal Photobooth, Hellobooth, atau Videobooth 360.')}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp {ADMIN_WA_DISPLAY}
          </a>
        </div>
      </section>
    </div>
  )
}
