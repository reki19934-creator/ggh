// Portofolio proyek — dipakai halaman Proyek (bukan katalog pemesanan).
// Gambar memakai aset yang sudah ada, dipetakan ke paket Waktu Foto.

import { DEFAULT_PRODUCTS, HV_IMG } from './products.js'

const byId = (id) => DEFAULT_PRODUCTS.find((product) => product.id === id)

const cover = (id) => byId(id)?.hero || byId(id)?.image
const frames = (id, count = 4) => (byId(id)?.gallery ?? []).slice(0, count).map((shot) => shot.image)

// Cover yang dipakai ulang oleh dua proyek Hellobooth diganti dengan gambar berbeda.
// Dipakai juga untuk migrasi data lama di localStorage.
export const PROJECT_COVER_FIXES = {
  'syukuran-keluarga': `${HV_IMG}/faces/faces_startframe__cx3ql4153tea_large.jpg`,
  'open-house-studio': `${HV_IMG}/entertainment/entertainment_startframe__e5dn96s1qwia_large.jpg`,
}

export const DEFAULT_PROJECTS = [
  {
    id: 'wedding-taman-mawar',
    name: 'Wedding Taman Mawar',
    category: 'Photobooth',
    year: '2026',
    location: 'Bandung',
    summary: 'Photobooth dengan unlimited print yang menemani resepsi hingga akhir acara.',
    story:
      'Operator dan asisten menyiapkan booth sebelum resepsi dimulai. Tamu berpose berkelompok, hasil cetaknya langsung dibagikan, dan frame mengikuti tema bunga acara.',
    details: ['1 Operator dan 1 Asisten', 'Unlimited Print', 'Template dan Frame Photobooth'],
    image: cover('paket-photobooth'),
    gallery: frames('paket-photobooth'),
  },
  {
    id: 'syukuran-keluarga',
    name: 'Syukuran Keluarga',
    category: 'Hellobooth',
    year: '2026',
    location: 'Jakarta',
    summary: 'Konsep telephone yang bikin tiga generasi betah berpose di depan booth.',
    story:
      'Hellobooth dipasang di halaman rumah. Tamu bergantian memakai telepon sementara operator membantu mengarahkan pose dan menyiapkan template.',
    details: ['1 Operator', 'Telephone', 'Template sesuai acara'],
    image: PROJECT_COVER_FIXES['syukuran-keluarga'],
    gallery: frames('paket-hellobooth'),
  },
  {
    id: 'open-house-studio',
    name: 'Open House Studio',
    category: 'Hellobooth',
    year: '2025',
    location: 'Yogyakarta',
    summary: 'Booth ringkas untuk acara terbuka yang padat pengunjung.',
    story:
      'Pemasangan selesai sebelum pintu dibuka. Alur foto dibuat singkat agar pengunjung tetap bisa berfoto tanpa antre panjang.',
    details: ['Pemasangan cepat', 'Operator menemani tamu', 'Durasi maksimal 3 jam'],
    image: PROJECT_COVER_FIXES['open-house-studio'],
    gallery: frames('paket-hellobooth'),
  },
  {
    id: 'ulang-tahun-cetak-langsung',
    name: 'Ulang Tahun Cetak Langsung',
    category: 'Photobooth',
    year: '2026',
    location: 'Surabaya',
    summary: 'Foto ulang tahun yang jadi ole-oleh tamu sebelum acara selesai.',
    story:
      'Unlimited print dipakai sebagai favours: setiap tamu mendapat satu foto yang baru saja diambil. Kertas dan tinta disiapkan cukup untuk seluruh undangan.',
    details: ['Cetak tanpa batas', 'Frame ulang tahun', 'Hasil langsung dibawa pulang'],
    image: cover('paket-photobooth'),
    gallery: frames('paket-photobooth'),
  },
  {
    id: 'pesta-tema-bunga',
    name: 'Pesta Tema Bunga',
    category: 'Videobooth 360',
    year: '2025',
    location: 'Semarang',
    summary: 'Video 360 dengan aksesoris dan lampu RGB yang mengikuti tema pesta.',
    story:
      'Spinner stage dipasang di tengah area. Aksesoris seperti bubble gun dan sunglasses disiapkan, sementara dua kru mengatur antrean dan pencahayaan.',
    details: ['Spinner stage 100 cm', '4 Standing Light RGB', 'Barcode & Airdrop'],
    image: cover('paket-videobooth-360'),
    gallery: frames('paket-videobooth-360'),
  },
  {
    id: 'arsip-foto-digital',
    name: 'Arsip Video Digital',
    category: 'Videobooth 360',
    year: '2026',
    location: 'Tangerang',
    summary: 'Semua video acara tersimpan di cloud dan siap dibagikan lewat barcode.',
    story:
      'Setiap rekaman langsung tersedia lewat barcode dan Airdrop. Panitia tinggal membagikan tautan cloud arsip ke grup undangan.',
    details: ['Cloud storage', 'Barcode and Airdrop', 'Free design template & sound'],
    image: cover('paket-videobooth-360'),
    gallery: frames('paket-videobooth-360'),
  },
  {
    id: 'voucher-ulang-tahun',
    name: 'Bundling Ulang Tahun',
    category: 'Bundling',
    year: '2025',
    location: 'Malang',
    summary: 'Tiga booth dalam satu pesanan untuk pesta yang benar-benar ramai.',
    story:
      'Photobooth, Hellobooth, dan Videobooth 360 dipasang berdampingan. Tamu bebas berpindah dari satu pengalaman ke pengalaman lain.',
    details: ['Photobooth + Hellobooth + Videobooth 360', 'Satu operator per booth', 'Max 3 hours'],
    image: cover('paket-bundling'),
    gallery: frames('paket-bundling'),
  },
  {
    id: 'wisuda-sekolah',
    name: 'Wisuda Sekolah',
    category: 'Photobooth',
    year: '2026',
    location: 'Yogyakarta',
    summary: 'Foto bersama wisudawan dicetak langsung sebelum acara selesai.',
    story:
      'Booth dipasang dekat area foto keluarga. Operator membantu antrean, sementara cetaknya langsung dibagikan ke wisudawan dan orang tua.',
    details: ['1 Operator dan 1 Asisten', 'Unlimited Print', 'Frame sesuai tema wisuda'],
    image: cover('paket-photobooth'),
    gallery: frames('paket-photobooth', 3),
  },
  {
    id: 'gathering-kantor',
    name: 'Gathering Kantor',
    category: 'Hellobooth',
    year: '2026',
    location: 'Jakarta',
    summary: 'Hellobooth jadi ice breaker saat karyawan berkumpul.',
    story:
      'Konsep telephone membuat karyawan dari berbagai divisi berani berpose bersama. Template dibuat dengan warna perusahaan.',
    details: ['1 Operator', 'Telephone', 'Template korporat'],
    image: cover('paket-hellobooth'),
    gallery: frames('paket-hellobooth', 3),
  },
  {
    id: 'night-videobooth',
    name: 'Night Videobooth',
    category: 'Videobooth 360',
    year: '2025',
    location: 'Surabaya',
    summary: 'Spinner stage dan lampu RGB jadi pusat perhatian acara malam.',
    story:
      'Empat standing light RGB mengikuti musik, sementara dua kru menyiapkan aksesoris dan membagikan video lewat barcode.',
    details: ['Spinner stage 100 cm', '4 Standing Light RGB', 'Barcode and Airdrop'],
    image: cover('paket-videobooth-360'),
    gallery: frames('paket-videobooth-360', 3),
  },
  {
    id: 'lamaran-taman',
    name: 'Lamaran Taman',
    category: 'Photobooth',
    year: '2026',
    location: 'Bandung',
    summary: 'Momen lamaran jadi lebih hangat dengan foto yang langsung dibawa pulang.',
    story:
      'Photobooth dipasang di taman dengan backdrop bunga. Tamu yang hadir mendapat cetakan foto sebagai kenang-kenangan.',
    details: ['Unlimited Print', 'Frame photobooth', 'Max 3 hours'],
    image: cover('paket-photobooth'),
    gallery: frames('paket-photobooth', 3),
  },
  {
    id: 'anniversary-keluarga',
    name: 'Anniversary Keluarga',
    category: 'Bundling',
    year: '2025',
    location: 'Tangerang',
    summary: 'Tiga booth dalam satu acara ulang tahun pernikahan.',
    story:
      'Photobooth, Hellobooth, dan Videobooth 360 berdiri berdampingan. Tamu bisa berpindah pengalaman tanpa antre terlalu lama.',
    details: ['Photobooth + Hellobooth + Videobooth 360', '2 Crew videobooth', 'Max 3 hours'],
    image: cover('paket-bundling'),
    gallery: frames('paket-bundling', 3),
  },
]

// Data proyek siap dipakai komponen tile (judul, keterangan, dan gambar).
export function toProjectTile(project) {
  return {
    ...project,
    eyebrow: project.category,
    tagline: project.summary,
  }
}
