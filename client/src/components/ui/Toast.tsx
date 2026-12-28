import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export type ToastKind = 'success' | 'error' | 'info';

export type ToastData = {
  id: number;
  kind: ToastKind;
  text: string;
};

export default function Toast({ toast }: { toast: ToastData | null }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex max-w-140 items-start gap-2.5 rounded-2xl border border-line bg-white/95 px-4 py-3 text-[13px] text-ink shadow-[0_18px_50px_-18px_rgba(21,23,28,0.35)] backdrop-blur"
          >
            <span className="mt-0.5 shrink-0">
              {toast.kind === 'success' ? (
                <CheckCircle2 size={16} className="text-accent" />
              ) : toast.kind === 'error' ? (
                <AlertTriangle size={16} className="text-red" />
              ) : (
                <Info size={16} className="text-muted" />
              )}
            </span>
            <span className="leading-snug">{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
