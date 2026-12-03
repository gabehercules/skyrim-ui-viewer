export interface ScreenDef {
  topic: string
  set: string
  file: string
  variant?: string
  title?: string
  description?: string
  width?: number
  height?: number
}

export interface SetDef {
  id: string
  name: string
  path: string
}

export interface FolderDef {
  id: string
  /** Rota da página (ex.: "guildmaster" vira /guildmaster). Padrão: id. */
  slug?: string
  name: string
  description?: string
  sets: SetDef[]
  screens: ScreenDef[]
}

export interface Manifest {
  frame?: { width: number; height: number }
  folders: FolderDef[]
}

/** Uma tela já resolvida, com posição no board. */
export interface Frame {
  id: string
  folder: FolderDef
  set: SetDef
  screen: ScreenDef
  src: string
  title: string
  x: number
  y: number
  w: number
  h: number
}

export interface Label {
  key: string
  kind: 'folder' | 'topic'
  text: string
  sub?: string
  x: number
  y: number
}

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface Camera {
  x: number
  y: number
  z: number
}
