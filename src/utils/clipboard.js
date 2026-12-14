// Salin teks dengan fallback untuk browser tanpa Clipboard API.
export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return true
  }

  const helper = document.createElement('textarea')
  helper.value = String(text ?? '')
  helper.setAttribute('readonly', '')
  helper.style.position = 'fixed'
  helper.style.opacity = '0'
  document.body.appendChild(helper)
  helper.select()
  const ok = document.execCommand('copy')
  helper.remove()
  return ok
}
