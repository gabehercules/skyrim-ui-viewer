import { useCallback, useEffect, useState } from 'react'

const KEY = 'skyrim-ui-viewer:v1'

export interface UserData {
  favorites: Record<string, true>
  notes: Record<string, string>
}

function load(): UserData {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const d = JSON.parse(raw)
      return { favorites: d.favorites ?? {}, notes: d.notes ?? {} }
    }
  } catch {
    /* dados corrompidos: começa do zero */
  }
  return { favorites: {}, notes: {} }
}

/** Favoritos e notas ficam no navegador (localStorage). */
export function useUserData() {
  const [data, setData] = useState<UserData>(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(data))
  }, [data])

  const toggleFavorite = useCallback((id: string) => {
    setData((d) => {
      const favorites = { ...d.favorites }
      if (favorites[id]) delete favorites[id]
      else favorites[id] = true
      return { ...d, favorites }
    })
  }, [])

  const setNote = useCallback((id: string, text: string) => {
    setData((d) => {
      const notes = { ...d.notes }
      if (text.trim()) notes[id] = text
      else delete notes[id]
      return { ...d, notes }
    })
  }, [])

  const replaceAll = useCallback((next: UserData) => setData(next), [])

  return { data, toggleFavorite, setNote, replaceAll }
}
