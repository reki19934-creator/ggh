// Katalog resmi Waktu Foto — layanan photobooth.
// Nilai `price` adalah rupiah penuh; semua label harga dibentuk dari angka ini.

export const HOME_IMG = '/assets/home'
export const HV_IMG = '/assets/homeview/overview'

// Contoh: 1700000 → "IDR. 1.700.000" (bukan "IDR. 1.7").
export function formatMoney(value) {
  const amount = Math.round(Number(value) || 0)
  return `IDR. ${new Intl.NumberFormat('id-ID').format(amount)}`
}

// formatPrice dipakai seluruh halaman. Harga selalu diambil dari angka `price`
// agar label kartu, keranjang, dan DP tidak bisa berbeda.
export function formatPrice(value, currency = 'IDR') {
  if (currency && typeof currency === 'object') {
    return formatPrice(currency.price, currency.currency)
  }
  if (value && typeof value === 'object') {
    return formatPrice(value.price, value.currency)
  }
  return formatMoney(value)
}

export function formatProductPrice(product) {
  return formatPrice(product?.price, product?.currency)
}

const FAM = `${HOME_IMG}/cj/fam-gallery`
const TV = `${HOME_IMG}/cj/tv-gallery`

// Gambar bundling memakai dokumentasi acara, bukan promo produk Apple.
const BUNDLE_COVER = `${FAM}/07468cfa-470x264.jpg`
const BUNDLE_IMAGE = `${FAM}/5d9f70ce-470x264.jpg`
const BUNDLE_HELLO = `${FAM}/77e9dcc1-470x264.jpg`
const BUNDLE_VIDEO = `${FAM}/b332c4a7-470x264.jpg`
const BUNDLE_GROUP = `${FAM}/c464e100-470x264.jpg`

const BASE = {
  iphone: `${HOME_IMG}/iphone-family/a/hero_iphone_family__be5jkzxszb1e`,
  macbook: `${HOME_IMG}/macbook-neo/a/hero_macbook_neo__brhaeuyu3fzm`,
  watch: `${HOME_IMG}/apple-watch-series-12/a/hero_apple_watch_series_12__n9rln7bzvwya`,
  ipad: `${HOME_IMG}/ipad/a/promo_ipad__d9p5bux2okuq`,
  airpods: `${HOME_IMG}/airpods-pro-3/a/promo_airpods_pro_3__e4755qofhnyq`,
  card: `${HOME_IMG}/apple-card/a/promo_apple_card__d8xz4kd4evwy`,
  upgrade: `${HOME_IMG}/apple-upgrade/a/promo_apple_upgrade__jvn6udm4tx2e`,
  upgradeStart: `${HOME_IMG}/apple-upgrade/a/promo_apple_upgrade_startframe__e9bf3nb054ae`,
  holiday: `${HOME_IMG}/holiday-2026/a/promo_holiday_2026_pink__cr9g3kr3ygq6`,
  homeview: `${HOME_IMG}/apple-homeview/a/promo_apple_homeview_animated__2tawhzlcoaau`,
}

const shot = (key, size = 'large') => `${BASE[key]}_${size}.jpg`

// ---------- Paket 1 — Photobooth ----------

const photoboothFeatures = [
  '1 Operator',
  '1 Asisten',
  'Unlimited Print',
  'Template',
  'Frame Photobooth',
]

const photoboothHighlights = [
  {
    title: '1 Operator.',
    text: 'Petugas menemani tamu berpose sepanjang sesi.',
    image: `${HV_IMG}/highlights/homeview__ecsonx3480eq_large.jpg`,
  },
  {
    title: '1 Asisten.',
    text: 'Asisten membantu antrean, cetak, dan kerapian booth.',
    image: `${HV_IMG}/highlights/connected__c85svrlz652e_large.jpg`,
  },
  {
    title: 'Unlimited Print.',
    text: 'Cetak foto sepuasnya selama acara berlangsung.',
    image: `${HV_IMG}/highlights/dashboard__d7v1zkoeeiwm_large.jpg`,
  },
  {
    title: 'Template.',
    text: 'Desain template disiapkan sesuai kebutuhan acara.',
    image: `${HV_IMG}/highlights/highlights_multiuser_startframe__j4m9hrlyly62_large.jpg`,
  },
  {
    title: 'Frame Photobooth.',
    text: 'Frame tersedia untuk setiap hasil foto.',
    image: `${HV_IMG}/highlights/sound_visuals__fwon9gpkimye_large.jpg`,
  },
]

