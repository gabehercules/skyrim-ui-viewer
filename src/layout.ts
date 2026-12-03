import type { Frame, FolderDef, Label, Manifest, Rect } from './types'

const GAP_X = 160
const ROW_GAP = 320
const FOLDER_GAP = 1800
const FOLDER_LABEL = 520

export const SCREENS_BASE = '/screens/'

export function frameId(folderId: string, setId: string, file: string) {
  return `${folderId}/${setId}/${file}`
}

/**
 * Cada pasta vira um bloco. Dentro dela, cada "topic" é uma linha e as
 * variantes da mesma tela (v1 × v2, translúcido × chapado) ficam lado a lado.
 */
export function layoutBoard(
  manifest: Manifest,
  include: (id: string) => boolean,
): { frames: Frame[]; labels: Label[]; folderRects: Map<string, Rect> } {
  const dw = manifest.frame?.width ?? 1920
  const dh = manifest.frame?.height ?? 1080
  const frames: Frame[] = []
  const labels: Label[] = []
  const folderRects = new Map<string, Rect>()
  let y = 0

  for (const folder of manifest.folders) {
    const topics = groupTopics(folder)
    const rows = topics
      .map((t) => ({ topic: t.topic, screens: t.screens.filter((s) => include(frameId(folder.id, s.set, s.file))) }))
      .filter((r) => r.screens.length > 0)
    if (rows.length === 0) continue

    const top = y
    labels.push({ key: `f:${folder.id}`, kind: 'folder', text: folder.name, sub: folder.description, x: 0, y: y + FOLDER_LABEL - 160 })
    y += FOLDER_LABEL
    let maxW = 0

    for (const row of rows) {
      labels.push({ key: `t:${folder.id}:${row.topic}`, kind: 'topic', text: row.topic, x: -60, y })
      let x = 0
      let rowH = 0
      for (const screen of row.screens) {
        const set = folder.sets.find((s) => s.id === screen.set)
        if (!set) {
          console.warn(`[manifest] set "${screen.set}" não existe na pasta "${folder.id}"`)
          continue
        }
        const w = screen.width ?? dw
        const h = screen.height ?? dh
        frames.push({
          id: frameId(folder.id, set.id, screen.file),
          folder,
          set,
          screen,
          src: SCREENS_BASE + set.path + screen.file,
          title: screen.title ?? screen.topic,
          x,
          y,
          w,
          h,
        })
        x += w + GAP_X
        rowH = Math.max(rowH, h)
      }
      maxW = Math.max(maxW, x - GAP_X)
      y += rowH + ROW_GAP
    }
    folderRects.set(folder.id, { x: 0, y: top, w: maxW, h: y - ROW_GAP - top })
    y += FOLDER_GAP - ROW_GAP
  }
  return { frames, labels, folderRects }
}

export function groupTopics(folder: FolderDef) {
  const order: string[] = []
  const map = new Map<string, FolderDef['screens']>()
  for (const s of folder.screens) {
    if (!map.has(s.topic)) {
      map.set(s.topic, [])
      order.push(s.topic)
    }
    map.get(s.topic)!.push(s)
  }
  return order.map((topic) => ({ topic, screens: map.get(topic)! }))
}

export function boundsOf(rects: Rect[]): Rect | null {
  if (rects.length === 0) return null
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const r of rects) {
    x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y)
    x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h)
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}
