import Field from '../Field.jsx'
import FieldGrid from '../FieldGrid.jsx'
import { waLink } from '../../data/brand.js'
import { templateTypeLabel } from './templateUtils.jsx'

/** Live preview panel for testing a template against sample order data. */
export default function TemplatePreviewPanel({
  templates,
  selected,
  orders = [],
  sampleOrderId,
  onSelectOrder,
  rendered,
  copied,
  onSelect,
  onCopy,
}) {
  if (!selected) return null
  return (
    <section className="panel template-preview" aria-labelledby="template-preview-title">
      <h2 className="panel__title" id="template-preview-title">
        Pratinjau
      </h2>
      <FieldGrid>
        <Field id="t-preview" label="Template">
          <select
            id="t-preview"
            name="preview"
            value={selected.id}
            onChange={(event) => onSelect(event.target.value)}
          >
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.title} — {templateTypeLabel(template.type)}
              </option>
            ))}
          </select>
        </Field>
        {orders.length > 0 && (
          <Field id="t-preview-order" label="Data pesanan contoh">
            <select
              id="t-preview-order"
              name="previewOrder"
              value={sampleOrderId}
              onChange={(event) => onSelectOrder(event.target.value)}
            >
              {orders.map((order) => (
                <option key={order.id} value={order.id}>
                  {order.id} — {order.customer?.name || 'Pelanggan'}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field id="t-preview-body" label="Hasil dengan data pesanan contoh" full>
          <textarea
            id="t-preview-body"
            name="previewBody"
            rows="5"
            value={rendered}
            readOnly
          />
        </Field>
      </FieldGrid>
      <div className="panel__actions">
        <button type="button" className="btn btn--ghost btn--sm" onClick={onCopy}>
          Salin teks
        </button>
        {selected.type === 'whatsapp' && (
          <a
            className="btn btn--sm"
            href={waLink(rendered)}
            target="_blank"
            rel="noreferrer"
          >
            Kirim via WhatsApp
          </a>
        )}
        {copied && (
          <span className="saved-flag" role="status" aria-live="polite">
            Tersalin
          </span>
        )}
      </div>
    </section>
  )
}