const photoboothGallery = [
  { image: `${HV_IMG}/entertainment/facetime__ezjuacbus9ci_large.jpg`, caption: 'Tamu berpose bersama operator.' },
  { image: `${HV_IMG}/entertainment/entertainment_audio__b96cfwo6x17m_large.png`, caption: 'Suasana booth sepanjang acara.' },
  { image: `${HV_IMG}/cooking/cooking__20d5yu8zmpeq_large.png`, caption: 'Hasil cetak langsung jadi.' },
  { image: `${HV_IMG}/cooking/handoff__buvom1deupua_large.png`, caption: 'Unlimited print untuk semua tamu.' },
  { image: `${HV_IMG}/faces/faces_enhanced__bte4md07g7ua_large.png`, caption: 'Frame photobooth siap dibagikan.' },
  { image: `${HV_IMG}/experiences/carousel_startframe__gg8ez6d3the2_large.jpg`, caption: 'Booth jadi pusat perhatian.' },
]

// ---------- Paket 2 — Hellobooth ----------

const helloboothFeatures = ['1 Operator', 'Telephone', 'Template']

const helloboothHighlights = [
  {
    title: '1 Operator.',
    text: 'Satu petugas menemani sesi foto dari awal sampai selesai.',
    image: shot('iphone', 'largetall'),
  },
  {
    title: 'Telephone.',
    text: 'Konsep telepon unik yang membuat tamu lebih leluasa berpose.',
    image: shot('iphone', 'mediumtall'),
  },
  {
    title: 'Template.',
    text: 'Template foto disiapkan sesuai tema acara.',
    image: shot('iphone', 'medium'),
  },
]

const helloboothGallery = [
  { image: shot('iphone', 'large'), caption: 'Hellobooth saat acara berlangsung.' },
  { image: shot('iphone', 'largetall'), caption: 'Konsep telephone yang mengasyikkan.' },
  { image: shot('iphone', 'mediumtall'), caption: 'Operator membantu tamu berpose.' },
  { image: shot('iphone', 'medium'), caption: 'Template siap dipakai.' },
  { image: `${FAM}/07468cfa-470x264.jpg`, caption: 'Hasil foto favorite tamu.' },
  { image: `${FAM}/5d9f70ce-470x264.jpg`, caption: 'Momen singkat yang menyenangkan.' },
]

// ---------- Paket 3 — Videobooth 360 ----------

const videoboothFeatures = [
  'Spinner stage diameter 100 cm',
  '4 Standing Light RGB',
  'Shoot by iPhone 13',
  'Accessories (bubble gun, moneygun, sunglasses, hat, etc.)',
  'Standing barrier',
  '2 Crew',
  'Free design template & sound',
  'Barcode and Airdrop for sharing',
  'Cloud storage',
]

