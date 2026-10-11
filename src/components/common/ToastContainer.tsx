import React from 'react';
import { useStore } from '../../context/StoreContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map(toast => {
        let icon = <CheckCircle2 className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />;
        let borderClass = 'border-[#E8E4DA] bg-[#FAF9F6] text-[#171614]';

        if (toast.type === 'error') {
          icon = <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />;
          borderClass = 'border-rose-200 bg-rose-50/90 text-rose-950';
        } else if (toast.type === 'info') {
          icon = <Info className="w-4 h-4 text-stone-700 shrink-0 mt-0.5" />;
          borderClass = 'border-[#E8E4DA] bg-[#F4F1EA] text-[#171614]';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 shadow-xl border rounded-none transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 ${borderClass}`}
          >
            {icon}
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-semibold uppercase tracking-wider font-sans">{toast.title}</h4>
              {toast.message && (
                <p className="text-xs text-[#736E65] mt-0.5 leading-relaxed font-sans">{toast.message}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-[#736E65] hover:text-[#171614] p-1 -mr-1 -mt-1 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
