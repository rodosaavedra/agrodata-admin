const TONES = {
  success: 'bg-field-tint text-field-dark',
  muted: 'bg-paper text-mute border border-line',
  danger: 'bg-danger-tint text-danger',
  warn: 'bg-wheat/20 text-[#7A5A12]',
};

export default function Badge({ tone = 'muted', children }) {
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${TONES[tone]}`}>{children}</span>;
}
