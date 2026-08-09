import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react'
import { Button } from '../Button'

type Toast = { id: number; message: string; tone: 'success' | 'error' }
const ToastContext = createContext<{ notify: (message: string, tone?: Toast['tone']) => void }>({ notify: () => undefined })
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }: PropsWithChildren) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const dismiss = useCallback((id: number) => setToasts((items) => items.filter((item) => item.id !== id)), [])
  const notify = useCallback((message: string, tone: Toast['tone'] = 'success') => { const id = Date.now() + Math.random(); setToasts((items) => [...items, { id, message, tone }]); window.setTimeout(() => dismiss(id), 6000) }, [dismiss])
  const value = useMemo(() => ({ notify }), [notify])
  return <ToastContext.Provider value={value}>{children}<div aria-live="polite" className="fixed bottom-5 right-5 z-[100] flex max-w-sm flex-col gap-3">{toasts.map((toast) => <div className={`rounded-2xl border p-4 shadow-xl ${toast.tone === 'error' ? 'border-rose-300/40 bg-rose-950' : 'border-emerald-300/40 bg-emerald-950'}`} key={toast.id} role={toast.tone === 'error' ? 'alert' : 'status'}><p>{toast.message}</p><Button className="mt-2" size="sm" variant="ghost" onClick={() => dismiss(toast.id)}>Закрыть</Button></div>)}</div></ToastContext.Provider>
}
