// Sprite ikon disajikan dari origin yang sama (folder public), karena <use>
// yang menunjuk ke origin lain diblokir browser dan membuat ikon tampil kosong.
// Memakai konstanta mencegah typo #id yang membuat ikon kosong secara diam-diam.
export const ICON_BASE = `${import.meta.env.BASE_URL}assets/ui/icons.svg#icon-`

export const ICON_NAMES = Object.freeze([
  'plus',
  'search',
  'edit',
  'trash',
  'eye',
  'close',
  'whatsapp',
  'download',
  'check',
  'chevron-down',
  'arrow-right',
  'arrow-left',
  'image',
  'filter',
  'user',
  'wallet',
  'calendar',
  'box',
  'message',
])

export function iconHref(name) {
  const safeName = ICON_NAMES.includes(name) ? name : 'box'
  return `${ICON_BASE}${safeName}`
}
