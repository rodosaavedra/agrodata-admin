import { Loader2 } from 'lucide-react';

export function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />;
}

export function FullScreenSpinner() {
  return (
    <div className="flex h-full items-center justify-center text-mute" role="status" aria-label="Cargando">
      <Spinner className="h-7 w-7" />
    </div>
  );
}