const videoboothHighlights = [
  {
    title: 'Spinner stage diameter 100 cm.',
    text: 'Panggung putar yang cukup luas untuk satu atau beberapa orang.',
    image: `${HV_IMG}/experiences/carousel_startframe__gg8ez6d3the2_large.jpg`,
  },
  {
    title: '4 Standing Light RGB.',
    text: 'Empat lampu berwarna membuat hasil video lebih terang dan berwarna.',
    image: `${HV_IMG}/highlights/highlights_siri_startframe__fdrc1551ddiu_large.jpg`,
  },
  {
    title: 'Shoot by iPhone 13.',
    text: 'Rekaman memakai iPhone 13 agar kualitas tetap tajam.',
    image: shot('iphone', 'medium'),
  },
  {
    title: 'Accessories.',
    text: 'Bubble gun, moneygun, sunglasses, hat, dan masih banyak lagi.',
    image: `${HV_IMG}/highlights/connected__c85svrlz652e_large.jpg`,
  },
  {
    title: '2 Crew & standing barrier.',
    text: 'Dua kru menemani sesi dan menjaga area tetap aman.',
    image: `${HV_IMG}/highlights/dashboard__d7v1zkoeeiwm_large.jpg`,
  },
  {
    title: 'Free design template & sound.',
    text: 'Template dan musik bisa dipilih tanpa biaya tambahan.',
    image: `${HV_IMG}/highlights/sound_visuals__fwon9gpkimye_large.jpg`,
  },
  {
    title: 'Barcode and Airdrop for sharing.',
    text: 'Video langsung dibagikan lewat barcode atau Airdrop.',
    image: shot('watch', 'medium'),
  },
  {
    title: 'Cloud storage.',
    text: 'Seluruh video tersimpan di cloud dan mudah diunduh.',
    image: shot('airpods', 'medium'),
  },
]

const videoboothGallery = [
  { image: `${HV_IMG}/experiences/carousel_startframe__gg8ez6d3the2_large.jpg`, caption: 'Spinner stage 100 cm saat dipakai.' },
  { image: `${HV_IMG}/highlights/highlights_siri_startframe__fdrc1551ddiu_large.jpg`, caption: 'Cahaya RGB dari empat standing light.' },
  { image: `${TV}/0fe6e0de-1250x668sr.jpg`, caption: 'Rekaman langsung dari iPhone 13.' },
  { image: `${TV}/1bbf96d4-1250x668sr.jpg`, caption: 'Aksesoris membuat video makin seru.' },
  { image: `${TV}/24ee6b2e-1250x668sr.jpg`, caption: 'Hasil siap dibagikan lewat barcode.' },
  { image: shot('airpods', 'large'), caption: 'Arsip video tersimpan di cloud.' },
]

// ---------- Paket 4 — Bundling ----------

const bundlingFeatures = ['Photobooth', 'Hellobooth', 'Videobooth 360']

const bundlingHighlights = [
  {
    title: 'Photobooth.',
    text: 'Operator, asisten, unlimited print, template, dan frame photobooth.',
    image: BUNDLE_COVER,
  },
  {
    title: 'Hellobooth.',
    text: 'Sesi foto konsep telephone dengan satu operator dan template.',
    image: BUNDLE_HELLO,
  },
  {
    title: 'Videobooth 360.',
    text: 'Spinner stage, lampu RGB, dua kru, dan video siap dibagikan.',
    image: BUNDLE_VIDEO,
  },
  {
    title: 'Satu paket, tiga pengalaman.',
    text: 'Lebih praktis daripada memesan setiap layanan terpisah.',
    image: BUNDLE_GROUP,
  },
]

const bundlingGallery = [
  { image: BUNDLE_COVER, caption: 'Tiga booth dalam satu paket.' },
  { image: BUNDLE_IMAGE, caption: 'Photobooth dengan cetak tanpa batas.' },
  { image: BUNDLE_HELLO, caption: 'Hellobooth untuk suasana yang berbeda.' },
  { image: BUNDLE_VIDEO, caption: 'Videobooth 360 sebagai pusat acara.' },
  { image: BUNDLE_GROUP, caption: 'Tamu bebas berpindah dari satu booth ke booth lain.' },
]

const ACC = {
  photobooth: { name: 'Photobooth', image: BUNDLE_COVER },
  hellobooth: { name: 'Hellobooth', image: BUNDLE_HELLO },
  videobooth: { name: 'Videobooth 360', image: BUNDLE_VIDEO },
  bundling: { name: 'Bundling', image: BUNDLE_IMAGE },
}

export const PAYMENT_TERMS = ['Down payment 30%', 'Full payment H-3']
export const ADD_ONS = [
  {
    id: 'extra-hours',
    label: 'Extra Hours',
    price: 1_000_000,
    unit: 'Hour',
    detail: `${formatPrice(1_000_000)}/Hour`,
  },
]

