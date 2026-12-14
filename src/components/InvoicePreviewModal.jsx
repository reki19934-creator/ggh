import ModalShell, { ModalCloseButton } from './ModalShell.jsx'
import InvoiceDocument from './InvoiceDocument.jsx'
import Icon from './Icon.jsx'

// Menyalin dokumen ke jendela baru lalu memanggil print(), supaya dialog
// pratinjau tidak ikut tercetak dan hasil cetak sama dengan dokumen invoice.
function printDocument(element, title) {
  const win = window.open('', '_blank', 'width=900,height=700')
  if (!win) {
    window.print()
    return
  }
  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map((node) => node.outerHTML)
    .join('')
  win.document.write(
    `<!DOCTYPE html><html><head><meta charset="UTF-8" /><title>${title}</title>${styles}` +
      '<style>body{margin:0;background:#fff;color:#16161a}' +
      '@page{size:A4 portrait;margin:10mm}' +
      '.invoice-sheet{box-shadow:none!important;border:0!important;width:190mm;min-height:0;margin:0 auto}' +
      '</style></head><body></body></html>',
  )
  win.document.close()
  win.document.body.innerHTML = element.outerHTML
  win.focus()
  setTimeout(() => {
    win.print()
    win.close()
  }, 400)
}

export default function InvoicePreviewModal({
  open,
  onClose,
  onConfirm,
  saving = false,
  order,
  profile,
  products,
  bank,
  noteBody,
  brandName,
  isEditing = false,
}) {
  function handlePrint() {
    const element = document.getElementById('invoice-preview-doc')
    if (element) printDocument(element, `Invoice ${order?.id ?? ''}`)
    else window.print()
  }

  return (
    <ModalShell open={open} labelledBy="invoice-preview-title" onClose={onClose} wide>
      <div className="modal__body invoice-preview">
        <div className="invoice-preview__head">
          <h2 id="invoice-preview-title" className="modal__title">
            Pratinjau dokumen invoice
          </h2>
          <ModalCloseButton onClick={onClose} />
        </div>

        <p className="invoice-preview__notice" role="note">
          <strong>Mode pratinjau.</strong> Tampilan ini mengikuti dokumen invoice. Perubahan belum
          disimpan sampai Anda menekan simpan.
        </p>

        <div className="invoice-preview__stage">
          <InvoiceDocument
            id="invoice-preview-doc"
            order={order}
            profile={profile}
            products={products}
            bank={bank}
            noteBody={noteBody}
            brandName={brandName}
          />
        </div>

        <div className="modal__actions">
          <button type="button" className="btn btn--ghost" onClick={handlePrint}>
            <Icon name="download" size={16} />
            Cetak
          </button>
          <div className="row-actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              <Icon name="arrow-left" size={16} />
              Kembali &amp; edit form
            </button>
            {onConfirm && (
              <button type="button" className="btn" onClick={onConfirm} disabled={saving}>
                <Icon name="check" size={16} />
                {saving ? 'Menyimpan…' : isEditing ? 'Konfirmasi & simpan' : 'Finalisasi & buat invoice'}
              </button>
            )}
          </div>
        </div>
      </div>
    </ModalShell>
  )
}
