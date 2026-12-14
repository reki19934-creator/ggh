import { supabase, supabaseUrl } from './supabaseClient.js'

const BUCKET = 'assets'
const PUBLIC_BASE = supabaseUrl ? `${supabaseUrl}/storage/v1/object/public/${BUCKET}` : ''

// The CLI upload keeps the `assets` directory name inside the bucket, so a
// stored path like /assets/home/... becomes /public/assets/assets/home/...
export function assetUrl(path) {
  if (!PUBLIC_BASE || typeof path !== 'string' || !path.startsWith('/assets/')) return path
  return `${PUBLIC_BASE}${path}`
}

function withAssetUrls(value) {
  if (Array.isArray(value)) return value.map(withAssetUrls)
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, withAssetUrls(item)]),
    )
  }
  return assetUrl(value)
}

export { withAssetUrls }

async function uploadDataUrl(value, folder) {
  const match = /^data:([^;,]+);base64,(.+)$/is.exec(value)
  if (!match) return assetUrl(value)

  const mimeType = match[1]
  const blob = await (await fetch(value)).blob()
  const extension = mimeType.split('/')[1]?.replace('+xml', '').replace('jpeg', 'jpg') ?? 'bin'
  const path = `uploads/${folder}/${crypto.randomUUID()}.${extension}`

  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: mimeType,
    upsert: false,
  })
  if (error) {
    console.error('Gagal mengunggah aset ke Supabase Storage', error)
    return value
  }
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

const MAX_VIDEO_BYTES = 20 * 1024 * 1024

// Video tidak diubah ke data URL (ukurannya besar); langsung diunggah ke bucket
// yang sama dengan gambar, di prefix uploads/ yang juga dipakai anon.
export async function uploadVideoFile(file, folder = 'hero') {
  const type = String(file?.type || '')
  if (!type.startsWith('video/mp4')) {
    throw new Error('Video harus berformat MP4.')
  }
  if (file.size > MAX_VIDEO_BYTES) {
    throw new Error('Ukuran video maksimal 20 MB.')
  }

  const path = `uploads/${folder}/${crypto.randomUUID()}.mp4`
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: 'video/mp4',
    upsert: false,
  })
  if (error) {
    console.error('Gagal mengunggah video ke Supabase Storage', error)
    throw new Error('Video gagal diunggah.')
  }
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

async function mapDeep(value, transform) {
  if (Array.isArray(value)) return Promise.all(value.map((item) => mapDeep(item, transform)))
  if (value && typeof value === 'object') {
    const entries = await Promise.all(
      Object.entries(value).map(async ([key, item]) => [key, await mapDeep(item, transform)]),
    )
    return Object.fromEntries(entries)
  }
  return transform(value)
}

// Convert local /assets paths to Storage URLs and upload any base64 image
// produced by the admin forms into the same bucket before persisting a row.
export function prepareAssets(value, folder) {
  return mapDeep(value, (item) => uploadDataUrl(item, folder))
}
