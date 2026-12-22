"use client"

import { useCallback, useEffect, useState } from "react"

/**
 * Persiste um estado em localStorage. Usado apenas no client.
 * Facilita a integração futura: basta trocar o estado local por dados do backend.
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key)
      if (raw) setValue(JSON.parse(raw) as T)
    } catch {
      /* ignora JSON inválido / storage bloqueado */
    }
    setReady(true)
  }, [key])

  useEffect(() => {
    if (!ready) return
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* ignora quota cheia / modo privado */
    }
  }, [key, value, ready])

  // Mantém abas abertas em sincronia (ex.: inscrição na página de eventos).
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return
      try {
        setValue(e.newValue ? (JSON.parse(e.newValue) as T) : initial)
      } catch {
        /* ignora */
      }
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [key, initial])

  const reset = useCallback(() => {
    setValue(initial)
    try {
      window.localStorage.removeItem(key)
    } catch {
      /* noop */
    }
  }, [initial, key])

  return [value, setValue, { reset, ready }] as const
}
