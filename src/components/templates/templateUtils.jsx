import { TEMPLATE_TYPES, renderTemplate } from '../../data/templates.js'

export const EMPTY_TEMPLATE = {
  type: 'invoice',
  title: '',
  body: '',
  isDefault: false,
  createdAt: '',
}

export const TEMPLATE_PLACEHOLDERS = [
  '{{nama}}',
  '{{id}}',
  '{{paket}}',
  '{{tanggal}}',
  '{{lokasi}}',
  '{{total}}',
  '{{dp}}',
  '{{pelunasan}}',
  '{{bank}}',
  '{{rekening}}',
  '{{atas_nama}}',
  '{{wa}}',
]

export function newTemplateId() {
  return `tpl-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`
}

export function templateTypeLabel(value) {
  return TEMPLATE_TYPES.find((item) => item.value === value)?.label ?? value
}

export function buildTemplateDetailSections(detail, context) {
  return [
    {
      title: 'Template',
      items: detail && [
        { label: 'Jenis', value: templateTypeLabel(detail.type) },
        { label: 'Default', value: detail.isDefault ? 'Ya' : 'Tidak' },
        { label: 'Isi mentah', value: <pre className="detail-chat">{detail.body || '—'}</pre> },
      ],
    },
    {
      title: detail?.type === 'whatsapp' ? 'Pratinjau chat' : 'Hasil dengan data contoh',
      items: detail
        ? [
            {
              label: detail.type === 'whatsapp' ? 'Pesan terkirim' : 'Catatan invoice',
              value: (
                <pre className={`detail-chat${detail.type === 'whatsapp' ? ' detail-chat--wa' : ''}`}>
                  {renderTemplate(detail.body, context)}
                </pre>
              ),
            },
          ]
        : [],
    },
  ]
}
