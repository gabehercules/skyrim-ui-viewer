import { domToPng } from 'modern-screenshot'

/** Gera um PNG da tela renderizada no iframe, no tamanho nativo (ex.: 1920×1080). */
export async function exportFramePng(iframe: HTMLIFrameElement, w: number, h: number, name: string) {
  const doc = iframe.contentDocument
  if (!doc) throw new Error('A tela ainda não carregou.')
  await doc.fonts?.ready
  const url = await domToPng(doc.documentElement, {
    width: w,
    height: h,
    scale: 1,
    backgroundColor: '#060607',
  })
  const a = document.createElement('a')
  a.href = url
  a.download = name.replace(/\.html.*$/, '') + '.png'
  a.click()
}
