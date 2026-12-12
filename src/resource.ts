'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

type Snapshot<T> = {
  key: string
  data?: T
  loading: boolean
  error?: unknown
}

/**
 * Retain the latest successful snapshot only for the current key.
 * Requests start on mount, key change or refresh. Include every resource
 * dependency in the key. A new loader identity alone never starts a request.
 */
export function useResource<T>(key: string, load: (key: string, signal: AbortSignal) => Promise<T>) {
  const [attempt, setAttempt] = useState(0)
  const [snapshot, setSnapshot] = useState<Snapshot<T>>({ key, loading: true })
  const loader = useRef(load)
  const cancelled = useRef(false)
  const active = useRef<AbortController | null>(null)
  const refresh = useCallback(() => {
    active.current?.abort()
    cancelled.current = false
    setAttempt(n => n + 1)
  }, [])
  const cancel = useCallback(() => {
    cancelled.current = true
    active.current?.abort()
    setSnapshot(old => old.loading ? { ...old, loading: false } : old)
  }, [])
  useEffect(() => { loader.current = load }, [load])

  useEffect(() => { cancelled.current = false }, [key])
  useEffect(() => {
    // refresh() and cancel() may be batched into a single React render.
    if (cancelled.current) return
    const abort = new AbortController()
    active.current = abort
    const { signal } = abort
    setSnapshot(old => ({ key, data: old.key === key ? old.data : undefined, loading: true }))
    async function request() {
      try {
        const data = await loader.current(key, signal)
        if (!signal.aborted) setSnapshot({ key, data, loading: false })
      } catch (error) {
        if (!signal.aborted) setSnapshot(old => ({ ...old, loading: false, error }))
      }
    }
    void request()
    return () => abort.abort()
  }, [key, attempt])

  return {
    data: snapshot.key === key ? snapshot.data : undefined,
    loading: snapshot.key !== key || snapshot.loading,
    error: snapshot.key === key ? snapshot.error : undefined,
    refresh, cancel
  }
}
