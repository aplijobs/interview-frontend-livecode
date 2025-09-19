import { useEffect, useState } from 'react';

export function Toast({ message, kind = 'error' }: { message: string; kind?: 'error' | 'info' | 'success' }) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setOpen(false), 4000);
    return () => clearTimeout(id);
  }, []);
  if (!open) return null;
  return (
    <div role="status" aria-live="polite" className="toast">
      <strong style={{ textTransform: 'capitalize' }}>{kind}</strong>: {message}
    </div>
  );
}
