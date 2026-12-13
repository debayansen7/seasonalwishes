"use client";
import { useEffect, useRef } from "react";

/** Bottom sheet on phones, centred panel on larger screens. */
export default function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className="m-0 mt-auto w-full max-w-none rounded-t-3xl bg-night-2 p-0 text-snow ring-1 ring-white/10 backdrop:bg-black/60 sm:m-auto sm:max-w-md sm:rounded-3xl"
    >
      <div className="p-6 pb-8">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-2xl">{title}</h2>
          <button onClick={onClose} className="-mr-2 -mt-1 grid size-11 place-items-center rounded-full text-2xl hover:bg-white/10" aria-label="Close">×</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
