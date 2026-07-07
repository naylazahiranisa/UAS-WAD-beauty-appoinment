'use client';
import { ReactNode } from 'react';

export default function Modal({ open, onClose, children, wide, footer }: { open: boolean; onClose: () => void; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className={`bg-white rounded-2xl shadow-lg w-full mx-4 flex flex-col max-h-[85vh] ${wide ? 'max-w-xl' : 'max-w-md'}`} onClick={(e) => e.stopPropagation()}>
        <div className="overflow-y-auto flex-1 p-8">
          {children}
        </div>
        {footer && (
          <div className="sticky bottom-0 bg-white rounded-b-2xl border-t border-border-light px-8 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
