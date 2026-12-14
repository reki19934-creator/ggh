import IconAction from './IconAction.jsx'

// Satu gaya tombol Detail untuk semua tabel dashboard: ikon mata tanpa teks.
export default function DetailButton({ onClick, label = 'Detail' }) {
  return <IconAction icon="eye" label={label} onClick={onClick} />
}
