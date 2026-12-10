import { Spinner } from '@/components/Spinner';

/** Interruptor accesible (role="switch"). */
export default function Switch({ checked, onChange, label, disabled, busy }) {
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled || busy}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
          checked ? 'bg-field' : 'bg-mute/40'
        }`}
      >
        <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </button>
      {busy && <Spinner className="h-4 w-4 text-mute" />}
    </span>
  );
}
