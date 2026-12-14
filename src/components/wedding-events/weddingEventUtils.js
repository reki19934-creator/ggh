export const COVER_IMAGE = '/Desain%20tanpa%20judul.png'

export function emptyLink() {
  return { id: crypto.randomUUID(), title: '', url: '', image: '' }
}

export function emptyEventForm() {
  return {
    bride_name: '',
    groom_name: '',
    drive_links: [emptyLink()],
    is_published: true,
  }
}

export function slugifyPair(groom, bride) {
  return `${groom}-${bride}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function isGoogleDriveUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && ['drive.google.com', 'docs.google.com'].includes(url.hostname)
  } catch {
    return false
  }
}
