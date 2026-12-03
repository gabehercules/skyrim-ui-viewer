import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react'
import type { Camera, Frame, Label, Rect } from './types'

export interface BoardHandle {
  fit: (r: Rect, opts?: { animate?: boolean; maxZoom?: number; leftPad?: number; rightPad?: number }) => void
  zoomBy: (factor: number) => void
  setZoom: (z: number) => void
  iframeOf: (id: string) => HTMLIFrameElement | undefined
}

interface Props {
  ref?: Ref<BoardHandle>
  frames: Frame[]
  labels: Label[]
  selectedId: string | null
  interactiveId: string | null
  favorites: Record<string, true>
  notes: Record<string, string>
  onSelect: (id: string | null) => void
  onInteract: (id: string | null) => void
  onCamera?: (c: Camera) => void
}

const MIN_Z = 0.02
const MAX_Z = 4
const clampZ = (z: number) => Math.min(MAX_Z, Math.max(MIN_Z, z))

export function Board({ ref, frames, labels, selectedId, interactiveId, favorites, notes, onSelect, onInteract, onCamera }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [cam, setCam] = useState<Camera>({ x: 80, y: 80, z: 0.1 })
  const [size, setSize] = useState({ w: 1, h: 1 })
  const [animating, setAnimating] = useState(false)
  const [panning, setPanning] = useState(false)
  const iframes = useRef(new Map<string, HTMLIFrameElement>())
  const mounted = useRef(new Set<string>())
  const camRef = useRef(cam)
  camRef.current = cam

  useEffect(() => onCamera?.(cam), [cam, onCamera])

  useLayoutEffect(() => {
    const el = wrapRef.current!
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    setSize({ w: el.clientWidth, h: el.clientHeight })
    return () => ro.disconnect()
  }, [])

  const animateTo = useCallback((c: Camera) => {
    setAnimating(true)
    setCam(c)
    window.setTimeout(() => setAnimating(false), 320)
  }, [])

  const zoomAt = useCallback((sx: number, sy: number, factor: number) => {
    setCam((c) => {
      const z = clampZ(c.z * factor)
      const k = z / c.z
      return { z, x: sx - (sx - c.x) * k, y: sy - (sy - c.y) * k }
    })
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      fit(r, opts) {
        const el = wrapRef.current
        if (!el) return
        const lp = opts?.leftPad ?? 0
        const W = el.clientWidth - lp - (opts?.rightPad ?? 0), H = el.clientHeight
        const pad = Math.min(W, H) * 0.06 + 24
        const z = clampZ(Math.min((W - pad * 2) / r.w, (H - pad * 2) / r.h, opts?.maxZoom ?? MAX_Z))
        const c = { z, x: lp + W / 2 - (r.x + r.w / 2) * z, y: H / 2 - (r.y + r.h / 2) * z }
        if (opts?.animate === false) setCam(c)
        else animateTo(c)
      },
      zoomBy(f) {
        const el = wrapRef.current!
        setAnimating(true)
        zoomAt(el.clientWidth / 2, el.clientHeight / 2, f)
        window.setTimeout(() => setAnimating(false), 320)
      },
      setZoom(z) {
        const el = wrapRef.current!
        setAnimating(true)
        zoomAt(el.clientWidth / 2, el.clientHeight / 2, z / camRef.current.z)
        window.setTimeout(() => setAnimating(false), 320)
      },
      iframeOf: (id) => iframes.current.get(id),
    }),
    [animateTo, zoomAt],
  )

  // Scroll = zoom no ponto do cursor. Shift + scroll = mover. Pinça do trackpad também dá zoom.
  useEffect(() => {
    const el = wrapRef.current!
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const rect = el.getBoundingClientRect()
      if (e.shiftKey && !e.ctrlKey) {
        const dx = e.deltaX || e.deltaY
        setCam((c) => ({ ...c, x: c.x - dx }))
        return
      }
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1
      const d = e.deltaY * unit
      const factor = Math.exp(-d * (e.ctrlKey ? 0.01 : 0.0015))
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, factor)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [zoomAt])

  // Arrastar = mover o board (em qualquer lugar, inclusive sobre os frames).
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean; frame: string | null } | null>(null)

  const clearSelections = () => {
    window.getSelection()?.removeAllRanges()
    for (const f of iframes.current.values()) {
      try {
        f.contentWindow?.getSelection()?.removeAllRanges()
      } catch {
        /* iframe de outra origem */
      }
    }
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.button !== 1) return
    const target = (e.target as HTMLElement).closest<HTMLElement>('[data-frame]')
    // Impede a seleção nativa (texto/iframe) que o navegador começa ao arrastar.
    e.preventDefault()
    clearSelections()
    drag.current = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false, frame: target?.dataset.frame ?? null }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (!d.moved && Math.hypot(dx, dy) > 4) {
      d.moved = true
      setPanning(true)
    }
    if (d.moved) setCam((c) => ({ ...c, x: d.cx + dx, y: d.cy + dy }))
  }
  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    setPanning(false)
    if (d && !d.moved) {
      onSelect(d.frame)
      if (interactiveId && d.frame !== interactiveId) onInteract(null)
    }
  }
  const onDoubleClick = (e: React.MouseEvent) => {
    const target = (e.target as HTMLElement).closest<HTMLElement>('[data-frame]')
    if (target?.dataset.frame) onInteract(target.dataset.frame)
  }

  // Quais frames estão na tela (com margem). Os iframes só são criados quando aparecem
  // e depois ficam montados, para não recarregar a cada movimento.
  const vx0 = -cam.x / cam.z, vy0 = -cam.y / cam.z
  const vx1 = vx0 + size.w / cam.z, vy1 = vy0 + size.h / cam.z
  const mx = (vx1 - vx0) * 0.25, my = (vy1 - vy0) * 0.25
  for (const f of frames) {
    const vis = f.x < vx1 + mx && f.x + f.w > vx0 - mx && f.y < vy1 + my && f.y + f.h > vy0 - my
    if (vis || f.id === selectedId) mounted.current.add(f.id)
  }

  const style = {
    transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.z})`,
    '--z': cam.z,
    '--inv': 1 / cam.z,
    // Títulos de pasta: tamanho fixo na tela até 8% de zoom; abaixo disso diminuem junto com o board.
    '--lab': Math.min(1 / cam.z, 1 / 0.08),
    '--lab2': Math.min(1 / cam.z, 1 / 0.04),
  } as React.CSSProperties

  return (
    <div
      ref={wrapRef}
      className={`board ${panning ? 'is-panning' : ''} ${cam.z < 0.07 ? 'is-far' : ''}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={onDoubleClick}
      onDragStart={(e) => e.preventDefault()}
    >
      <div className={`board-world ${animating ? 'is-animating' : ''}`} style={style}>
        {labels.map((l) => (
          <div key={l.key} className={`board-label board-label--${l.kind}`} style={{ left: l.x, top: l.y }}>
            <div className="board-label-inner">
              <span>{l.text}</span>
              {l.sub && <small>{l.sub}</small>}
            </div>
          </div>
        ))}
        {frames.map((f) => {
          const sel = f.id === selectedId
          const live = f.id === interactiveId
          return (
            <div
              key={f.id}
              className={`frame ${sel ? 'is-selected' : ''} ${live ? 'is-live' : ''}`}
              style={{ left: f.x, top: f.y, width: f.w, height: f.h, '--w': f.w } as React.CSSProperties}
            >
              <div className="frame-title" data-frame={f.id}>
                <span className="frame-title-main">
                  {favorites[f.id] && <b className="star">★</b>}
                  {f.title}
                  {f.screen.variant && <em> · {f.screen.variant}</em>}
                </span>
                <span className="frame-title-meta">
                  {notes[f.id] && <i title="Tem nota">✎</i>}
                  {f.set.name}
                </span>
              </div>
              <div className="frame-body">
                {mounted.current.has(f.id) ? (
                  <iframe
                    title={f.id}
                    src={f.src}
                    width={f.w}
                    height={f.h}
                    loading="eager"
                    ref={(el) => {
                      if (el) iframes.current.set(f.id, el)
                      else iframes.current.delete(f.id)
                    }}
                    onLoad={(e) => {
                      const w = e.currentTarget.contentWindow
                      w?.addEventListener('keydown', (ev) => ev.key === 'Escape' && onInteract(null))
                    }}
                  />
                ) : (
                  <div className="frame-placeholder">{f.title}</div>
                )}
                {!live && <div className="frame-shield" data-frame={f.id} />}
              </div>
              {live && <div className="frame-live-badge">Interagindo · Esc ou clique fora para sair</div>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
