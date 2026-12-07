"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { CheckCircle2, CircleAlert, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type ToastVariant = "success" | "error" | "info";

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  durationMs?: number;
}

interface ToastContextValue {
  showToast: (toast: Omit<ToastMessage, "id">) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
}

const FLASH_TOAST_KEY = "pc.flash.toast";

const ToastContext = createContext<ToastContextValue | null>(null);

function toastIcon(variant: ToastVariant) {
  if (variant === "success") return <CheckCircle2 className="size-4 text-emerald-600" />;
  if (variant === "error") return <CircleAlert className="size-4 text-destructive" />;
  return <Info className="size-4 text-sky-600" />;
}

function toastStyles(variant: ToastVariant) {
  if (variant === "success") {
    return "border-emerald-300/80 bg-emerald-50/90 text-emerald-900 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-100";
  }
  if (variant === "error") {
    return "border-destructive/40 bg-destructive/10 text-foreground";
  }
  return "border-sky-300/80 bg-sky-50/90 text-sky-900 dark:border-sky-900/70 dark:bg-sky-950/50 dark:text-sky-100";
}

export function setFlashToast(
  title: string,
  variant: ToastVariant = "info",
  description?: string
) {
  if (typeof window === "undefined") return;
  const payload = JSON.stringify({ title, variant, description });
  window.sessionStorage.setItem(FLASH_TOAST_KEY, payload);
}

function readFlashToast(): Omit<ToastMessage, "id"> | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(FLASH_TOAST_KEY);
  if (!raw) return null;

  window.sessionStorage.removeItem(FLASH_TOAST_KEY);

  try {
    const parsed = JSON.parse(raw) as {
      title?: string;
      description?: string;
      variant?: ToastVariant;
    };

    if (!parsed.title) return null;

    return {
      title: parsed.title,
      description: parsed.description,
      variant: parsed.variant || "info",
    };
  } catch {
    return null;
  }
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = crypto.randomUUID();
      const durationMs = toast.durationMs ?? (toast.variant === "error" ? 5000 : 3000);

      setToasts((prev) => [...prev, { ...toast, id, durationMs }]);

      window.setTimeout(() => {
        removeToast(id);
      }, durationMs);
    },
    [removeToast]
  );

  useEffect(() => {
    const flash = readFlashToast();
    if (!flash) return;

    const timer = window.setTimeout(() => {
      showToast(flash);
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [pathname, showToast]);

  const value = useMemo<ToastContextValue>(
    () => ({
      showToast,
      success: (title: string, description?: string) =>
        showToast({ title, description, variant: "success" }),
      error: (title: string, description?: string) =>
        showToast({ title, description, variant: "error" }),
      info: (title: string, description?: string) =>
        showToast({ title, description, variant: "info" }),
    }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed top-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto rounded-lg border p-3 shadow-lg backdrop-blur animate-in fade-in-0 slide-in-from-top-2 duration-200 ${toastStyles(toast.variant)}`}
          >
            <div className="flex items-start gap-2">
              <div className="mt-0.5 shrink-0">{toastIcon(toast.variant)}</div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{toast.title}</p>
                {toast.description ? (
                  <p className="mt-0.5 text-xs opacity-90">{toast.description}</p>
                ) : null}
              </div>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                onClick={() => removeToast(toast.id)}
                className="-mr-1 -mt-1"
              >
                <X className="size-3.5" />
                <span className="sr-only">Cerrar notificación</span>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast debe usarse dentro de ToastProvider");
  }
  return context;
}
