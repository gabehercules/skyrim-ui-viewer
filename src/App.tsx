import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Board, type BoardHandle } from './Board'
import { boundsOf, groupTopics, frameId, layoutBoard, SCREENS_BASE } from './layout'
import { useUserData } from './store'
import { exportFramePng } from './exportPng'
import type { Camera, FolderDef, Manifest } from './types'

const INSPECTOR_W = 320

const slugOf = (f: FolderDef) => f.slug ?? f.id
const pathSlug = () => decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, ''))

export default function App() {
  const [manifest, setManifest] = useState<Manifest | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { data, toggleFavorite, setNote, replaceAll } = useUserData()
  const [onlyFav, setOnlyFav] = useState(false)
  const [query, setQuery] = useState('')
  const [route, setRoute] = useState(pathSlug)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [interactiveId, setInteractiveId] = useState<string | null>(null)
  const [zoom, setZoom] = useState(0.1)
  const [busy, setBusy] = useState<string | null>(null)
  const board = useRef<BoardHandle>(null)
  const fittedPage = useRef<string | null>(null)
  const didInitialFit = { current: fittedPage.current !== null }

  useEffect(() => {
    const onPop = () => setRoute(pathSlug())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const page = manifest ? manifest.folders.find((f) => slugOf(f) === route) ?? manifest.folders[0] : null
  // Endereço desconhecido ou raiz: vai para a primeira página.
  useEffect(() => {
    if (page && slugOf(page) !== route) {
      history.replaceState(null, '', '/' + slugOf(page) + location.hash)
      setRoute(slugOf(page))
    }
  }, [page, route])

  const goPage = (f: FolderDef) => {
    if (slugOf(f) === route) return
    setSelectedId(null)
    setInteractiveId(null)
    setQuery('')
    history.pushState(null, '', '/' + slugOf(f))
    setRoute(slugOf(f))
  }

  useEffect(() => {
    fetch(SCREENS_BASE + 'manifest.json', { cache: 'no-cache' })
      .then((r) => {
        if (!r.ok) throw new Error(`manifest.json: HTTP ${r.status}`)
        return r.json()
      })
      .then(setManifest)
      .catch((e) => setError(String(e)))
  }, [])

  const q = query.trim().toLowerCase()
  const include = useCallback(
    (id: string) => {
      if (onlyFav && !data.favorites[id]) return false
      return true
    },
    [onlyFav, data.favorites],
  )

  const visibleManifest = useMemo<Manifest | null>(() => {
    if (!manifest || !page) return null
    return {
      ...manifest,
      folders: [page]
        .map((f) => ({
          ...f,
          screens: f.screens.filter((s) => {
            if (!q) return true
            const set = f.sets.find((x) => x.id === s.set)
            const hay = [s.topic, s.title, s.variant, s.description, s.file, set?.name, f.name, data.notes[frameId(f.id, s.set, s.file)]]
              .join(' ')
              .toLowerCase()
            return hay.includes(q)
          }),
        })),
    }
  }, [manifest, page, q, data.notes])

  const layout = useMemo(
    () => (visibleManifest ? layoutBoard(visibleManifest, include) : { frames: [], labels: [], folderRects: new Map() }),
    [visibleManifest, include],
  )
  const frameById = useMemo(() => new Map(layout.frames.map((f) => [f.id, f])), [layout.frames])
  const selected = selectedId ? frameById.get(selectedId) ?? null : null

  const fitAll = useCallback(
    (animate = true) => {
      const b = boundsOf([...layout.folderRects.values()])
      if (b) board.current?.fit(b, { animate, leftPad: 220 })
    },
    [layout.folderRects],
  )
  const focusFrame = useCallback(
    (id: string) => {
      const f = frameById.get(id)
      if (!f) return
      setSelectedId(id)
      board.current?.fit({ x: f.x, y: f.y - 40, w: f.w, h: f.h + 40 }, { rightPad: INSPECTOR_W })
    },
    [frameById],
  )

  // Primeira abertura: abre a tela do link (#tela=...) ou mostra tudo.
  useEffect(() => {
    if (!page || fittedPage.current === page.id || layout.frames.length === 0) return
    fittedPage.current = page.id
    const fromHash = decodeURIComponent(location.hash.replace(/^#tela=/, ''))
    if (fromHash && frameById.has(fromHash)) {
      setSelectedId(fromHash)
      const f = frameById.get(fromHash)!
      board.current?.fit({ x: f.x, y: f.y - 40, w: f.w, h: f.h + 40 }, { animate: false, rightPad: INSPECTOR_W })
    } else fitAll(false)
  }, [page, layout.frames.length, frameById, fitAll])

  useEffect(() => {
    if (fittedPage.current === null) return
    const h = selectedId ? '#tela=' + encodeURIComponent(selectedId) : ' '
    history.replaceState(null, '', location.pathname + (h === ' ' ? '' : h))
  }, [selectedId])

  // Ao mudar filtros, reenquadra o que sobrou no board.
  const fitAllRef = useRef(fitAll)
  fitAllRef.current = fitAll
  useEffect(() => {
    if (!didInitialFit.current) return
    const t = window.setTimeout(() => fitAllRef.current(), 30)
    return () => window.clearTimeout(t)
  }, [onlyFav, q])

  // Atalhos
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea')) return
      if (e.key === 'Escape') {
        if (interactiveId) setInteractiveId(null)
        else setSelectedId(null)
      } else if (e.key === 'f' || e.key === 'F') {
        if (e.shiftKey || !selectedId) fitAll()
        else focusFrame(selectedId)
      } else if (e.key === '0' && e.shiftKey) fitAll()
      else if (e.key === '1' && e.shiftKey) fitAll()
      else if (e.key === '1') board.current?.setZoom(1)
      else if (e.key === '+' || e.key === '=') board.current?.zoomBy(1.4)
      else if (e.key === '-') board.current?.zoomBy(1 / 1.4)
      else if ((e.key === 's' || e.key === 'S') && selectedId) toggleFavorite(selectedId)
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!selectedId) return
        const i = layout.frames.findIndex((f) => f.id === selectedId)
        const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1
        const next = layout.frames[i + step]
        if (next) {
          e.preventDefault()
          focusFrame(next.id)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [interactiveId, selectedId, fitAll, focusFrame, toggleFavorite, layout.frames])

  const onCamera = useCallback((c: Camera) => setZoom(c.z), [])

  const doExport = async (id: string) => {
    const f = frameById.get(id)
    if (!f) return
    setBusy('Gerando PNG…')
    try {
      let iframe = board.current?.iframeOf(id)
      for (let i = 0; !iframe?.contentDocument?.body && i < 40; i++) {
        await new Promise((r) => setTimeout(r, 100))
        iframe = board.current?.iframeOf(id)
      }
      if (!iframe) throw new Error('A tela ainda não carregou.')
      await exportFramePng(iframe, f.w, f.h, `${f.folder.id}-${f.set.id}-${f.screen.file}`)
    } catch (e) {
      alert('Não deu para exportar: ' + String(e))
    } finally {
      setBusy(null)
    }
  }

  const exportNotes = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'skyrim-ui-viewer-notas.json'
    a.click()
  }
  const importNotes = (file: File) => {
    file.text().then((t) => {
      try {
        const d = JSON.parse(t)
        replaceAll({ favorites: d.favorites ?? {}, notes: d.notes ?? {} })
      } catch {
        alert('Arquivo inválido.')
      }
    })
  }

  if (error) return <div className="fatal">Não consegui carregar a lista de telas. {error}</div>
  if (!manifest) return <div className="fatal">Carregando…</div>

  const favCount = page ? Object.keys(data.favorites).filter((id) => id.startsWith(page.id + '/')).length : 0

  return (
    <div className={`app ${selected ? 'has-insp' : ''}`}>
      <aside className="sidebar">
        <header className="brand">
          <svg viewBox="0 0 64 64" width="22" height="22" aria-hidden>
            <path d="M32 8 52 32 32 56 12 32Z" fill="none" stroke="currentColor" strokeWidth="5" />
            <path d="M32 20 42 32 32 44 22 32Z" fill="currentColor" />
          </svg>
          <span>Skyrim UI Viewer</span>
        </header>
        <div className="side-tools">
          <input className="search" placeholder="Buscar tela, variante, nota…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <label className="toggle">
            <input type="checkbox" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} />
            Só favoritas <span className="count">{favCount}</span>
          </label>
        </div>
        <nav className="pages">
          <div className="pages-head">Páginas</div>
          {manifest.folders.map((f) => (
            <a
              key={f.id}
              href={'/' + slugOf(f)}
              className={`page-link ${f.id === page?.id ? 'is-on' : ''}`}
              onClick={(e) => {
                e.preventDefault()
                goPage(f)
              }}
            >
              <span>{f.name}</span>
              <small>{f.screens.length}</small>
            </a>
          ))}
        </nav>
        <nav className="tree">
          {page &&
            groupTopics(page).map((t) => (
              <div key={t.topic} className="tree-topic">
                <div className="tree-topic-name">{t.topic}</div>
                {t.screens.map((s) => {
                  const id = frameId(page.id, s.set, s.file)
                  const onBoard = frameById.has(id)
                  const set = page.sets.find((x) => x.id === s.set)
                  return (
                    <div key={id} className={`tree-item ${id === selectedId ? 'is-selected' : ''} ${onBoard ? '' : 'is-off'}`}>
                      <button className="tree-item-main" disabled={!onBoard} onClick={() => focusFrame(id)}>
                        <span className="set-badge">{set?.id}</span>
                        <span className="tree-item-name">{s.variant ?? s.title ?? s.file}</span>
                        {data.notes[id] && <i className="note-dot" title="Tem nota">✎</i>}
                      </button>
                      <button className={`fav ${data.favorites[id] ? 'is-on' : ''}`} onClick={() => toggleFavorite(id)} title="Favoritar">
                        {data.favorites[id] ? '★' : '☆'}
                      </button>
                    </div>
                  )
                })}
              </div>
            ))}
        </nav>
        <footer className="side-foot">
          <div className="hints">
            <span><kbd>scroll</kbd> zoom</span>
            <span><kbd>arrastar</kbd> mover</span>
            <span><kbd>2 cliques</kbd> interagir</span>
            <span><kbd>F</kbd> enquadrar</span>
            <span><kbd>S</kbd> favoritar</span>
            <span><kbd>← →</kbd> próxima</span>
          </div>
          <div className="foot-actions">
            <button onClick={exportNotes}>Salvar notas</button>
            <label className="btn-like">
              Carregar notas
              <input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importNotes(e.target.files[0])} />
            </label>
          </div>
        </footer>
      </aside>

      <main className="stage">
        <Board
          ref={board}
          frames={layout.frames}
          labels={layout.labels}
          selectedId={selectedId}
          interactiveId={interactiveId}
          favorites={data.favorites}
          notes={data.notes}
          onSelect={setSelectedId}
          onInteract={setInteractiveId}
          onCamera={onCamera}
        />
        {layout.frames.length === 0 && (
          <div className="empty">{onlyFav ? 'Nenhuma tela favorita ainda. Use ☆ na lista ou a tecla S.' : 'Nenhuma tela encontrada.'}</div>
        )}
        <div className="zoombar">
          <button onClick={() => board.current?.zoomBy(1 / 1.4)} title="Diminuir (−)">−</button>
          <button className="zoom-val" onClick={() => board.current?.setZoom(1)} title="100% (1)">
            {Math.round(zoom * 100)}%
          </button>
          <button onClick={() => board.current?.zoomBy(1.4)} title="Aumentar (+)">+</button>
          <button onClick={() => fitAll()} title="Ver tudo (Shift+F)">Ver tudo</button>
        </div>
        {busy && <div className="toast">{busy}</div>}
      </main>

      {selected && (
        <aside className="inspector" key={selected.id}>
          <div className="insp-head">
            <div>
              <div className="insp-path">
                {selected.folder.name} · {selected.set.name}
              </div>
              <h2>{selected.title}</h2>
              {selected.screen.variant && <div className="insp-variant">{selected.screen.variant}</div>}
            </div>
            <button className="close" onClick={() => setSelectedId(null)} title="Fechar (Esc)">
              ×
            </button>
          </div>
          {selected.screen.description && <p className="insp-desc">{selected.screen.description}</p>}
          <div className="insp-actions">
            <button className={`fav-big ${data.favorites[selected.id] ? 'is-on' : ''}`} onClick={() => toggleFavorite(selected.id)}>
              {data.favorites[selected.id] ? '★ Favorita' : '☆ Favoritar'}
            </button>
            <button onClick={() => focusFrame(selected.id)}>Enquadrar</button>
            <button onClick={() => setInteractiveId(interactiveId === selected.id ? null : selected.id)}>
              {interactiveId === selected.id ? 'Parar de interagir' : 'Interagir'}
            </button>
            <button onClick={() => doExport(selected.id)} disabled={!!busy}>
              Exportar PNG
            </button>
            <a className="btn-like" href={selected.src} target="_blank" rel="noreferrer">
              Abrir sozinha ↗
            </a>
          </div>
          <label className="insp-note">
            <span>Nota</span>
            <textarea
              placeholder="Ideias, ajustes, o que falta…"
              defaultValue={data.notes[selected.id] ?? ''}
              onChange={(e) => setNote(selected.id, e.target.value)}
            />
            <small>Fica salva neste navegador.</small>
          </label>
          <div className="insp-file">
            <code>
              {selected.set.path}
              {selected.screen.file}
            </code>
            <span>
              {selected.w}×{selected.h}
            </span>
          </div>
        </aside>
      )}
    </div>
  )
}
