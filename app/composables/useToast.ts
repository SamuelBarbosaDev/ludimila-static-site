export interface Toast {
  id: number
  message: string
  tone: 'success' | 'info' | 'error'
  action?: { label: string; run: () => void }
}

let seq = 0

export function useToast() {
  const toasts = useState<Toast[]>('toasts', () => [])
  function dismiss(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }
  function show(message: string, opts: Partial<Omit<Toast, 'id' | 'message'>> & { duration?: number } = {}) {
    const id = ++seq
    toasts.value = [...toasts.value.slice(-2), { id, message, tone: opts.tone ?? 'success', action: opts.action }]
    setTimeout(() => dismiss(id), opts.duration ?? 3800)
  }
  return { toasts, show, dismiss }
}
