"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastTone = "success" | "error" | "info";

type ToastItem = {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
};

type ToastInput = {
  title: string;
  description?: string;
  tone?: ToastTone;
  durationMs?: number;
};

type ToastContextValue = {
  toast: (input: ToastInput) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

let idCounter = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      const id = `t_${Date.now()}_${idCounter++}`;
      const item: ToastItem = {
        id,
        title: input.title,
        description: input.description,
        tone: input.tone || "info",
      };
      setItems((prev) => [...prev.slice(-3), item]);
      const duration = input.durationMs ?? 3400;
      window.setTimeout(() => dismiss(id), duration);
    },
    [dismiss],
  );

  const api = useMemo<ToastContextValue>(
    () => ({
      toast,
      success: (title, description) =>
        toast({ title, description, tone: "success" }),
      error: (title, description) =>
        toast({ title, description, tone: "error" }),
      info: (title, description) => toast({ title, description, tone: "info" }),
    }),
    [toast],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-[200] flex flex-col items-center gap-2 px-4 pt-[max(0.85rem,env(safe-area-inset-top))] sm:pt-4"
        aria-live="polite"
      >
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto w-full max-w-sm"
            >
              <div
                className={cn(
                  "flex items-start gap-3 rounded-xl border bg-white/95 px-3.5 py-3 shadow-[0_12px_40px_rgba(12,20,34,0.10)] backdrop-blur-md",
                  item.tone === "success" && "border-success/20",
                  item.tone === "error" && "border-danger/20",
                  item.tone === "info" && "border-line",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                    item.tone === "success" && "bg-success/10 text-success",
                    item.tone === "error" && "bg-danger/10 text-danger",
                    item.tone === "info" && "bg-[#eef1f5] text-navy",
                  )}
                >
                  {item.tone === "success" ? (
                    <Check size={13} strokeWidth={2.5} />
                  ) : item.tone === "error" ? (
                    <X size={13} strokeWidth={2.5} />
                  ) : (
                    <Info size={13} strokeWidth={2.5} />
                  )}
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-[13px] font-semibold tracking-[-0.01em] text-navy">
                    {item.title}
                  </p>
                  {item.description ? (
                    <p className="mt-0.5 text-[12px] leading-relaxed text-ink-soft">
                      {item.description}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(item.id)}
                  className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-muted transition hover:bg-[#f4f6f8] hover:text-navy"
                  aria-label="Dismiss"
                >
                  <X size={13} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}

/** Safe hook when toast might be outside provider during SSR edge cases. */
export function useToastOptional() {
  return useContext(ToastContext);
}