// State kosong untuk form checkout; dipakai ulang setelah pesanan dibuat.
export function createAddOnState() {
  return ADD_ONS.map(({ id, label, price }) => ({ id, label, price, qty: 0 }))
}

export const DEFAULT_PRODUCTS = [
  {
    id: 'paket-photobooth',
    name: 'PHOTOBOOTH',
    eyebrow: 'Paket 1',
    tagline: 'Max 3 hours',
    duration: 'Max 3 hours',
    description: 'Cetak foto langsung di lokasi. Operator dan asisten menemani tamu, dengan unlimited print, template, dan frame photobooth.',
    features: photoboothFeatures,
    price: 1700000,
    priceLabel: 'IDR. 1.700.000',
    currency: 'IDR',
    category: 'Photobooth',
    stock: 20,
    image: shot('homeview', 'large'),
    hero: `${HV_IMG}/highlights/homeview__ecsonx3480eq_large.jpg`,
    colors: [],
    capacities: [],
    highlights: photoboothHighlights,
    gallery: photoboothGallery,
    accessories: [ACC.hellobooth, ACC.videobooth],
  },
  {
    id: 'paket-hellobooth',
    name: 'HELLOBOOTH',
    eyebrow: 'Paket 2',
    tagline: 'Max 3 hours',
    duration: 'Max 3 hours',
    description: 'Konsep telephone yang bikin tamu leluasa berpose. Operator dan template disiapkan sesuai tema acara.',
    features: helloboothFeatures,
    price: 1000000,
    priceLabel: 'IDR. 1.000.000',
    currency: 'IDR',
    category: 'Hellobooth',
    stock: 20,
    image: shot('iphone', 'large'),
    hero: `${HV_IMG}/entertainment/facetime__ezjuacbus9ci_large.jpg`,
    colors: [],
    capacities: [],
    highlights: helloboothHighlights,
    gallery: helloboothGallery,
    accessories: [ACC.photobooth, ACC.videobooth],
  },
  {
    id: 'paket-videobooth-360',
    name: 'VIDEOBOOTH 360',
    eyebrow: 'Paket 3',
    tagline: 'Max 3 hours',
    duration: 'Max 3 hours',
    description:
      'Spinner stage 100 cm, 4 standing light RGB, dan rekaman iPhone 13. Video dibagikan lewat barcode atau Airdrop, dengan template dan musik tanpa biaya tambahan.',
    features: videoboothFeatures,
    price: 1700000,
    priceLabel: 'IDR. 1.700.000',
    currency: 'IDR',
    category: 'Videobooth',
    stock: 15,
    image: `${HV_IMG}/experiences/carousel_startframe__gg8ez6d3the2_large.jpg`,
    hero: `${TV}/1bbf96d4-1250x668sr.jpg`,
    colors: [],
    capacities: [],
    highlights: videoboothHighlights,
    gallery: videoboothGallery,
    accessories: [ACC.photobooth, ACC.hellobooth],
  },
  {
    id: 'paket-bundling',
    name: 'Bundling',
    eyebrow: 'Paket 4',
    tagline: 'Max 3 hours',
    duration: 'Max 3 hours',
    description: 'Photobooth, Hellobooth, dan Videobooth 360 dalam satu pesanan. Lebih praktis daripada memesan tiga layanan terpisah.',
    features: bundlingFeatures,
    price: 4100000,
    priceLabel: 'IDR. 4.100.000',
    currency: 'IDR',
    category: 'Bundling',
    stock: 10,
    featured: true,
    image: BUNDLE_IMAGE,
    hero: BUNDLE_COVER,
    colors: [],
    capacities: [],
    highlights: bundlingHighlights,
    gallery: bundlingGallery,
    accessories: [ACC.photobooth, ACC.hellobooth, ACC.videobooth],
  },
]

export const PACKAGE_IDS = DEFAULT_PRODUCTS.map((product) => product.id)
